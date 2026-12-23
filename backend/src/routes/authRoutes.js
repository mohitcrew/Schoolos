import express from 'express';
import jwt from 'jsonwebtoken';
import { body } from 'express-validator';
import User from '../models/User.js';
import Student from '../models/Student.js';
import AuditLog from '../models/AuditLog.js';
import { authenticate, recordAudit } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

function signToken(user) {
  const secret = process.env.JWT_SECRET || 'school_os_dev_jwt_secret_change_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ sub: user._id.toString(), role: user.role }, secret, { expiresIn });
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    campusId: user.campusId || 'MAIN_CAMPUS',
    campus: user.campus,
    phone: user.phone || '',
    relationship: user.relationship || 'Parent / Guardian',
    address: user.address || '',
    assignedGrades: user.assignedGrades || [],
    staffId: user.staffId || '',
    designation: user.designation || '',
    department: user.department || '',
    assignedSubjects: user.assignedSubjects || [],
    linkedStudentId: user.linkedStudentId || null,
    linkedStudentIds: user.linkedStudentIds || [],
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(['ADMIN', 'TEACHER', 'PARENT', 'STUDENT', 'STAFF'])
      .withMessage('Invalid role'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { name, email, password, role = 'TEACHER', campus = 'Main Campus' } = req.body;
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists' });
      }

      const user = await User.create({ name, email, password, role, campus });
      const token = signToken(user);
      res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const token = signToken(user);
      res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/me', authenticate, async (req, res, next) => {
  try {
    let linkedStudents = [];
    if (req.user.role === 'PARENT' && req.user.linkedStudentIds?.length) {
      linkedStudents = await Student.find({ _id: { $in: req.user.linkedStudentIds } })
        .select('studentCode fullName grade section stage stream status')
        .lean();
    } else if (req.user.role === 'STUDENT' && req.user.linkedStudentId) {
      linkedStudents = await Student.find({ _id: req.user.linkedStudentId })
        .select('studentCode fullName grade section stage stream status')
        .lean();
    }
    res.json({
      user: sanitizeUser(req.user),
      linkedStudents,
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/profile',
  authenticate,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
    body('phone').optional().trim().isLength({ max: 30 }).withMessage('Phone number is too long'),
    body('relationship').optional().trim().isLength({ max: 50 }).withMessage('Relationship is too long'),
    body('address').optional().trim().isLength({ max: 250 }).withMessage('Address is too long'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      if (req.body.name !== undefined) user.name = req.body.name;
      if (req.body.phone !== undefined) user.phone = req.body.phone;
      if (req.body.relationship !== undefined) user.relationship = req.body.relationship;
      if (req.body.address !== undefined) user.address = req.body.address;
      await user.save();
      await recordAudit(req, 'PROFILE_UPDATED', 'User', user._id, 'Updated account profile details');

      res.json({ user: sanitizeUser(user), message: 'Profile updated successfully' });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/activity', authenticate, async (req, res, next) => {
  try {
    const logs = await AuditLog.find({ actorId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();
    res.json({ activity: logs });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = await User.findById(req.user._id).select('+password');
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const valid = await user.comparePassword(currentPassword);
      if (!valid) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      if (currentPassword === newPassword) {
        return res
          .status(400)
          .json({ message: 'New password must differ from your current password' });
      }

      user.password = newPassword;
      await user.save();

      res.json({ message: 'Password updated successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
