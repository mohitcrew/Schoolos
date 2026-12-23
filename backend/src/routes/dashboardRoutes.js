import express from 'express';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import FeeInvoice from '../models/FeeInvoice.js';
import AgentDraft from '../models/AgentDraft.js';
import User from '../models/User.js';
import Lead from '../models/Lead.js';
import Assignment from '../models/Assignment.js';
import AuditLog from '../models/AuditLog.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/summary', async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const isParent = req.user.role === 'PARENT';
    const isStudent = req.user.role === 'STUDENT';
    const studentFilter = isParent
      ? { _id: { $in: req.user.linkedStudentIds || [] } }
      : isStudent
      ? { _id: req.user.linkedStudentId || null }
      : {};

    const students = await Student.find(studentFilter).lean();
    const studentIds = students.map((s) => s._id);

    const [attendanceRecords, invoices, pendingDraftsCount] = await Promise.all([
      Attendance.find({
        studentId: { $in: studentIds },
        date: today,
      }).lean(),
      isStudent ? Promise.resolve([]) : FeeInvoice.find({ studentId: { $in: studentIds } }).lean(),
      isParent || isStudent
        ? Promise.resolve(0)
        : AgentDraft.countDocuments({ status: 'PENDING_APPROVAL' }),
    ]);

    const stageCounts = {
      PRIMARY: students.filter((s) => s.stage === 'PRIMARY').length,
      MIDDLE: students.filter((s) => s.stage === 'MIDDLE').length,
      HIGH: students.filter((s) => s.stage === 'HIGH').length,
      INTERMEDIATE: students.filter((s) => s.stage === 'INTERMEDIATE').length,
    };

    const atRiskCount = students.filter((s) => s.status === 'AT_RISK').length;
    const presentToday = attendanceRecords.filter(
      (a) => a.status === 'PRESENT' || a.status === 'LATE'
    ).length;
    const attendanceRate = attendanceRecords.length
      ? Math.round((presentToday / attendanceRecords.length) * 100)
      : null;

    const totalBilled = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalCollected = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const overdueAmount = invoices
      .filter((inv) => inv.status === 'OVERDUE' || inv.status === 'PENDING' || inv.status === 'PARTIAL')
      .reduce((sum, inv) => sum + Math.max(0, inv.amount - inv.paidAmount), 0);

    res.json({
      date: today,
      totalStudents: students.length,
      atRiskCount,
      stageCounts,
      attendance: {
        markedToday: attendanceRecords.length,
        presentToday,
        rate: attendanceRate,
      },
      finance: {
        totalBilled,
        totalCollected,
        overdueAmount,
        collectionRate: totalBilled ? Math.round((totalCollected / totalBilled) * 100) : 100,
      },
      pendingDraftsCount,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/admin-overview', authorize('ADMIN'), async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [students, users, attendanceToday, assignmentsCount, leads, invoices, drafts, recentLogs] =
      await Promise.all([
        Student.find().lean(),
        User.find()
          .select('name email role campus campusId staffId designation department assignedGrades assignedSubjects createdAt')
          .sort({ role: 1, name: 1 })
          .lean(),
        Attendance.find({ date: today }).lean(),
        Assignment.countDocuments({ status: 'PUBLISHED' }),
        Lead.find().lean(),
        FeeInvoice.find().lean(),
        AgentDraft.find().lean(),
        AuditLog.find().sort({ createdAt: -1 }).limit(10).lean(),
      ]);

    const classKeys = new Set(students.map((s) => `${s.grade}-${s.section}`));
    const presentToday = attendanceToday.filter(
      (a) => a.status === 'PRESENT' || a.status === 'LATE'
    ).length;

    const totalBilled = invoices.reduce((s, i) => s + i.amount, 0);
    const totalCollected = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const outstandingBalance = Math.max(0, totalBilled - totalCollected);

    res.json({
      date: today,
      campus: req.user.campus || 'Main Campus',
      campusId: req.user.campusId || 'MAIN_CAMPUS',
      institutional: {
        totalStudents: students.length,
        totalTeachers: users.filter((u) => u.role === 'TEACHER').length,
        totalParents: users.filter((u) => u.role === 'PARENT').length,
        totalStaff: users.filter((u) => u.role === 'STAFF').length,
        totalAdmins: users.filter((u) => u.role === 'ADMIN').length,
      },
      academic: {
        activeClasses: classKeys.size,
        assignmentsPublished: assignmentsCount,
        attendanceMarkedToday: attendanceToday.length,
        attendanceRate: attendanceToday.length
          ? Math.round((presentToday / attendanceToday.length) * 100)
          : null,
      },
      admissions: {
        totalLeads: leads.length,
        newEnquiries: leads.filter((l) => l.status === 'NEW').length,
        inProgress: leads.filter((l) => l.status === 'COUNSELING' || l.status === 'APPLIED').length,
        completed: leads.filter((l) => l.status === 'ENROLLED').length,
      },
      financial: {
        totalBilled,
        totalCollected,
        outstandingBalance,
        collectionRate: totalBilled ? Math.round((totalCollected / totalBilled) * 100) : 100,
        paidInvoices: invoices.filter((i) => i.status === 'PAID').length,
        pendingInvoices: invoices.filter((i) => i.status !== 'PAID').length,
        matchedReconciliation: invoices.filter((i) => i.reconciliationStatus === 'MATCHED').length,
      },
      agents: {
        totalDrafts: drafts.length,
        pendingApproval: drafts.filter((d) => d.status === 'PENDING_APPROVAL').length,
        approved: drafts.filter((d) => d.status === 'APPROVED').length,
        rejected: drafts.filter((d) => d.status === 'REJECTED').length,
      },
      users,
      recentActivity: recentLogs,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
