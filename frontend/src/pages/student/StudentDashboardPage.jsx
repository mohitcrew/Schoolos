import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CalendarCheck,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Clock,
  Bell,
  ArrowUpRight,
  UserCheck,
  Download,
  FileText,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { downloadAuthorizedMaterial } from './StudentMaterialsPage';

const ACADEMIC_STAGES = [
  { key: 'PRIMARY', label: 'Primary', grades: 'Classes 1–5' },
  { key: 'MIDDLE', label: 'Middle', grades: 'Classes 6–8' },
  { key: 'HIGH', label: 'High School', grades: 'Classes 9–10' },
  { key: 'INTERMEDIATE', label: 'Intermediate', grades: 'Classes 11–12' },
];

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const prefersReduced = useReducedMotion();
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'My Academic Desk | SchoolOS';
    let mounted = true;

    async function loadStudentDesk() {
      setLoading(true);
      setError('');
      try {
        const [stuRes, attRes, assignRes, matRes] = await Promise.all([
          api.get('/students'),
          api.get('/attendance'),
          api.get('/academics/assignments'),
          api.get('/materials'),
        ]);
        if (!mounted) return;
        setStudent(stuRes.data?.students?.[0] || null);
        setAttendance(attRes.data?.records || []);
        setAssignments(assignRes.data?.assignments || []);
        setMaterials(matRes.data?.materials || []);
      } catch (err) {
        if (!mounted) return;
        setError(err.response?.data?.message || 'Could not load your academic desk.');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadStudentDesk();
    return () => {
      mounted = false;
    };
  }, []);

  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const todayISO = new Date().toISOString().slice(0, 10);
  const firstName = (user?.name || 'Student').split(' ')[0];

  const attendanceStats = useMemo(() => {
    const total = attendance.length;
    const present = attendance.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
    const absent = attendance.filter((r) => r.status === 'ABSENT').length;
    const rate = total > 0 ? Math.round((present / total) * 100) : 100;
    return { total, present, absent, rate };
  }, [attendance]);

  const assignmentStats = useMemo(() => {
    let pending = 0;
    let submitted = 0;
    let overdue = 0;
    let reviewed = 0;

    const enriched = assignments.map((a) => {
      const mySub = a.submissions?.find(
        (s) => (s.studentId?._id || s.studentId) === user?.linkedStudentId
      );
      let statusLabel = 'Pending';
      if (mySub?.status === 'GRADED') {
        statusLabel = 'Reviewed';
        reviewed += 1;
        submitted += 1;
      } else if (mySub) {
        statusLabel = 'Submitted';
        submitted += 1;
      } else if (a.dueDate < todayISO) {
        statusLabel = 'Overdue';
        overdue += 1;
        pending += 1;
      } else {
        pending += 1;
      }
      return { ...a, statusLabel, mySub };
    });

    return {
      total: assignments.length,
      pending,
      submitted,
      overdue,
      reviewed,
      enriched,
    };
  }, [assignments, user?.linkedStudentId, todayISO]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 rounded-3xl bg-surface-tint" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-[1.5rem] bg-surface-card border border-brand-dark/10" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[1.5rem] border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="space-y-8"
    >
      {/* 2. Dashboard Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Today: {todayFormatted} · {user?.campus || 'Main Campus'}
          </div>
          <p className="text-sm font-semibold text-brand-dark/70">Welcome back, {firstName}.</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Your Academic Desk
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/65">
            Your classes, attendance, assignments, and academic progress in one place.
          </p>
        </div>

        <Link
          to="/portal/student/profile"
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full border border-brand-dark/12 bg-surface-card px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent shrink-0"
        >
          <UserCheck className="h-3.5 w-3.5 text-brand-accent" />
          My Profile
        </Link>
      </section>

      {/* 3. Four Personalized Overview Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Attendance
            </span>
            <CalendarCheck className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {attendanceStats.rate}%
          </div>
          <div className="mt-1 text-xs text-brand-dark/65">
            {attendanceStats.present} present · {attendanceStats.absent} absent ({attendanceStats.total} days)
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Assignments
            </span>
            <BookOpen className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {assignmentStats.total}
          </div>
          <div className="mt-1 text-xs text-brand-dark/65">
            {assignmentStats.pending} pending · {assignmentStats.submitted} submitted · {assignmentStats.overdue} overdue
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Academic Progress
            </span>
            <GraduationCap className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-brand-dark">
            {student ? `Grade ${student.grade}${student.section}` : '—'}
          </div>
          <div className="mt-1 text-xs text-brand-dark/65">
            {student?.stream && student.stream !== 'NONE' ? `Stream: ${student.stream} · ` : ''}
            {assignmentStats.reviewed} reviewed work(s)
          </div>
        </div>

        <div className="rounded-[1.5rem] bg-surface-obsidian p-5 text-white border border-white/15">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
              Student Record
            </span>
            <ShieldCheck className="h-4 w-4 text-accent-dark-ui" />
          </div>
          <div className="mt-3 text-xl font-bold font-mono">
            {student?.studentCode || 'LINKED'}
          </div>
          <div className="mt-1 text-[11px] text-white/70">
            Fee records are managed via the Parent Portal.
          </div>
        </div>
      </section>

      {/* 4. Today's Schedule & 8. Announcements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-dark">Today’s Classes</h2>
            <Clock className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="rounded-2xl bg-surface-tint p-5 text-xs text-brand-dark/70">
            No class timetable has been published for today yet. Check with your class teacher for
            practical or lab batch timings.
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-dark">Announcements &amp; Reminders</h2>
            <Bell className="h-4 w-4 text-brand-accent" />
          </div>
          {assignmentStats.pending > 0 ? (
            <div className="space-y-2 text-xs">
              {assignmentStats.enriched
                .filter((a) => a.statusLabel === 'Pending' || a.statusLabel === 'Overdue')
                .slice(0, 3)
                .map((a) => (
                  <div key={a._id} className="rounded-xl bg-surface-tint p-3 flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-dark truncate">{a.title}</span>
                    <span className="font-mono text-[10px] text-brand-accent shrink-0">
                      Due {a.dueDate}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-surface-tint p-4 text-xs text-brand-dark/65">
              You are all caught up on current assignment reminders.
            </div>
          )}
        </div>
      </section>

      {/* 5. My Assignments */}
      <section className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-brand-dark">My Assignments</h2>
          <Link
            to="/portal/student/academics"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:underline"
          >
            View All Assignments
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {assignmentStats.enriched.length === 0 ? (
          <p className="text-xs text-brand-dark/60">No assignments posted for your class yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignmentStats.enriched.slice(0, 4).map((a) => (
              <div
                key={a._id}
                className="rounded-2xl border border-brand-dark/10 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-mono text-brand-dark">
                      {a.subject}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                        a.statusLabel === 'Reviewed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : a.statusLabel === 'Submitted'
                          ? 'bg-accent-soft text-brand-accent'
                          : a.statusLabel === 'Overdue'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {a.statusLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-brand-dark">{a.title}</h3>
                  <div className="mt-1 text-[11px] font-mono text-brand-dark/55">
                    {a.createdBy?.name || 'Faculty'} · Due {a.dueDate}
                  </div>
                </div>
                <Link
                  to="/portal/student/academics"
                  className="text-xs font-bold text-brand-accent hover:underline"
                >
                  View Assignment →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Shared Study Materials */}
      <section className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-brand-dark">Recently Shared Study Materials</h2>
          <Link
            to="/portal/student/materials"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:underline"
          >
            View All Materials
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {materials.length === 0 ? (
          <p className="text-xs text-brand-dark/60">No study materials shared yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {materials.slice(0, 4).map((m) => (
              <div
                key={m._id}
                className="rounded-2xl bg-surface-tint p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-brand-accent">
                    <FileText className="h-3 w-3 shrink-0" />
                    <span>{m.subject} · {m.fileType}</span>
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-brand-dark truncate">{m.title}</div>
                  <div className="text-[11px] font-mono text-brand-dark/55">
                    {m.teacherName} · {m.publishedAt}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadAuthorizedMaterial(m)}
                  aria-label={`Download ${m.title}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-card border border-brand-dark/10 text-brand-accent hover:border-brand-accent"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. My Attendance & 7. My Academic Journey */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-dark">My Attendance</h2>
            <Link
              to="/portal/student/attendance"
              className="text-xs font-bold text-brand-accent hover:underline"
            >
              View Attendance →
            </Link>
          </div>
          <div className="h-2.5 w-full rounded-full bg-surface-tint overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-accent transition-all duration-300"
              style={{ width: `${attendanceStats.rate}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {attendance.slice(0, 6).map((rec) => (
              <div key={rec._id} className="rounded-xl bg-surface-tint px-3 py-2 text-xs">
                <div className="font-mono text-[10px] text-brand-dark/50">{rec.date}</div>
                <div
                  className={`font-bold ${
                    rec.status === 'PRESENT'
                      ? 'text-emerald-700'
                      : rec.status === 'ABSENT'
                      ? 'text-red-600'
                      : 'text-amber-600'
                  }`}
                >
                  {rec.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-brand-dark">My Academic Journey</h2>
          <div className="grid grid-cols-2 gap-3">
            {ACADEMIC_STAGES.map((st) => {
              const isCurrent = student?.stage === st.key;
              return (
                <div
                  key={st.key}
                  className={`rounded-2xl p-4 border ${
                    isCurrent
                      ? 'bg-surface-obsidian text-white border-white/15'
                      : 'bg-surface-tint text-brand-dark/60 border-transparent'
                  }`}
                >
                  <div
                    className={`text-[10px] font-mono uppercase ${
                      isCurrent ? 'text-accent-dark-ui' : 'text-brand-dark/45'
                    }`}
                  >
                    {st.grades}
                  </div>
                  <div className="mt-1 text-sm font-bold">{st.label}</div>
                  {isCurrent && (
                    <div className="mt-1.5 text-[11px] font-mono text-white/80">
                      Grade {student.grade}
                      {student.stream && student.stream !== 'NONE' ? ` · ${student.stream}` : ''}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Student Profile Summary */}
      {student && (
        <section className="rounded-[1.5rem] bg-surface-tint p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
              Enrolled Profile Summary
            </div>
            <div className="text-base font-bold text-brand-dark">
              {student.fullName} · <span className="font-mono">{student.studentCode}</span>
            </div>
            <div className="text-xs text-brand-dark/70">
              Grade {student.grade} Section {student.section}
              {student.stream && student.stream !== 'NONE' ? ` · Stream ${student.stream}` : ''} ·{' '}
              {user?.campus || 'Main Campus'}
            </div>
          </div>
          <Link
            to="/portal/student/profile"
            className="rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0 self-start sm:self-auto"
          >
            Open Full Profile
          </Link>
        </section>
      )}
    </motion.div>
  );
}
