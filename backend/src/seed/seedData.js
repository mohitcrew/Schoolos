import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import FeeInvoice from '../models/FeeInvoice.js';
import AgentDraft from '../models/AgentDraft.js';
import Lead from '../models/Lead.js';
import Assignment from '../models/Assignment.js';
import ExamResult from '../models/ExamResult.js';
import StudyMaterial from '../models/StudyMaterial.js';
import CmsConfig from '../models/CmsConfig.js';
import AuditLog from '../models/AuditLog.js';
import Notification from '../models/Notification.js';

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

async function seed() {
  await connectDB(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Student.deleteMany({}),
    Attendance.deleteMany({}),
    FeeInvoice.deleteMany({}),
    AgentDraft.deleteMany({}),
    Lead.deleteMany({}),
    Assignment.deleteMany({}),
    ExamResult.deleteMany({}),
    StudyMaterial.deleteMany({}),
    CmsConfig.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  const students = await Student.create([
    {
      studentCode: 'SOS-02-101',
      fullName: 'Aarav Sharma',
      grade: 2,
      section: 'A',
      guardianName: 'Priya Sharma',
      guardianPhone: '+91-9876543210',
      guardianEmail: 'priya.sharma@example.com',
      healthNote: 'Mild peanut allergy (EpiPen in infirmary)',
    },
    {
      studentCode: 'SOS-04-102',
      fullName: 'Meera Nair',
      grade: 4,
      section: 'B',
      guardianName: 'Rajesh Nair',
      guardianPhone: '+91-9876501122',
      guardianEmail: 'parent@schoolos.edu',
      healthNote: '',
    },
    {
      studentCode: 'SOS-06-103',
      fullName: 'Kabir Verma',
      grade: 6,
      section: 'A',
      guardianName: 'Anita Verma',
      guardianPhone: '+91-9811122233',
      guardianEmail: 'anita.verma@example.com',
      attendanceRiskScore: 50,
      status: 'AT_RISK',
    },
    {
      studentCode: 'SOS-08-104',
      fullName: 'Diya Kulkarni',
      grade: 8,
      section: 'B',
      guardianName: 'Suresh Kulkarni',
      guardianPhone: '+91-9822233344',
      guardianEmail: 'suresh.k@example.com',
    },
    {
      studentCode: 'SOS-09-105',
      fullName: 'Rohan Deshmukh',
      grade: 9,
      section: 'A',
      guardianName: 'Kavita Deshmukh',
      guardianPhone: '+91-9833344455',
      guardianEmail: 'kavita.d@example.com',
    },
    {
      studentCode: 'SOS-10-106',
      fullName: 'Ananya Reddy',
      grade: 10,
      section: 'A',
      guardianName: 'Vikram Reddy',
      guardianPhone: '+91-9844455566',
      guardianEmail: 'vikram.r@example.com',
    },
    {
      studentCode: 'SOS-11-107',
      fullName: 'Siddharth Rao',
      grade: 11,
      section: 'A',
      stream: 'MPC',
      guardianName: 'Lakshmi Rao',
      guardianPhone: '+91-9855566677',
      guardianEmail: 'lakshmi.rao@example.com',
    },
    {
      studentCode: 'SOS-11-108',
      fullName: 'Zoya Khan',
      grade: 11,
      section: 'B',
      stream: 'BiPC',
      guardianName: 'Imran Khan',
      guardianPhone: '+91-9866677788',
      guardianEmail: 'imran.khan@example.com',
      attendanceRiskScore: 60,
      status: 'AT_RISK',
    },
    {
      studentCode: 'SOS-12-109',
      fullName: 'Arjun Nair',
      grade: 12,
      section: 'A',
      stream: 'MPC',
      guardianName: 'Rajesh Nair',
      guardianPhone: '+91-9876501122',
      guardianEmail: 'parent@schoolos.edu',
    },
    {
      studentCode: 'SOS-12-110',
      fullName: 'Ishita Sen',
      grade: 12,
      section: 'C',
      stream: 'HUMANITIES',
      guardianName: 'Debashish Sen',
      guardianPhone: '+91-9877788899',
      guardianEmail: 'debashish.sen@example.com',
    },
  ]);

  const admin = await User.create({
    name: 'Dr. Kavitha Menon',
    email: 'admin@schoolos.edu',
    password: 'Demo@schoolos2026',
    role: 'ADMIN',
    campus: 'Main Campus',
    staffId: 'ADM-001',
    designation: 'Principal & Academic Director',
    department: 'Campus Governance',
    phone: '+91-9502886626',
  });

  const teacher = await User.create({
    name: 'Prof. Arjun Malhotra',
    email: 'teacher@schoolos.edu',
    password: 'Demo@schoolos2026',
    role: 'TEACHER',
    campus: 'Main Campus',
    staffId: 'TCH-104',
    designation: 'Head of Intermediate Sciences (MPC)',
    department: 'Physics & Applied Mathematics',
    phone: '+91-9849011223',
    assignedGrades: [9, 10, 11, 12],
    assignedSubjects: ['Physics', 'Mathematics', 'Chemistry'],
  });

  const parent = await User.create({
    name: 'Rajesh Nair',
    email: 'parent@schoolos.edu',
    password: 'Demo@schoolos2026',
    role: 'PARENT',
    campus: 'Main Campus',
    phone: '+91-9876501122',
    relationship: 'Father / Primary Guardian',
    address: 'Plot 42, Jubilee Hills, Hyderabad 500033',
    linkedStudentIds: [students[1]._id, students[8]._id],
  });

  await User.create({
    name: 'Arjun Nair',
    email: 'student@schoolos.edu',
    password: 'Demo@schoolos2026',
    role: 'STUDENT',
    campus: 'Main Campus',
    linkedStudentId: students[8]._id,
  });

  await User.create({
    name: 'Meera Krishnan',
    email: 'staff@schoolos.edu',
    password: 'Demo@schoolos2026',
    role: 'STAFF',
    campus: 'Main Campus',
  });

  const today = daysAgo(0);
  const yesterday = daysAgo(1);

  const attendanceEntries = [];
  students.forEach((s, idx) => {
    const isRisk = s.status === 'AT_RISK';
    attendanceEntries.push({
      studentId: s._id,
      date: yesterday,
      grade: s.grade,
      section: s.section,
      status: isRisk ? 'ABSENT' : idx % 5 === 0 ? 'LATE' : 'PRESENT',
      markedBy: teacher._id,
      remarks: isRisk ? 'Unexplained absence' : '',
    });
    attendanceEntries.push({
      studentId: s._id,
      date: today,
      grade: s.grade,
      section: s.section,
      status: isRisk ? 'ABSENT' : 'PRESENT',
      markedBy: teacher._id,
      remarks: isRisk ? 'Follow-up required' : '',
    });
  });
  await Attendance.insertMany(attendanceEntries);

  await FeeInvoice.create([
    {
      invoiceCode: 'INV-2026-101',
      studentId: students[0]._id,
      title: 'Term 2 Primary Tuition & Activity Fee',
      amount: 24000,
      paidAmount: 24000,
      dueDate: daysAgo(-10),
      status: 'PAID',
      paymentHistory: [
        { amount: 24000, method: 'UPI', referenceId: 'UPI-994012', recordedBy: admin._id },
      ],
    },
    {
      invoiceCode: 'INV-2026-102',
      studentId: students[1]._id,
      title: 'Term 2 Primary Tuition Fee (Grade 4)',
      amount: 26500,
      paidAmount: 10000,
      dueDate: daysAgo(-5),
      status: 'PARTIAL',
      paymentHistory: [
        { amount: 10000, method: 'UPI', referenceId: 'UPI-994188', recordedBy: admin._id },
      ],
    },
    {
      invoiceCode: 'INV-2026-103',
      studentId: students[2]._id,
      title: 'Term 2 Middle School Tuition & Transport',
      amount: 32000,
      paidAmount: 0,
      dueDate: daysAgo(4),
      status: 'OVERDUE',
    },
    {
      invoiceCode: 'INV-2026-104',
      studentId: students[6]._id,
      title: 'Intermediate Grade 11 MPC Lab & Tuition',
      amount: 45000,
      paidAmount: 45000,
      dueDate: daysAgo(-15),
      status: 'PAID',
      paymentHistory: [
        { amount: 45000, method: 'BANK_TRANSFER', referenceId: 'NEFT-77210', recordedBy: admin._id },
      ],
    },
    {
      invoiceCode: 'INV-2026-105',
      studentId: students[8]._id,
      title: 'Intermediate Grade 12 MPC Board & Tuition',
      amount: 48000,
      paidAmount: 0,
      dueDate: daysAgo(-7),
      status: 'PENDING',
    },
  ]);

  await AgentDraft.create([
    {
      agentName: 'Attendance & Safeguarding Agent',
      triggerEvent: 'attendance.risk_detected',
      severity: 'HIGH',
      studentId: students[7]._id,
      title: 'Safeguarding Check-In — Zoya Khan (Grade 11B · BiPC)',
      summary: '2 consecutive absences detected; rolling 10-day risk score is 60/100.',
      draftContent:
        'Dear Imran Khan,\n\nWe noticed Zoya Khan (SOS-11-108, Grade 11 BiPC) has been absent for the past two days. Please let us know if everything is alright or if we can share today’s Biology practical notes.\n\nWarm regards,\nMain Campus Student Support',
      citations: [
        { sourceType: 'Student', sourceId: 'SOS-11-108', label: 'Zoya Khan (Risk 60)' },
        { sourceType: 'Attendance', sourceId: today, label: `Marked ABSENT on ${today}` },
      ],
      status: 'PENDING_APPROVAL',
    },
    {
      agentName: 'Finance & Reconciliation Agent',
      triggerEvent: 'invoice.overdue',
      severity: 'MEDIUM',
      studentId: students[2]._id,
      title: 'Gentle Fee Reminder — Kabir Verma (INV-2026-103)',
      summary: 'Invoice INV-2026-103 (₹32,000) is 4 days past due date.',
      draftContent:
        'Dear Anita Verma,\n\nThis is a friendly reminder regarding Term 2 Middle School Tuition & Transport (INV-2026-103, ₹32,000) for Kabir Verma. You can complete the payment via UPI/Card from your Parent Portal at your convenience.\n\nRegards,\nAccounts Desk, Main Campus',
      citations: [
        { sourceType: 'FeeInvoice', sourceId: 'INV-2026-103', label: '₹32,000 OVERDUE' },
      ],
      status: 'PENDING_APPROVAL',
    },
    {
      agentName: 'Academic & Remediation Agent',
      triggerEvent: 'academic.stream_review',
      severity: 'LOW',
      studentId: students[8]._id,
      title: 'Grade 12 MPC Practical Readiness Plan — Arjun Nair',
      summary: 'Suggested Physics & Calculus mock schedule ahead of Intermediate board practicals.',
      draftContent:
        'Remediation & Readiness Plan for Arjun Nair (SOS-12-109 · Grade 12 MPC):\n1. Schedule 2x Physics Optics lab slots this week.\n2. Assign Calculus Integration practice set #4.\n3. Share progress summary with guardian Rajesh Nair.',
      citations: [
        { sourceType: 'Student', sourceId: 'SOS-12-109', label: 'Grade 12A · MPC' },
      ],
      status: 'PENDING_APPROVAL',
    },
  ]);

  await Lead.create([
    {
      studentName: 'Vihaan Joshi',
      guardianName: 'Meenakshi Joshi',
      phone: '+91-9812345678',
      email: 'meenakshi.j@example.com',
      targetGrade: 11,
      stream: 'MPC',
      message: 'Interested in Intermediate MPC + JEE foundation batch.',
      status: 'NEW',
    },
    {
      studentName: 'Saanvi Kapoor',
      guardianName: 'Rakesh Kapoor',
      phone: '+91-9823456789',
      email: 'rakesh.k@example.com',
      targetGrade: 5,
      stream: 'NONE',
      message: 'Looking for campus tour and transport route details.',
      status: 'COUNSELING',
    },
    {
      studentName: 'Devansh Patel',
      guardianName: 'Nitin Patel',
      phone: '+91-9834567890',
      email: 'nitin.patel@example.com',
      targetGrade: 9,
      stream: 'NONE',
      message: 'Transferring from CBSE school for Grade 9.',
      status: 'ENROLLED',
    },
  ]);

  const materials = await StudyMaterial.create([
    {
      title: 'Integration Chapter Notes',
      description: 'Important formulas, solved examples, and practice exercises for definite integrals.',
      subject: 'Mathematics',
      teacherId: teacher._id,
      teacherName: 'Prof. Arjun Malhotra',
      applicableGrades: [12],
      applicableSections: ['ALL'],
      academicStream: 'MPC',
      category: 'Notes',
      fileName: 'integration-chapter-notes.pdf',
      fileType: 'PDF',
      fileSize: '1.8 MB',
      contentPreview:
        '1. Fundamental Theorem of Calculus: ∫[a,b] f(x)dx = F(b) - F(a).\n2. Integration by Substitution & Parts.\n3. Solved Examples #1–#10 included for Grade 12 MPC board preparation.',
      publicationStatus: 'PUBLISHED',
      publishedAt: daysAgo(2),
    },
    {
      title: 'Optics & Prism Refractive Index Lab Guide',
      description: 'Step-by-step experimental procedure and angle of minimum deviation worksheet.',
      subject: 'Physics',
      teacherId: teacher._id,
      teacherName: 'Prof. Arjun Malhotra',
      applicableGrades: [12],
      applicableSections: ['ALL'],
      academicStream: 'MPC',
      category: 'Reference Documents',
      fileName: 'optics-prism-lab-guide.pdf',
      fileType: 'PDF',
      fileSize: '2.1 MB',
      contentPreview:
        'Experiment: Determine refractive index of prism material.\nFormula: n = sin((A + Dm)/2) / sin(A/2).\nRecord 5 incidence angles and plot i vs D curve.',
      publicationStatus: 'PUBLISHED',
      publishedAt: daysAgo(1),
    },
    {
      title: 'Organic Reaction Mechanisms Summary',
      description: 'Nucleophilic substitution and elimination reactions quick-revision deck.',
      subject: 'Chemistry',
      teacherId: teacher._id,
      teacherName: 'Dr. Sneha Iyer',
      applicableGrades: [12],
      applicableSections: ['ALL'],
      academicStream: 'MPC',
      category: 'Presentations',
      fileName: 'organic-mechanisms-deck.pptx',
      fileType: 'PPTX',
      fileSize: '3.4 MB',
      contentPreview:
        'SN1 vs SN2 comparison: Carbocation stability, solvent polarity, stereochemical inversion, and key board examples.',
      publicationStatus: 'PUBLISHED',
      publishedAt: daysAgo(4),
    },
    {
      title: 'Academic Essay & Comprehension Handbook',
      description: 'Structured analytical writing templates and sample passages.',
      subject: 'English',
      teacherId: teacher._id,
      teacherName: 'Meera Sundaram',
      applicableGrades: [11, 12],
      applicableSections: ['ALL'],
      academicStream: 'ALL',
      category: 'PDFs',
      fileName: 'english-essay-handbook.docx',
      fileType: 'DOCX',
      fileSize: '940 KB',
      contentPreview:
        'Section A: Unseen Passage Strategies.\nSection B: Analytical Paragraph & Formal Letter Formats.',
      publicationStatus: 'PUBLISHED',
      publishedAt: daysAgo(5),
    },
  ]);

  await Assignment.create([
    {
      title: 'Electrostatics & Gauss Law Problem Sheet (Draft)',
      subject: 'Physics (MPC)',
      description: 'Draft worksheet on electric flux and Gaussian surfaces for Grade 12A.',
      instructions: 'Review lecture notes before attempting numericals 1–10.',
      assignmentType: 'PRACTICAL',
      status: 'DRAFT',
      grade: 12,
      section: 'A',
      maxMarks: 40,
      dueDate: daysAgo(-7),
      createdBy: teacher._id,
    },
    {
      title: 'Calculus Integration Practice Set #4',
      subject: 'Mathematics (MPC)',
      description: 'Solve definite integral problems 1–15 and upload solution summary.',
      grade: 12,
      section: 'A',
      maxMarks: 50,
      dueDate: daysAgo(-4),
      createdBy: teacher._id,
      relatedMaterialIds: [materials[0]._id],
      submissions: [
        {
          studentId: students[8]._id,
          content: 'Completed exercises 1–15; verified substitution steps.',
          marks: 46,
          feedback: 'Strong work on trigonometric substitutions.',
          status: 'GRADED',
        },
      ],
    },
    {
      title: 'Optics Prism Lab Observation Report',
      subject: 'Physics (MPC)',
      description: 'Submit refractive index readings and angle of minimum deviation graph.',
      grade: 12,
      section: 'ALL',
      maxMarks: 30,
      dueDate: daysAgo(-2),
      createdBy: teacher._id,
      relatedMaterialIds: [materials[1]._id],
    },
  ]);

  await ExamResult.create([
    {
      studentId: students[8]._id,
      academicYear: '2026–27',
      examType: 'Final Examination',
      subject: 'Mathematics',
      maxMarks: 100,
      marksObtained: 92,
      published: true,
      publishedAt: daysAgo(3),
      remarks: 'Consistent analytical precision across calculus and vectors.',
    },
    {
      studentId: students[8]._id,
      academicYear: '2026–27',
      examType: 'Final Examination',
      subject: 'Physics',
      maxMarks: 100,
      marksObtained: 88,
      published: true,
      publishedAt: daysAgo(3),
      remarks: 'Strong conceptual clarity in electromagnetism and optics.',
    },
    {
      studentId: students[8]._id,
      academicYear: '2026–27',
      examType: 'Final Examination',
      subject: 'Chemistry',
      maxMarks: 100,
      marksObtained: 85,
      published: true,
      publishedAt: daysAgo(3),
      remarks: 'Well-structured organic reaction mechanisms.',
    },
    {
      studentId: students[8]._id,
      academicYear: '2026–27',
      examType: 'Final Examination',
      subject: 'English',
      maxMarks: 100,
      marksObtained: 90,
      published: true,
      publishedAt: daysAgo(3),
      remarks: 'Clear expression and structured essay arguments.',
    },
    {
      studentId: students[8]._id,
      academicYear: '2026–27',
      examType: 'Practical Examination',
      subject: 'Mathematics Practical',
      maxMarks: 50,
      marksObtained: 46,
      published: true,
      publishedAt: daysAgo(2),
      remarks: 'Accurate viva responses and neat record presentation.',
    },
  ]);

  await CmsConfig.create({
    key: 'PRIMARY',
    announcementText: 'ADMISSIONS 2026–27: Classes 1–12 & Intermediate (MPC · BiPC · CEC) Open',
    heroHeadline: 'Modern schooling from Class 1 to Intermediate.',
    heroSubheadline:
      'An editorial-grade academic campus combining foundational Primary learning, Middle & High School rigor, and specialized Intermediate streams—powered by unified role portals.',
    contactEmail: 'admissions@schoolos.edu',
    contactPhone: '+91-9502886626',
    admissionsOpen: true,
    updatedBy: admin._id,
  });

  await Notification.deleteMany({});
  await Notification.create([
    {
      userId: parent._id,
      studentId: students[8]._id,
      category: 'EXAM',
      title: 'Intermediate MPC Term 1 Results Published',
      message: 'Arjun Nair (Grade 12A · MPC) Term 1 examination marks for Mathematics, Physics, Chemistry, and English are now published.',
      actionPath: '/portal/parent/academics',
      read: false,
    },
    {
      userId: parent._id,
      studentId: students[1]._id,
      category: 'ASSIGNMENT',
      title: 'New Grade 4 Mathematics Worksheet Assigned',
      message: 'Meera Nair (Grade 4B) has a Fractions & Decimals practice worksheet due this week.',
      actionPath: '/portal/parent/academics',
      read: false,
    },
    {
      userId: parent._id,
      studentId: students[8]._id,
      category: 'FEE',
      title: 'Term 2 Fee Invoice Available',
      message: 'Term 2 tuition & laboratory fee ledger for Arjun Nair is ready for online review and payment.',
      actionPath: '/portal/parent/fees',
      read: false,
    },
    {
      userId: parent._id,
      studentId: students[1]._id,
      category: 'ATTENDANCE',
      title: 'Daily Attendance Marked — Present',
      message: 'Meera Nair (Grade 4B) was marked PRESENT during morning roll call at Main Campus.',
      actionPath: '/portal/parent/attendance',
      read: true,
      readAt: new Date(),
    },
    {
      userId: parent._id,
      studentId: null,
      category: 'EVENT',
      title: 'Annual STEM & Robotics Innovation Expo',
      message: 'Join us on 8 February 2027 for student-led robotics, applied physics, and humanities exhibitions across Primary through Intermediate.',
      actionPath: '/events/annual-stem-innovation-expo',
      read: true,
      readAt: new Date(),
    },
  ]);

  await AuditLog.create([
    {
      actorId: admin._id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'SYSTEM_SEEDED',
      resourceType: 'Campus',
      resourceId: 'MAIN_CAMPUS',
      details: 'Initialized Class 1-12 canonical graph and 5 role accounts',
    },
  ]);

  console.log('Seed completed: 10 students (Grades 2-12), 5 role users, assignments, CMS config, and audit logs.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
