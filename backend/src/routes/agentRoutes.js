import express from 'express';
import { body } from 'express-validator';
import AgentDraft from '../models/AgentDraft.js';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import FeeInvoice from '../models/FeeInvoice.js';
import { authenticate, authorize, recordAudit } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

router.get('/drafts', authorize('ADMIN', 'TEACHER'), async (req, res, next) => {
  try {
    const { status, agentName } = req.query;
    const filter = {};
    if (status && status !== 'ALL') filter.status = status;
    if (agentName && agentName !== 'ALL') filter.agentName = agentName;

    const drafts = await AgentDraft.find(filter)
      .populate('studentId', 'studentCode fullName grade section stage stream')
      .populate('approvedBy', 'name role')
      .sort({ status: 1, createdAt: -1 })
      .lean();

    res.json({ drafts });
  } catch (err) {
    next(err);
  }
});

router.post('/briefing', authorize('ADMIN'), async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [totalStudents, atRiskStudents, todayAttendance, overdueInvoices] = await Promise.all([
      Student.countDocuments(),
      Student.find({ status: 'AT_RISK' }).select('studentCode fullName grade attendanceRiskScore').lean(),
      Attendance.find({ date: today }).lean(),
      FeeInvoice.find({ status: { $in: ['OVERDUE', 'PENDING', 'PARTIAL'] } }).lean(),
    ]);

    const presentToday = todayAttendance.filter(
      (a) => a.status === 'PRESENT' || a.status === 'LATE'
    ).length;
    const attendanceRate = todayAttendance.length
      ? Math.round((presentToday / todayAttendance.length) * 100)
      : 100;

    const outstandingTotal = overdueInvoices.reduce(
      (sum, inv) => sum + Math.max(0, inv.amount - inv.paidAmount),
      0
    );

    const healthScore = Math.max(
      40,
      Math.min(100, Math.round(attendanceRate * 0.6 + (100 - atRiskStudents.length * 8) * 0.4))
    );

    const draft = await AgentDraft.create({
      agentName: 'Executive Briefing Agent',
      triggerEvent: 'executive.daily_briefing',
      severity: atRiskStudents.length > 2 ? 'HIGH' : 'LOW',
      title: `Daily Campus Briefing — ${today} (Health ${healthScore}/100)`,
      summary: `${totalStudents} enrolled across Classes 1–12 | ${atRiskStudents.length} at-risk | ₹${outstandingTotal.toLocaleString('en-IN')} pending/overdue fees.`,
      draftContent: [
        `EXECUTIVE CAMPUS BRIEFING (${today})`,
        `• Composite Health Score: ${healthScore}/100`,
        `• Active Enrollment (Classes 1–12): ${totalStudents} students`,
        `• Attendance Snapshot: ${todayAttendance.length ? `${attendanceRate}% present (${presentToday}/${todayAttendance.length} marked)` : 'No roll calls submitted yet today'}`,
        `• Safeguarding Watchlist: ${atRiskStudents.length} student(s) flagged AT_RISK`,
        `• Fee Ledger Outstanding: ₹${outstandingTotal.toLocaleString('en-IN')} across ${overdueInvoices.length} open invoice(s)`,
        '',
        'Recommended Action: Review pending Attendance Safeguarding & Finance drafts before 11:00 IST.',
      ].join('\n'),
      citations: [
        { sourceType: 'Student', sourceId: 'ALL', label: `${totalStudents} Enrolled Students` },
        { sourceType: 'FeeInvoice', sourceId: 'OPEN', label: `${overdueInvoices.length} Open Invoices` },
      ],
    });

    const populated = await draft.populate('studentId', 'studentCode fullName grade section');
    res.status(201).json({ draft: populated });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/drafts/:id/decide',
  authorize('ADMIN', 'TEACHER'),
  [
    body('decision').isIn(['APPROVED', 'REJECTED']).withMessage('Decision must be APPROVED or REJECTED'),
    body('decisionNote').optional().trim().isLength({ max: 300 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const draft = await AgentDraft.findById(req.params.id);
      if (!draft) {
        return res.status(404).json({ message: 'Agent draft not found' });
      }

      if (draft.status !== 'PENDING_APPROVAL') {
        return res.status(400).json({ message: `Draft is already ${draft.status}` });
      }

      if (
        req.user.role === 'TEACHER' &&
        draft.agentName !== 'Academic & Remediation Agent'
      ) {
        return res.status(403).json({
          message: 'Teachers can only approve Academic & Remediation drafts. Admin approval required.',
        });
      }

      if (req.body.editedContent) {
        draft.draftContent = req.body.editedContent;
      }
      draft.status = req.body.decision;
      draft.decisionNote = req.body.decisionNote || '';
      draft.approvedBy = req.user._id;
      draft.decidedAt = new Date();
      await draft.save();

      await recordAudit(
        req,
        req.body.decision === 'APPROVED' ? 'AGENT_DRAFT_APPROVED' : 'AGENT_DRAFT_REJECTED',
        'AgentDraft',
        draft._id,
        `${draft.agentName}: ${draft.title}`
      );

      const populated = await AgentDraft.findById(draft._id)
        .populate('studentId', 'studentCode fullName grade section stage stream')
        .populate('approvedBy', 'name role')
        .lean();

      res.json({ draft: populated });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
