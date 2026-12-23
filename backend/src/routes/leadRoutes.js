import express from 'express';
import { body } from 'express-validator';
import Lead from '../models/Lead.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

// Public Admissions Inquiry endpoint
router.post(
  '/',
  [
    body('studentName').trim().isLength({ min: 2, max: 100 }).withMessage('Student name is required'),
    body('guardianName').trim().notEmpty().withMessage('Guardian name is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('targetGrade').isInt({ min: 1, max: 12 }).withMessage('Grade must be between 1 and 12'),
    body('stream')
      .optional()
      .isIn(['NONE', 'MPC', 'BiPC', 'CEC', 'MEC', 'HUMANITIES'])
      .withMessage('Invalid stream'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const lead = await Lead.create({
        studentName: req.body.studentName,
        guardianName: req.body.guardianName,
        phone: req.body.phone,
        email: req.body.email,
        targetGrade: Number(req.body.targetGrade),
        stream: Number(req.body.targetGrade) >= 11 ? req.body.stream || 'MPC' : 'NONE',
        message: req.body.message || '',
      });
      res.status(201).json({
        message: 'Admissions inquiry received. Our counselor will reach out shortly.',
        lead,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Protected: Admin & Teacher can view & update leads
router.get('/', authenticate, authorize('ADMIN', 'TEACHER', 'STAFF'), async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'ALL' ? { status } : {};
    const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ leads });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN', 'TEACHER', 'STAFF'),
  [body('status').isIn(['NEW', 'COUNSELING', 'ENROLLED']).withMessage('Invalid lead status')],
  handleValidation,
  async (req, res, next) => {
    try {
      const lead = await Lead.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true, runValidators: true }
      ).lean();
      if (!lead) {
        return res.status(404).json({ message: 'Lead not found' });
      }
      res.json({ lead });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
