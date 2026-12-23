import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  CalendarCheck,
  BookOpen,
  CreditCard,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useParentChild } from '../../context/ParentChildContext';
import ParentChildSwitcher from '../../components/ParentChildSwitcher';

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export default function ParentChildrenPage() {
  const { user } = useAuth();
  const { children, selectedChildId, setSelectedChildId, loadingChildren } = useParentChild();

  const [attendance, setAttendance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [attRes, assignRes, examRes, feeRes] = await Promise.all([
        api.get('/attendance'),
        api.get('/academics/assignments'),
        api.get('/academics/exams'),
        api.get('/fees'),
      ]);
      setAttendance(attRes.data.records || []);
      setAssignments(assignRes.data.assignments || []);
      setExams(examRes.data.results || []);
      setInvoices(feeRes.data.invoices || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load child snapshots');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'My Children | Parent Portal | SchoolOS';
    loadDetails();
  }, [loadDetails]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            LINKED FAMILY RECORDS · READ-ONLY
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">My Children</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Review enrollment, academic progress, attendance, and fee snapshots for each child linked to your account.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-brand-dark/65 bg-surface-card border border-brand-dark/10 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-brand-accent" />
          Parent view is read-only for academic &amp; attendance records
        </div>
      </div>

      <ParentChildSwitcher label="Focus Child Profile" />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadDetails}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {loadingChildren || loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-surface-card border border-brand-dark/10 rounded-3xl h-64 animate-pulse" />
          ))}
        </div>
      ) : children.length === 0 ? (
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-8 text-center text-sm text-brand-dark/60">
          No linked children found for this parent account.
        </div>
      ) : (
        <div className="space-y-6">
          {children.map((child) => {
            const isSelected = child._id === selectedChildId;
            const childAtt = attendance.filter(
              (r) => (r.studentId?._id || r.studentId) === child._id
            );
            const presentDays = childAtt.filter((r) => r.status === 'PRESENT').length;
            const absentDays = childAtt.filter((r) => r.status === 'ABSENT').length;
            const lateDays = childAtt.filter((r) => r.status === 'LATE').length;
            const attPct = childAtt.length
              ? Math.round(((presentDays + lateDays) / childAtt.length) * 100)
              : null;

            const childAssigns = assignments.filter(
              (a) => a.grade === child.grade && (a.section === 'ALL' || a.section === child.section)
            );
            const completedAssigns = childAssigns.filter((a) =>
              a.submissions?.some((s) => (s.studentId?._id || s.studentId) === child._id)
            ).length;

            const childExams = exams.filter(
              (e) => (e.studentId?._id || e.studentId) === child._id
            );

            const childInvoices = invoices.filter(
              (inv) => (inv.studentId?._id || inv.studentId) === child._id
            );
            const totalFee = childInvoices.reduce((s, i) => s + i.amount, 0);
            const paidFee = childInvoices.reduce((s, i) => s + i.paidAmount, 0);
            const outstanding = Math.max(0, totalFee - paidFee);
            const nextDue = childInvoices
              .filter((i) => i.status !== 'PAID')
              .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]?.dueDate;

            return (
              <section
                key={child._id}
                className={`bg-surface-card rounded-3xl p-6 border transition-all ${
                  isSelected
                    ? 'border-surface-obsidian ring-2 ring-surface-obsidian/10'
                    : 'border-brand-dark/10'
                }`}
              >
                {/* Student Information Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-brand-dark/10">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-surface-obsidian text-white flex items-center justify-center shrink-0">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl font-bold text-brand-dark">{child.fullName}</h2>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-surface-tint text-brand-dark">
                          {child.status || 'ACTIVE'}
                        </span>
                      </div>
                      <p className="text-xs text-brand-dark/65 mt-1">
                        Student ID: <span className="font-semibold">{child.studentCode}</span> · Admission No:{' '}
                        <span className="font-semibold">ADM-{child.studentCode}</span> · Grade {child.grade}
                        {child.section}
                        {child.stream && child.stream !== 'NONE' ? ` · ${child.stream} Stream` : ''} ·{' '}
                        {user?.campus || 'Main Campus'} · AY 2026–27
                      </p>
                    </div>
                  </div>

                  {!isSelected && (
                    <button
                      type="button"
                      onClick={() => setSelectedChildId(child._id)}
                      className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream self-start"
                    >
                      Set as Active Child
                    </button>
                  )}
                </div>

                {/* 3 Snapshots */}
                <div className="grid lg:grid-cols-3 gap-4 mt-5">
                  {/* Academic Snapshot */}
                  <div className="bg-brand-cream/60 border border-brand-dark/10 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark/70 flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-brand-accent" />
                          Academic Snapshot
                        </h3>
                        <span className="text-[11px] font-semibold text-brand-accent">Term 1 · 2026–27</span>
                      </div>
                      <dl className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Published Results</dt>
                          <dd className="font-semibold text-brand-dark">{childExams.length} subjects</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Assignments Completed</dt>
                          <dd className="font-semibold text-brand-dark">
                            {completedAssigns} / {childAssigns.length}
                          </dd>
                        </div>
                        {childExams[0] && (
                          <div className="pt-2 border-t border-brand-dark/10 text-[11px] text-brand-dark/75">
                            Latest: <span className="font-semibold">{childExams[0].subject}</span> —{' '}
                            {childExams[0].marksObtained}/{childExams[0].maxMarks} ({childExams[0].gradeLabel})
                          </div>
                        )}
                      </dl>
                    </div>
                    <Link
                      to="/portal/parent/academics"
                      onClick={() => setSelectedChildId(child._id)}
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-accent hover:underline"
                    >
                      Open Academics <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Attendance Snapshot */}
                  <div className="bg-brand-cream/60 border border-brand-dark/10 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark/70 flex items-center gap-1.5">
                          <CalendarCheck className="w-3.5 h-3.5 text-brand-accent" />
                          Attendance Snapshot
                        </h3>
                        <span className="text-xs font-bold text-brand-dark">
                          {attPct !== null ? `${attPct}%` : '—'}
                        </span>
                      </div>
                      <dl className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Present Days</dt>
                          <dd className="font-semibold text-emerald-700">{presentDays}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Absent Days</dt>
                          <dd className="font-semibold text-red-600">{absentDays}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Late Arrivals</dt>
                          <dd className="font-semibold text-amber-700">{lateDays}</dd>
                        </div>
                      </dl>
                    </div>
                    <Link
                      to="/portal/parent/attendance"
                      onClick={() => setSelectedChildId(child._id)}
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-accent hover:underline"
                    >
                      Open Attendance <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Fee Snapshot */}
                  <div className="bg-brand-cream/60 border border-brand-dark/10 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark/70 flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-brand-accent" />
                          Fee Snapshot
                        </h3>
                        <span className="text-[11px] font-semibold text-brand-dark/60">
                          {nextDue ? `Due ${nextDue}` : 'Up to date'}
                        </span>
                      </div>
                      <dl className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Total Academic Fee</dt>
                          <dd className="font-semibold text-brand-dark">{formatINR(totalFee)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Amount Paid</dt>
                          <dd className="font-semibold text-emerald-700">{formatINR(paidFee)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-brand-dark/60">Outstanding Balance</dt>
                          <dd className="font-bold text-brand-dark">{formatINR(outstanding)}</dd>
                        </div>
                      </dl>
                    </div>
                    <Link
                      to="/portal/parent/fees"
                      onClick={() => setSelectedChildId(child._id)}
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-accent hover:underline"
                    >
                      Open Fees &amp; Payments <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
