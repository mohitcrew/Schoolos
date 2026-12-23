import express from 'express';
import { body } from 'express-validator';
import Assignment from '../models/Assignment.js';
import Student from '../models/Student.js';
import ExamResult from '../models/ExamResult.js';
import { authenticate, authorize, recordAudit } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

router.get('/assignments', async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'STUDENT' && req.user.linkedStudentId) {
      filter.status = 'PUBLISHED';
      const stu = await Student.findById(req.user.linkedStudentId).lean();
      if (stu) {
        filter.grade = stu.grade;
        filter.$or = [{ section: 'ALL' }, { section: stu.section }];
      }
    } else if (req.user.role === 'PARENT') {
      filter.status = 'PUBLISHED';
      const linked = (req.user.linkedStudentIds || []).map((id) => id.toString());
      if (req.query.studentId) {
        if (!linked.includes(req.query.studentId.toString())) {
          return res.status(403).json({ message: 'Access denied to this student assignments' });
        }
        const stu = await Student.findById(req.query.studentId).lean();
        if (stu) {
          filter.grade = stu.grade;
          filter.$or = [{ section: 'ALL' }, { section: stu.section }];
        }
      } else if (linked.length) {
        const children = await Student.find({ _id: { $in: req.user.linkedStudentIds } }).lean();
        const grades = [...new Set(children.map((c) => c.grade))];
        filter.grade = { $in: grades };
      }
    } else if (req.user.role === 'TEACHER') {
      const teacherOr = [{ createdBy: req.user._id }];
      if (req.user.assignedGrades?.length) {
        teacherOr.push({ grade: { $in: req.user.assignedGrades }, status: { $ne: 'DRAFT' } });
      } else {
        teacherOr.push({ status: { $ne: 'DRAFT' } });
      }
      filter.$or = teacherOr;
      if (req.query.grade && req.query.grade !== 'ALL') {
        filter.grade = Number(req.query.grade);
      }
    } else if (req.query.grade && req.query.grade !== 'ALL') {
      filter.grade = Number(req.query.grade);
    }

    const assignments = await Assignment.find(filter)
      .populate('createdBy', 'name role')
      .populate('relatedMaterialIds', 'title subject fileName fileType fileSize category teacherName publishedAt contentPreview')
      .populate('submissions.studentId', 'studentCode fullName grade section')
      .sort({ dueDate: 1, createdAt: -1 })
      .lean();

    res.json({ assignments });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/assignments',
  authorize('ADMIN', 'TEACHER'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('grade').isInt({ min: 1, max: 12 }).withMessage('Grade must be 1-12'),
    body('dueDate').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Due date must be YYYY-MM-DD'),
    body('status').optional().isIn(['DRAFT', 'PUBLISHED', 'ARCHIVED']).withMessage('Invalid status'),
    body('assignmentType')
      .optional()
      .isIn(['HOMEWORK', 'CLASSWORK', 'PROJECT', 'PRACTICAL', 'LAB_REPORT', 'ASSESSMENT'])
      .withMessage('Invalid assignment type'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const gradeNum = Number(req.body.grade);
      if (
        req.user.role === 'TEACHER' &&
        req.user.assignedGrades?.length &&
        !req.user.assignedGrades.includes(gradeNum)
      ) {
        return res.status(403).json({
          message: `Access denied: Grade ${gradeNum} is outside your assigned grades`,
        });
      }

      const status = req.body.status || 'PUBLISHED';
      const assignment = await Assignment.create({
        title: req.body.title,
        subject: req.body.subject,
        description: req.body.description || '',
        instructions: req.body.instructions || '',
        assignmentType: req.body.assignmentType || 'HOMEWORK',
        status,
        grade: gradeNum,
        section: req.body.section || 'ALL',
        maxMarks: Number(req.body.maxMarks || 100),
        assignedDate: req.body.assignedDate || new Date().toISOString().slice(0, 10),
        dueDate: req.body.dueDate,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        relatedMaterialIds: Array.isArray(req.body.relatedMaterialIds)
          ? req.body.relatedMaterialIds
          : [],
        createdBy: req.user._id,
      });

      await recordAudit(
        req,
        status === 'DRAFT' ? 'ASSIGNMENT_DRAFT_SAVED' : 'ASSIGNMENT_CREATED',
        'Assignment',
        assignment._id,
        `${assignment.title} (${status})`
      );
      res.status(201).json({ assignment });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/assignments/:id',
  authorize('ADMIN', 'TEACHER'),
  async (req, res, next) => {
    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }
      if (
        req.user.role === 'TEACHER' &&
        assignment.createdBy.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: 'You can only edit your own assignments' });
      }

      const allowedFields = [
        'title',
        'subject',
        'description',
        'instructions',
        'assignmentType',
        'grade',
        'section',
        'maxMarks',
        'assignedDate',
        'dueDate',
        'relatedMaterialIds',
      ];
      allowedFields.forEach((f) => {
        if (req.body[f] !== undefined) assignment[f] = req.body[f];
      });
      await assignment.save();
      await recordAudit(req, 'ASSIGNMENT_UPDATED', 'Assignment', assignment._id, assignment.title);
      res.json({ assignment });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/assignments/:id/publish',
  authorize('ADMIN', 'TEACHER'),
  async (req, res, next) => {
    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }
      if (
        req.user.role === 'TEACHER' &&
        assignment.createdBy.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: 'You can only publish your own assignments' });
      }

      assignment.status = 'PUBLISHED';
      assignment.publishedAt = new Date();
      await assignment.save();

      await recordAudit(
        req,
        'ASSIGNMENT_PUBLISHED',
        'Assignment',
        assignment._id,
        `Published ${assignment.title} for Grade ${assignment.grade}${assignment.section}`
      );
      res.json({ assignment });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/assignments/:id/archive',
  authorize('ADMIN', 'TEACHER'),
  async (req, res, next) => {
    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }
      if (
        req.user.role === 'TEACHER' &&
        assignment.createdBy.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ message: 'You can only archive your own assignments' });
      }

      assignment.status = 'ARCHIVED';
      await assignment.save();
      await recordAudit(req, 'ASSIGNMENT_ARCHIVED', 'Assignment', assignment._id, assignment.title);
      res.json({ assignment });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/assignments/:id/submit',
  authorize('STUDENT'),
  [body('content').trim().notEmpty().withMessage('Submission text or link is required')],
  handleValidation,
  async (req, res, next) => {
    try {
      if (!req.user.linkedStudentId) {
        return res.status(400).json({ message: 'No student profile linked to this account' });
      }
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }

      const existingIdx = assignment.submissions.findIndex(
        (s) => s.studentId.toString() === req.user.linkedStudentId.toString()
      );
      if (existingIdx >= 0) {
        assignment.submissions[existingIdx].content = req.body.content;
        assignment.submissions[existingIdx].submittedAt = new Date();
      } else {
        assignment.submissions.push({
          studentId: req.user.linkedStudentId,
          content: req.body.content,
        });
      }

      await assignment.save();
      res.json({ assignment });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/assignments/:id/grade',
  authorize('ADMIN', 'TEACHER'),
  [
    body('studentId').isMongoId().withMessage('Valid studentId is required'),
    body('marks').isFloat({ min: 0 }).withMessage('Marks must be >= 0'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }
      const sub = assignment.submissions.find(
        (s) => s.studentId.toString() === req.body.studentId
      );
      if (!sub) {
        return res.status(404).json({ message: 'Submission not found for this student' });
      }
      sub.marks = Math.min(assignment.maxMarks, Number(req.body.marks));
      sub.feedback = req.body.feedback || '';
      sub.status = req.body.status === 'RESUBMIT' ? 'RESUBMIT' : 'GRADED';
      await assignment.save();

      await recordAudit(
        req,
        'ASSIGNMENT_GRADED',
        'Assignment',
        assignment._id,
        `Graded student ${req.body.studentId}: ${sub.marks}/${assignment.maxMarks}`
      );
      res.json({ assignment });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/exams', async (req, res, next) => {
  try {
    const { examType, academicYear, subject } = req.query;
    const filter = {};

    if (req.user.role === 'STUDENT') {
      filter.studentId = req.user.linkedStudentId || null;
      filter.published = true;
    } else if (req.user.role === 'PARENT') {
      const linked = (req.user.linkedStudentIds || []).map((id) => id.toString());
      if (req.query.studentId) {
        if (!linked.includes(req.query.studentId.toString())) {
          return res.status(403).json({ message: 'Access denied to this student exam results' });
        }
        filter.studentId = req.query.studentId;
      } else {
        filter.studentId = { $in: req.user.linkedStudentIds || [] };
      }
      filter.published = true;
    } else if (req.query.studentId) {
      filter.studentId = req.query.studentId;
    }

    if (examType && examType !== 'ALL') filter.examType = examType;
    if (academicYear && academicYear !== 'ALL') filter.academicYear = academicYear;
    if (subject && subject !== 'ALL') filter.subject = subject;

    const results = await ExamResult.find(filter)
      .populate('studentId', 'studentCode fullName grade section stream')
      .sort({ publishedAt: -1, subject: 1 })
      .lean();

    res.json({ results });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/exams',
  authorize('ADMIN', 'TEACHER'),
  [
    body('studentId').isMongoId().withMessage('Valid studentId is required'),
    body('examType')
      .isIn(['Unit Test', 'Mid-Term', 'Final Examination', 'Practical Examination'])
      .withMessage('Invalid exam type'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('maxMarks').isFloat({ min: 1 }).withMessage('Max marks must be >= 1'),
    body('marksObtained').isFloat({ min: 0 }).withMessage('Marks obtained must be >= 0'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const result = await ExamResult.create({
        studentId: req.body.studentId,
        academicYear: req.body.academicYear || '2026–27',
        examType: req.body.examType,
        subject: req.body.subject,
        maxMarks: Number(req.body.maxMarks),
        marksObtained: Math.min(Number(req.body.maxMarks), Number(req.body.marksObtained)),
        published: req.body.published !== false,
        remarks: req.body.remarks || '',
      });

      await recordAudit(
        req,
        'EXAM_RESULT_PUBLISHED',
        'ExamResult',
        result._id,
        `${result.examType} · ${result.subject}`
      );
      res.status(201).json({ result });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
