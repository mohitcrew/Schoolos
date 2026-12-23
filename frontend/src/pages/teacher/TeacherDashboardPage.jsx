import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  FileText,
  BookOpen,
  PlusCircle,
  Clock,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);

  const loadDesk = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [stuRes, attRes, assignRes] = await Promise.all([
        api.get('/students'),
        api.get('/attendance', { params: { date: todayIso } }),
        api.get('/academics/assignments'),
      ]);
      setStudents(stuRes.data.students || []);
      setTodayAttendance(attRes.data.records || []);
      setAssignments(assignRes.data.assignments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load Teacher Command Desk');
    } finally {
      setLoading(false);
    }
  }, [todayIso]);

  useEffect(() => {
    document.title = 'Teacher Command Desk | SchoolOS';
    loadDesk();
  }, [loadDesk]);

  const initials = (user?.name || 'T')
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

  const assignedSubjects = useMemo(() => {
    if (user?.assignedSubjects?.length) return user.assignedSubjects;
    const subs = new Set(assignments.map((a) => a.subject).filter(Boolean));
    return subs.size ? [...subs] : ['Physics', 'Mathematics'];
  }, [user, assignments]);

  // Group assigned students into My Classes (Grade + Section)
  const myClasses = useMemo(() => {
    const map = new Map();
    students.forEach((s) => {
      const key = `${s.grade}-${s.section}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          grade: s.grade,
          section: s.section,
          stream: s.stream && s.stream !== 'NONE' ? s.stream : '',
          studentCount: 0,
        });
      }
      map.get(key).studentCount += 1;
    });
    return [...map.values()].sort((a, b) => a.grade - b.grade || a.section.localeCompare(b.section));
  }, [students]);

  // Daily Roll Call metrics
  const rollCallStats = useMemo(() => {
    const completedKeys = new Set(todayAttendance.map((r) => `${r.grade}-${r.section}`));
    const completed = myClasses.filter((c) => completedKeys.has(c.key)).length;
    const pending = Math.max(0, myClasses.length - completed);
    const present = todayAttendance.filter(
      (r) => r.status === 'PRESENT' || r.status === 'LATE'
    ).length;
    return {
      totalClasses: myClasses.length,
      completed,
      pending,
      present,
    };
  }, [myClasses, todayAttendance]);

  // Assignments & Drafts metrics
  const assignmentStats = useMemo(() => {
    const total = assignments.length;
    const published = assignments.filter((a) => (a.status || 'PUBLISHED') === 'PUBLISHED').length;
    const drafts = assignments.filter((a) => a.status === 'DRAFT').length;
    const pendingReviews = assignments.reduce(
      (sum, a) =>
        sum + (a.submissions || []).filter((s) => s.status === 'SUBMITTED').length,
      0
    );
    return { total, published, drafts, pendingReviews };
  }, [assignments]);

  const recentSubmissions = useMemo(() => {
    const list = [];
    assignments.forEach((a) => {
      (a.submissions || []).forEach((s) => {
        list.push({
          assignmentId: a._id,
          assignmentTitle: a.title,
          studentName: s.studentId?.fullName || 'Student',
          studentCode: s.studentId?.studentCode || '',
          status: s.status,
          submittedAt: s.submittedAt,
        });
      });
    });
    return list
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
      .slice(0, 5);
  }, [assignments]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-surface-obsidian text-white rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-dark-ui">
            ACADEMIC WORKSPACE · SENIOR TEACHER
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Teacher Command Desk</h1>
          <p className="text-sm text-white/75">
            Manage student progress, classroom attendance, assignments, and academic activities from one centralized workspace.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl p-4 shrink-0">
          <div className="w-12 h-12 rounded-full bg-accent-dark-ui text-brand-dark font-bold flex items-center justify-center text-sm shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name || 'Senior Teacher'}</p>
            <p className="text-xs text-white/80 truncate">
              {user?.staffId || 'TCH-104'} · {user?.designation || 'Senior Faculty'}
            </p>
            <p className="text-[11px] text-white/65 mt-0.5 truncate">
              {user?.department || 'Academics'} · {user?.campus || 'Main Campus'} · {todayFormatted}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadDesk}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/portal/teacher/students')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-card border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-surface-tint"
        >
          <Users className="w-3.5 h-3.5 text-brand-accent" /> Open Student 360
        </button>
        <button
          type="button"
          onClick={() => navigate('/portal/teacher/attendance')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95"
        >
          <CalendarCheck className="w-3.5 h-3.5" /> Take Today&apos;s Attendance
        </button>
        <button
          type="button"
          onClick={() => navigate('/portal/teacher/assignments?new=1')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-card border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-surface-tint"
        >
          <PlusCircle className="w-3.5 h-3.5 text-brand-accent" /> Create Assignment
        </button>
        <button
          type="button"
          onClick={() => navigate('/portal/teacher/assignments?tab=DRAFTS')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-card border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-surface-tint"
        >
          <FileText className="w-3.5 h-3.5 text-brand-accent" /> Continue Draft ({assignmentStats.drafts})
        </button>
      </div>

      {/* Overview Groups */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              Student 360
            </span>
            <Users className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-brand-dark">{loading ? '—' : students.length}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Students</p>
            </div>
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-brand-dark">{loading ? '—' : myClasses.length}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Classes</p>
            </div>
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-brand-dark">{assignedSubjects.length}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Subjects</p>
            </div>
          </div>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              Daily Roll Call
            </span>
            <CalendarCheck className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-emerald-700">{rollCallStats.completed}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Completed</p>
            </div>
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-amber-700">{rollCallStats.pending}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Pending</p>
            </div>
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-brand-dark">{rollCallStats.present}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Present</p>
            </div>
          </div>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              Assignments &amp; Drafts
            </span>
            <BookOpen className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-brand-dark">{assignmentStats.published}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Published</p>
            </div>
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-brand-dark">{assignmentStats.drafts}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">Drafts</p>
            </div>
            <div className="bg-brand-cream/70 rounded-xl p-2.5">
              <p className="text-lg font-bold text-amber-700">{assignmentStats.pendingReviews}</p>
              <p className="text-[10px] text-brand-dark/60 uppercase">To Review</p>
            </div>
          </div>
        </div>
      </div>

      {/* My Classes */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-brand-dark">My Classes</h2>
            <p className="text-xs text-brand-dark/60">
              Authorized classes within your assigned grades ({(user?.assignedGrades || []).join(', ') || 'All'}).
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-surface-card border border-brand-dark/10 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : myClasses.length === 0 ? (
          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-8 text-center text-sm text-brand-dark/60">
            No classes assigned to your teacher profile yet.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myClasses.map((cls) => (
              <div
                key={cls.key}
                className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-surface-tint text-brand-dark">
                      <GraduationCap className="w-3.5 h-3.5 text-brand-accent" />
                      Grade {cls.grade}
                      {cls.section}
                    </span>
                    <span className="text-[11px] font-semibold text-brand-dark/55">AY 2026–27</span>
                  </div>
                  <p className="text-sm font-bold text-brand-dark mt-3">
                    {cls.stream ? `${cls.stream} Stream` : 'General Curriculum'} ·{' '}
                    {assignedSubjects[0]}
                  </p>
                  <p className="text-xs text-brand-dark/60 mt-0.5">
                    {cls.studentCount} enrolled {cls.studentCount === 1 ? 'student' : 'students'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-brand-dark/10">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/portal/teacher/students?grade=${cls.grade}&section=${cls.section}`)
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-brand-cream hover:bg-surface-tint text-[11px] font-semibold text-brand-dark"
                  >
                    View Students
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/portal/teacher/attendance?grade=${cls.grade}&section=${cls.section}`
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-surface-obsidian text-white text-[11px] font-semibold hover:opacity-95"
                  >
                    Take Attendance
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/portal/teacher/assignments?grade=${cls.grade}`)
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-brand-cream hover:bg-surface-tint text-[11px] font-semibold text-brand-dark"
                  >
                    Assignments
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Academic Activity & Schedule */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-brand-dark flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-accent" />
              Today&apos;s Roll Call Status
            </h2>
            <button
              type="button"
              onClick={() => navigate('/portal/teacher/attendance')}
              className="text-xs font-semibold text-brand-accent hover:underline inline-flex items-center gap-1"
            >
              Roll Call <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {myClasses.length === 0 ? (
            <p className="text-xs text-brand-dark/60 py-4">No class sessions scheduled.</p>
          ) : (
            <div className="divide-y divide-brand-dark/10 text-xs">
              {myClasses.map((cls) => {
                const count = todayAttendance.filter(
                  (r) => r.grade === cls.grade && r.section === cls.section
                ).length;
                const done = count > 0;
                return (
                  <div key={cls.key} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-brand-dark">
                        Grade {cls.grade}
                        {cls.section} {cls.stream ? `(${cls.stream})` : ''}
                      </p>
                      <p className="text-[11px] text-brand-dark/55">
                        {cls.studentCount} students · {todayIso}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        done
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {done ? `${count} Marked` : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-brand-dark flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-accent" />
              Recent Student Submissions
            </h2>
            <button
              type="button"
              onClick={() => navigate('/portal/teacher/assignments?tab=SUBMISSIONS')}
              className="text-xs font-semibold text-brand-accent hover:underline inline-flex items-center gap-1"
            >
              Review All <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentSubmissions.length === 0 ? (
            <p className="text-xs text-brand-dark/60 py-4">No recent student submissions yet.</p>
          ) : (
            <div className="divide-y divide-brand-dark/10 text-xs">
              {recentSubmissions.map((sub, idx) => (
                <div key={`${sub.assignmentId}-${idx}`} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-dark truncate">{sub.assignmentTitle}</p>
                    <p className="text-[11px] text-brand-dark/60">
                      {sub.studentName} {sub.studentCode ? `(${sub.studentCode})` : ''}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      sub.status === 'GRADED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
