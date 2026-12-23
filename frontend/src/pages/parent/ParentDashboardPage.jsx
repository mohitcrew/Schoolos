import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  BookOpen,
  CreditCard,
  Bell,
  Calendar,
  ArrowRight,
  GraduationCap,
  Award,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useParentChild } from '../../context/ParentChildContext';
import ParentChildSwitcher from '../../components/ParentChildSwitcher';

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export default function ParentDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    children,
    selectedChild,
    selectedChildId,
    setSelectedChildId,
    loadingChildren,
    unreadNotifications,
  } = useParentChild();

  const [attendance, setAttendance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [events, setEvents] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  const loadFamilyData = useCallback(async () => {
    setLoadingData(true);
    setError('');
    try {
      const [attRes, assignRes, examRes, feeRes, pubRes] = await Promise.all([
        api.get('/attendance'),
        api.get('/academics/assignments'),
        api.get('/academics/exams'),
        api.get('/fees'),
        api.get('/public/events').catch(() => ({ data: { events: [] } })),
      ]);
      setAttendance(attRes.data.records || []);
      setAssignments(assignRes.data.assignments || []);
      setExams(examRes.data.results || []);
      setInvoices(feeRes.data.invoices || []);
      setEvents((pubRes.data.events || []).slice(0, 3));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load family dashboard data');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Parent Dashboard | SchoolOS';
    loadFamilyData();
  }, [loadFamilyData]);

  const parentInitials = (user?.name || 'P')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Helper to compute per-child metrics without mixing children
  const getChildStats = (child) => {
    if (!child) {
      return {
        attPct: null,
        attPresent: 0,
        attTotal: 0,
        pendingAssignments: 0,
        totalAssignments: 0,
        latestExam: null,
        outstandingFee: 0,
        totalFee: 0,
      };
    }

    const childAtt = attendance.filter(
      (r) => (r.studentId?._id || r.studentId) === child._id
    );
    const presentCount = childAtt.filter(
      (r) => r.status === 'PRESENT' || r.status === 'LATE'
    ).length;
    const attPct = childAtt.length ? Math.round((presentCount / childAtt.length) * 100) : null;

    const childAssigns = assignments.filter(
      (a) => a.grade === child.grade && (a.section === 'ALL' || a.section === child.section)
    );
    const pendingAssignments = childAssigns.filter(
      (a) => !a.submissions?.some((s) => (s.studentId?._id || s.studentId) === child._id)
    ).length;

    const childExams = exams.filter(
      (e) => (e.studentId?._id || e.studentId) === child._id
    );
    const latestExam = childExams[0] || null;

    const childInvoices = invoices.filter(
      (inv) => (inv.studentId?._id || inv.studentId) === child._id
    );
    const totalFee = childInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const outstandingFee = childInvoices.reduce(
      (sum, inv) => sum + Math.max(0, inv.amount - inv.paidAmount),
      0
    );

    return {
      attPct,
      attPresent: presentCount,
      attTotal: childAtt.length,
      pendingAssignments,
      totalAssignments: childAssigns.length,
      latestExam,
      outstandingFee,
      totalFee,
    };
  };

  const activeStats = getChildStats(selectedChild);

  const openChildRoute = (childId, path) => {
    setSelectedChildId(childId);
    navigate(path);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-surface-obsidian text-white rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-dark-ui">
            FAMILY WORKSPACE · DEMO PARENT PORTAL
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Parent Dashboard</h1>
          <p className="text-sm text-white/75">
            Stay connected with your children&apos;s learning journey, attendance, academic progress, and campus activities.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl p-4 shrink-0">
          <div className="w-12 h-12 rounded-full bg-accent-dark-ui text-brand-dark font-bold flex items-center justify-center text-sm shrink-0">
            {parentInitials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name || 'Parent Guardian'}</p>
            <p className="text-xs text-white/75 truncate">{user?.email}</p>
            <p className="text-[11px] text-white/60 mt-0.5">
              {user?.campus || 'Main Campus'} · {todayFormatted}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between gap-3 text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadFamilyData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold hover:bg-red-50"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Linked Children Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-brand-dark">My Children</h2>
            <p className="text-xs text-brand-dark/60">
              Select a child to switch dashboard metrics, or jump directly to their workspace.
            </p>
          </div>
          <Link
            to="/portal/parent/children"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-accent hover:underline"
          >
            Full Children Profiles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingChildren || loadingData ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 h-52 animate-pulse" />
            ))}
          </div>
        ) : children.length === 0 ? (
          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-8 text-center text-sm text-brand-dark/60">
            No students are linked to this parent account yet.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {children.map((child) => {
              const stats = getChildStats(child);
              const isSelected = child._id === selectedChildId;

              return (
                <div
                  key={child._id}
                  onClick={() => setSelectedChildId(child._id)}
                  className={`cursor-pointer bg-surface-card rounded-2xl p-5 border transition-all ${
                    isSelected
                      ? 'border-surface-obsidian ring-2 ring-surface-obsidian/15 shadow-sm'
                      : 'border-brand-dark/10 hover:border-brand-accent/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-brand-dark">{child.fullName}</h3>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-surface-tint text-brand-dark">
                          Grade {child.grade}
                          {child.section}
                          {child.stream && child.stream !== 'NONE' ? ` · ${child.stream}` : ''}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-surface-obsidian text-white">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-brand-dark/60 mt-1">
                        {child.studentCode} · {user?.campus || 'Main Campus'} · Demo Record
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 my-4">
                    <div className="bg-brand-cream/70 rounded-xl p-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-brand-dark/55">Attendance</p>
                      <p className="text-sm font-bold text-brand-dark mt-0.5">
                        {stats.attPct !== null ? `${stats.attPct}%` : '—'}
                      </p>
                    </div>
                    <div className="bg-brand-cream/70 rounded-xl p-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-brand-dark/55">Assignments</p>
                      <p className="text-sm font-bold text-brand-dark mt-0.5">
                        {stats.pendingAssignments} pending
                      </p>
                    </div>
                    <div className="bg-brand-cream/70 rounded-xl p-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-brand-dark/55">Fee Due</p>
                      <p className="text-sm font-bold text-brand-dark mt-0.5">
                        {formatINR(stats.outstandingFee)}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap gap-2 pt-2 border-t border-brand-dark/10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => openChildRoute(child._id, '/portal/parent/children')}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-surface-tint text-brand-dark transition-colors"
                    >
                      View Overview
                    </button>
                    <button
                      type="button"
                      onClick={() => openChildRoute(child._id, '/portal/parent/attendance')}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-surface-tint text-brand-dark transition-colors"
                    >
                      View Attendance
                    </button>
                    <button
                      type="button"
                      onClick={() => openChildRoute(child._id, '/portal/parent/academics')}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-surface-tint text-brand-dark transition-colors"
                    >
                      View Academics
                    </button>
                    <button
                      type="button"
                      onClick={() => openChildRoute(child._id, '/portal/parent/fees')}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-surface-obsidian text-white hover:opacity-95 transition-opacity"
                    >
                      View Fee Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Child Switcher + Selected Child Summary */}
      <ParentChildSwitcher label="Selected Child Summary" />

      {selectedChild && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
            <div className="flex items-center justify-between text-brand-dark/60 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Attendance</span>
              <CalendarCheck className="w-4 h-4 text-brand-accent" />
            </div>
            <p className="text-2xl font-bold text-brand-dark">
              {activeStats.attPct !== null ? `${activeStats.attPct}%` : 'No records'}
            </p>
            <p className="text-xs text-brand-dark/60 mt-1">
              {activeStats.attPresent} of {activeStats.attTotal} recorded days
            </p>
          </div>

          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
            <div className="flex items-center justify-between text-brand-dark/60 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Work</span>
              <BookOpen className="w-4 h-4 text-brand-accent" />
            </div>
            <p className="text-2xl font-bold text-brand-dark">{activeStats.pendingAssignments}</p>
            <p className="text-xs text-brand-dark/60 mt-1">
              Out of {activeStats.totalAssignments} grade assignments
            </p>
          </div>

          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
            <div className="flex items-center justify-between text-brand-dark/60 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Latest Result</span>
              <Award className="w-4 h-4 text-brand-accent" />
            </div>
            <p className="text-2xl font-bold text-brand-dark">
              {activeStats.latestExam
                ? `${activeStats.latestExam.marksObtained}/${activeStats.latestExam.maxMarks}`
                : 'Pending'}
            </p>
            <p className="text-xs text-brand-dark/60 mt-1 truncate">
              {activeStats.latestExam
                ? `${activeStats.latestExam.subject} (${activeStats.latestExam.gradeLabel})`
                : 'No published exam marks yet'}
            </p>
          </div>

          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
            <div className="flex items-center justify-between text-brand-dark/60 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Outstanding Fee</span>
              <CreditCard className="w-4 h-4 text-brand-accent" />
            </div>
            <p className="text-2xl font-bold text-brand-dark">
              {formatINR(activeStats.outstandingFee)}
            </p>
            <p className="text-xs text-brand-dark/60 mt-1">
              Total billed: {formatINR(activeStats.totalFee)}
            </p>
          </div>
        </div>
      )}

      {/* Family-Level Summary */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link
          to="/portal/parent/children"
          className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 hover:border-brand-accent/40 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-tint flex items-center justify-center text-brand-accent">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-brand-dark/60">Total Linked Children</p>
              <p className="text-lg font-bold text-brand-dark">{children.length}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-brand-dark/40" />
        </Link>

        <Link
          to="/portal/parent/notifications"
          className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 hover:border-brand-accent/40 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-soft flex items-center justify-center text-brand-dark">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-brand-dark/60">Unread Notifications</p>
              <p className="text-lg font-bold text-brand-dark">{unreadNotifications}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-brand-dark/40" />
        </Link>

        <Link
          to="/events"
          className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 hover:border-brand-accent/40 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-tint flex items-center justify-center text-brand-accent">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-brand-dark/60">Upcoming School Activities</p>
              <p className="text-lg font-bold text-brand-dark">{events.length || 3} Events</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-brand-dark/40" />
        </Link>
      </div>

      {/* Upcoming School Activities Preview */}
      {events.length > 0 && (
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-brand-dark flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-brand-accent" />
              Upcoming Campus Activities
            </h3>
            <Link to="/events" className="text-xs font-semibold text-brand-accent hover:underline">
              All Events
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            {events.map((ev) => (
              <Link
                key={ev.slug}
                to={`/events/${ev.slug}`}
                className="p-3.5 rounded-xl bg-brand-cream/60 border border-brand-dark/10 hover:border-brand-accent/40 transition-colors"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-accent">
                  {ev.category} · {ev.date}
                </p>
                <p className="text-sm font-semibold text-brand-dark mt-1 line-clamp-2">{ev.title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
