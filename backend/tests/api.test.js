import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import 'dotenv/config';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import Student from '../src/models/Student.js';
import AgentDraft from '../src/models/AgentDraft.js';
import Lead from '../src/models/Lead.js';

let adminToken = '';
let parentToken = '';
let createdStudentId = '';
let createdInvoiceId = '';

describe('SchoolOS MERN API Integration Tests', () => {
  before(async () => {
    await connectDB(process.env.MONGO_URI);
  });

  after(async () => {
    if (createdStudentId) {
      await Student.findByIdAndDelete(createdStudentId);
      await AgentDraft.deleteMany({ studentId: createdStudentId });
    }
    await mongoose.disconnect();
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('POST /api/auth/login authenticates admin and parent accounts', async () => {
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@schoolos.edu', password: 'Demo@schoolos2026' });
    assert.equal(adminRes.status, 200);
    assert.ok(adminRes.body.token);
    assert.equal(adminRes.body.user.role, 'ADMIN');
    adminToken = adminRes.body.token;

    const parentRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'parent@schoolos.edu', password: 'Demo@schoolos2026' });
    assert.equal(parentRes.status, 200);
    assert.equal(parentRes.body.user.role, 'PARENT');
    parentToken = parentRes.body.token;
  });

  it('GET /api/students scopes PARENT role to linked children only', async () => {
    const res = await request(app)
      .get('/api/students')
      .set('Authorization', `Bearer ${parentToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.students.length, 2);
  });

  it('POST /api/students rejects PARENT role (403) and allows ADMIN (201)', async () => {
    const payload = {
      fullName: 'Test Student XII',
      grade: 12,
      section: 'B',
      stream: 'CEC',
      guardianName: 'Test Guardian',
      guardianPhone: '+91-9000000001',
      guardianEmail: 'test.guardian@example.com',
    };

    const forbiddenRes = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${parentToken}`)
      .send(payload);
    assert.equal(forbiddenRes.status, 403);

    const createRes = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.student.stage, 'INTERMEDIATE');
    assert.equal(createRes.body.student.stream, 'CEC');
    createdStudentId = createRes.body.student._id;
  });

  it('POST /api/attendance/bulk marks attendance and validates input', async () => {
    const badRes = await request(app)
      .post('/api/attendance/bulk')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ date: 'invalid-date', entries: [] });
    assert.equal(badRes.status, 400);

    const today = new Date().toISOString().slice(0, 10);
    const okRes = await request(app)
      .post('/api/attendance/bulk')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        date: today,
        entries: [{ studentId: createdStudentId, status: 'PRESENT', remarks: 'On time' }],
      });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.count, 1);
  });

  it('POST /api/fees & POST /api/fees/:id/pay handles invoice creation and payment validation', async () => {
    const invRes = await request(app)
      .post('/api/fees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: createdStudentId,
        title: 'Test Lab Fee',
        amount: 5000,
        dueDate: '2026-12-31',
      });
    assert.equal(invRes.status, 201);
    createdInvoiceId = invRes.body.invoice._id;

    const overPay = await request(app)
      .post(`/api/fees/${createdInvoiceId}/pay`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 9000, method: 'UPI' });
    assert.equal(overPay.status, 400);

    const fullPay = await request(app)
      .post(`/api/fees/${createdInvoiceId}/pay`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 5000, method: 'UPI' });
    assert.equal(fullPay.status, 200);
    assert.equal(fullPay.body.invoice.status, 'PAID');
  });

  it('POST /api/agents/briefing generates an Executive Briefing draft with citations', async () => {
    const res = await request(app)
      .post('/api/agents/briefing')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(res.status, 201);
    assert.equal(res.body.draft.agentName, 'Executive Briefing Agent');
    assert.ok(res.body.draft.citations.length >= 1);
    await AgentDraft.findByIdAndDelete(res.body.draft._id);
  });

  it('POST /api/leads accepts public inquiry and GET /api/leads requires staff/admin role', async () => {
    const publicRes = await request(app).post('/api/leads').send({
      studentName: 'Public Test Applicant',
      guardianName: 'Parent Test',
      phone: '+91-9988776655',
      email: 'public.test@example.com',
      targetGrade: 11,
      stream: 'BiPC',
      message: 'Testing public admissions inquiry',
    });
    assert.equal(publicRes.status, 201);
    assert.equal(publicRes.body.lead.status, 'NEW');

    const parentForbidden = await request(app)
      .get('/api/leads')
      .set('Authorization', `Bearer ${parentToken}`);
    assert.equal(parentForbidden.status, 403);

    const adminList = await request(app)
      .get('/api/leads')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminList.status, 200);
    assert.ok(adminList.body.leads.length >= 1);

    await Lead.findByIdAndDelete(publicRes.body.lead._id);
  });

  it('PARENT cannot query unrelated studentId on attendance/fees and can access own notifications', async () => {
    const fakeOtherId = '6b2b25bb7f7c0793b4bb99aa';
    const attForbidden = await request(app)
      .get(`/api/attendance?studentId=${fakeOtherId}`)
      .set('Authorization', `Bearer ${parentToken}`);
    assert.equal(attForbidden.status, 403);

    const feeForbidden = await request(app)
      .get(`/api/fees?studentId=${fakeOtherId}`)
      .set('Authorization', `Bearer ${parentToken}`);
    assert.equal(feeForbidden.status, 403);

    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${parentToken}`);
    assert.equal(notifRes.status, 200);
    assert.ok(Array.isArray(notifRes.body.notifications));
  });

  it('TEACHER draft assignments stay hidden from STUDENT until published and grade RBAC is enforced', async () => {
    const teacherLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'teacher@schoolos.edu', password: 'Demo@schoolos2026' });
    assert.equal(teacherLogin.status, 200);
    const teacherToken = teacherLogin.body.token;

    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student@schoolos.edu', password: 'Demo@schoolos2026' });
    assert.equal(studentLogin.status, 200);
    const stuToken = studentLogin.body.token;

    // Teacher cannot access unassigned grade 4
    const unassignedRes = await request(app)
      .get('/api/students?grade=4')
      .set('Authorization', `Bearer ${teacherToken}`);
    assert.equal(unassignedRes.status, 403);

    // Create private DRAFT for Grade 12
    const draftRes = await request(app)
      .post('/api/academics/assignments')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        title: 'Private Draft Test',
        subject: 'Physics (MPC)',
        grade: 12,
        section: 'A',
        maxMarks: 30,
        dueDate: '2026-12-30',
        status: 'DRAFT',
      });
    assert.equal(draftRes.status, 201);
    const draftId = draftRes.body.assignment._id;

    // Student cannot see DRAFT
    const stuBefore = await request(app)
      .get('/api/academics/assignments')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(stuBefore.status, 200);
    assert.ok(!stuBefore.body.assignments.some((a) => a._id === draftId));

    // Publish assignment
    const pubRes = await request(app)
      .post(`/api/academics/assignments/${draftId}/publish`)
      .set('Authorization', `Bearer ${teacherToken}`);
    assert.equal(pubRes.status, 200);
    assert.equal(pubRes.body.assignment.status, 'PUBLISHED');

    // Student can now see published assignment
    const stuAfter = await request(app)
      .get('/api/academics/assignments')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(stuAfter.status, 200);
    assert.ok(stuAfter.body.assignments.some((a) => a._id === draftId));

    // Cleanup
    const Assignment = (await import('../src/models/Assignment.js')).default;
    await Assignment.findByIdAndDelete(draftId);
  });

  it('ADMIN overview & audit logs are accessible to ADMIN and forbidden for non-ADMIN roles', async () => {
    const adminOverview = await request(app)
      .get('/api/dashboard/admin-overview')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminOverview.status, 200);
    assert.ok(adminOverview.body.institutional);
    assert.ok(adminOverview.body.financial);

    const parentForbiddenOverview = await request(app)
      .get('/api/dashboard/admin-overview')
      .set('Authorization', `Bearer ${parentToken}`);
    assert.equal(parentForbiddenOverview.status, 403);

    const adminAudit = await request(app)
      .get('/api/audit')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminAudit.status, 200);
    assert.ok(Array.isArray(adminAudit.body.logs));

    const parentForbiddenAudit = await request(app)
      .get('/api/audit')
      .set('Authorization', `Bearer ${parentToken}`);
    assert.equal(parentForbiddenAudit.status, 403);
  });
});
