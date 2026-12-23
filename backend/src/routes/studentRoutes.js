import express from 'express';
import { body } from 'express-validator';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import FeeInvoice from '../models/FeeInvoice.js';
import AgentDraft from '../models/AgentDraft.js';
import ExamResult from '../models/ExamResult.js';
import Assignment from '../models/Assignment.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { grade, stage, stream, status, search } = req.query;
    const filter = {};

    if (req.user.role === 'PARENT') {
      filter._id = { $in: req.user.linkedStudentIds || [] };
    } else if (req.user.role === 'STUDENT') {
      filter._id = req.user.linkedStudentId || null;
    } else if (req.user.role === 'TEACHER' && req.user.assignedGrades?.length) {
      filter.grade = { $in: req.user.assignedGrades };
    }
    if (grade) {
      const gradeNum = Number(grade);
      if (req.user.role === 'TEACHER' && req.user.assignedGrades?.length && !req.user.assignedGrades.includes(gradeNum)) {
        return res.status(403).json({ message: 'Access denied to unassigned grade' });
      }
      filter.grade = gradeNum;
    }
    if (stage && stage !== 'ALL') filter.stage = stage;
    if (stream && stream !== 'ALL') filter.stream = stream;
    if (status && status !== 'ALL') filter.status = status;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ fullName: regex }, { studentCode: regex }, { guardianName: regex }];
    }

    const students = await Student.find(filter).sort({ grade: 1, section: 1, fullName: 1 }).lean();
    res.json({ students });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).lean();
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (
      req.user.role === 'PARENT' &&
      !(req.user.linkedStudentIds || []).some((id) => id.toString() === student._id.toString())
    ) {
      return res.status(403).json({ message: 'Access denied to this student record' });
    }
    if (
      req.user.role === 'STUDENT' &&
      req.user.linkedStudentId?.toString() !== student._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied to other student records' });
    }
    if (
      req.user.role === 'TEACHER' &&
      req.user.assignedGrades?.length &&
      !req.user.assignedGrades.includes(student.grade)
    ) {
      return res.status(403).json({ message: 'Access denied to student outside assigned grades' });
    }

    const [attendance, invoices, agentDrafts, examResults, assignments] = await Promise.all([
      Attendance.find({ studentId: student._id }).sort({ date: -1 }).limit(30).lean(),
      req.user.role === 'STUDENT' || req.user.role === 'TEACHER'
        ? Promise.resolve([])
        : FeeInvoice.find({ studentId: student._id }).sort({ dueDate: -1 }).lean(),
      req.user.role === 'PARENT' || req.user.role === 'STUDENT'
        ? Promise.resolve([])
        : AgentDraft.find({ studentId: student._id }).sort({ createdAt: -1 }).limit(5).lean(),
      ExamResult.find({ studentId: student._id, published: true }).sort({ publishedAt: -1 }).lean(),
      Assignment.find({
        grade: student.grade,
        status: 'PUBLISHED',
        $or: [{ section: 'ALL' }, { section: student.section }],
      })
        .sort({ dueDate: -1 })
        .lean(),
    ]);

    res.json({ student, attendance, invoices, agentDrafts, examResults, assignments });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  authorize('ADMIN', 'TEACHER', 'STAFF'),
  [
    body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name is required'),
    body('grade').isInt({ min: 1, max: 12 }).withMessage('Grade must be between 1 and 12'),
    body('section').optional().isIn(['A', 'B', 'C']).withMessage('Section must be A, B, or C'),
    body('stream')
      .optional()
      .isIn(['NONE', 'MPC', 'BiPC', 'CEC', 'MEC', 'HUMANITIES'])
      .withMessage('Invalid stream'),
    body('guardianName').trim().notEmpty().withMessage('Guardian name is required'),
    body('guardianPhone').trim().notEmpty().withMessage('Guardian phone is required'),
    body('guardianEmail').isEmail().normalizeEmail().withMessage('Valid guardian email is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const gradeNum = Number(req.body.grade);
      const count = await Student.countDocuments({ grade: gradeNum });
      const generatedCode =
        req.body.studentCode?.trim().toUpperCase() ||
        `SOS-${String(gradeNum).padStart(2, '0')}-${String(count + 101).padStart(3, '0')}`;

      const student = await Student.create({
        studentCode: generatedCode,
        fullName: req.body.fullName,
        grade: gradeNum,
        section: req.body.section || 'A',
        stream: gradeNum >= 11 ? req.body.stream || 'MPC' : 'NONE',
        guardianName: req.body.guardianName,
        guardianPhone: req.body.guardianPhone,
        guardianEmail: req.body.guardianEmail,
        healthNote: req.body.healthNote || '',
      });

      res.status(201).json({ student });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id',
  authorize('ADMIN', 'TEACHER'),
  [
    body('grade').optional().isInt({ min: 1, max: 12 }).withMessage('Grade must be 1-12'),
    body('section').optional().isIn(['A', 'B', 'C']).withMessage('Invalid section'),
    body('status').optional().isIn(['ACTIVE', 'AT_RISK', 'GRADUATED']).withMessage('Invalid status'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const student = await Student.findById(req.params.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const updatable = [
        'fullName',
        'grade',
        'section',
        'stream',
        'guardianName',
        'guardianPhone',
        'guardianEmail',
        'status',
        'healthNote',
      ];
      for (const field of updatable) {
        if (req.body[field] !== undefined) {
          student[field] = req.body[field];
        }
      }

      await student.save();
      res.json({ student });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await Promise.all([
      Attendance.deleteMany({ studentId: student._id }),
      FeeInvoice.deleteMany({ studentId: student._id }),
      AgentDraft.deleteMany({ studentId: student._id }),
    ]);

    res.json({ message: 'Student and related records removed', id: student._id });
  } catch (err) {
    next(err);
  }
});

export default router;
