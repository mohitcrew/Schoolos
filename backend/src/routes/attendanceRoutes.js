import express from 'express';
import { body } from 'express-validator';
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import AgentDraft from '../models/AgentDraft.js';
import { authenticate, authorize, recordAudit } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { date, fromDate, toDate, grade, section, studentId } = req.query;
    const filter = {};

    if (req.user.role === 'PARENT') {
      const linked = (req.user.linkedStudentIds || []).map((id) => id.toString());
      if (studentId) {
        if (!linked.includes(studentId.toString())) {
          return res.status(403).json({ message: 'Access denied to this student attendance' });
        }
        filter.studentId = studentId;
      } else {
        filter.studentId = { $in: req.user.linkedStudentIds || [] };
      }
    } else if (req.user.role === 'STUDENT') {
      filter.studentId = req.user.linkedStudentId || null;
    } else if (req.user.role === 'TEACHER' && req.user.assignedGrades?.length) {
      filter.grade = { $in: req.user.assignedGrades };
      if (studentId) filter.studentId = studentId;
    } else if (studentId) {
      filter.studentId = studentId;
    }

    if (date) {
      filter.date = date;
    } else if (fromDate || toDate) {
      filter.date = {};
      if (fromDate) filter.date.$gte = fromDate;
      if (toDate) filter.date.$lte = toDate;
    }
    if (grade && req.user.role !== 'STUDENT') filter.grade = Number(grade);
    if (section && section !== 'ALL' && req.user.role !== 'STUDENT') filter.section = section;

    const records = await Attendance.find(filter)
      .populate('studentId', 'studentCode fullName grade section stage stream status attendanceRiskScore')
      .sort({ date: -1, createdAt: -1 })
      .lean();

    res.json({ records });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/bulk',
  authorize('ADMIN', 'TEACHER'),
  [
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
    body('entries').isArray({ min: 1 }).withMessage('At least one attendance entry is required'),
    body('entries.*.studentId').isMongoId().withMessage('Valid studentId is required'),
    body('entries.*.status').isIn(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']).withMessage('Invalid status'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { date, entries } = req.body;
      const savedRecords = [];
      const triggeredDrafts = [];

      for (const entry of entries) {
        const student = await Student.findById(entry.studentId);
        if (!student) continue;
        if (
          req.user.role === 'TEACHER' &&
          req.user.assignedGrades?.length &&
          !req.user.assignedGrades.includes(student.grade)
        ) {
          return res.status(403).json({
            message: `Access denied: Grade ${student.grade} is outside your assigned grades`,
          });
        }

        const record = await Attendance.findOneAndUpdate(
          { studentId: student._id, date },
          {
            studentId: student._id,
            date,
            grade: student.grade,
            section: student.section,
            status: entry.status,
            markedBy: req.user._id,
            remarks: entry.remarks || '',
          },
          { upsert: true, new: true, runValidators: true }
        );
        savedRecords.push(record);

        // Recompute 10-day rolling attendance risk score
        const recent = await Attendance.find({ studentId: student._id }).sort({ date: -1 }).limit(10).lean();
        const absences = recent.filter((r) => r.status === 'ABSENT').length;
        const lates = recent.filter((r) => r.status === 'LATE').length;
        const riskScore = Math.min(100, absences * 25 + lates * 10);

        student.attendanceRiskScore = riskScore;
        student.status = riskScore >= 40 ? 'AT_RISK' : 'ACTIVE';
        await student.save();

        // Policy-gated Agentic Trigger: create HITL draft if risk >= 40 and no pending draft exists
        if (riskScore >= 40) {
          const existingDraft = await AgentDraft.findOne({
            studentId: student._id,
            agentName: 'Attendance & Safeguarding Agent',
            status: 'PENDING_APPROVAL',
          });

          if (!existingDraft) {
            const draft = await AgentDraft.create({
              agentName: 'Attendance & Safeguarding Agent',
              triggerEvent: 'attendance.risk_detected',
              severity: riskScore >= 60 ? 'HIGH' : 'MEDIUM',
              studentId: student._id,
              title: `Attendance Safeguarding Notice — ${student.fullName} (Grade ${student.grade}${student.section})`,
              summary: `10-day rolling risk reached ${riskScore}/100 (${absences} absences, ${lates} lates).`,
              draftContent: `Dear ${student.guardianName},\n\nWe noticed ${student.fullName} (${student.studentCode}) has ${absences} recent absence(s) including ${date}. Please let us know if everything is alright or if the school counselor can assist.\n\nWarm regards,\nMain Campus Student Support`,
              citations: [
                { sourceType: 'Student', sourceId: student.studentCode, label: `${student.fullName} (Risk ${riskScore})` },
                { sourceType: 'Attendance', sourceId: date, label: `Marked ${entry.status} on ${date}` },
              ],
            });
            triggeredDrafts.push(draft);
          }
        }
      }

      await recordAudit(
        req,
        'ATTENDANCE_RECORDED',
        'Attendance',
        null,
        `Recorded ${savedRecords.length} attendance record(s) for ${date}`
      );

      res.status(201).json({
        message: `Saved ${savedRecords.length} attendance record(s)`,
        count: savedRecords.length,
        triggeredDraftsCount: triggeredDrafts.length,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
