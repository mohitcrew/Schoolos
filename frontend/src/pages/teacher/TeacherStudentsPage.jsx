import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Eye,
  X,
  GraduationCap,
  CalendarCheck,
  Award,
  BookOpen,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import MinimalSelect from '../../components/MinimalSelect';

export default function TeacherStudentsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState(searchParams.get('grade') || 'ALL');
  const [sectionFilter, setSectionFilter] = useState(searchParams.get('section') || 'ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Student 360 Detail Modal
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/students');
      setStudents(data.students || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load authorized students');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Student 360 | Teacher Portal | SchoolOS';
    loadStudents();
  }, [loadStudents]);

  const gradeOptions = useMemo(() => {
    const grades = user?.assignedGrades?.length
      ? [...user.assignedGrades].sort((a, b) => a - b)
      : [...new Set(students.map((s) => s.grade))].sort((a, b) => a - b);
    return [
      { value: 'ALL', label: 'All Assigned Grades' },
      ...grades.map((g) => ({ value: String(g), label: `Grade ${g}` })),
    ];
  }, [user, students]);

  const sectionOptions = [
    { value: 'ALL', label: 'All Sections' },
    { value: 'A', label: 'Section A' },
    { value: 'B', label: 'Section B' },
    { value: 'C', label: 'Section C' },
  ];

  const statusOptions = [
    { value: 'ALL', label: 'All Statuses' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'AT_RISK', label: 'At Risk' },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (gradeFilter !== 'ALL' && String(s.grade) !== gradeFilter) return false;
      if (sectionFilter !== 'ALL' && s.section !== sectionFilter) return false;
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (q) {
        const match =
          s.fullName?.toLowerCase().includes(q) ||
          s.studentCode?.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [students, gradeFilter, sectionFilter, statusFilter, search]);

  const openStudent360 = async (studentId) => {
    setDetail({ loading: true, student: null });
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/students/${studentId}`);
      setDetail(data);
    } catch (err) {
      setDetail({ error: err.response?.data?.message || 'Unable to load Student 360 profile' });
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            AUTHORIZED STUDENT DIRECTORY
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Student 360</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Access consolidated academic and attendance profiles for students within your assigned classes.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-brand-dark/65 bg-surface-card border border-brand-dark/10 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-brand-accent" />
          Scoped to Grades {(user?.assignedGrades || []).join(', ') || 'All'}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-brand-dark/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or Student ID..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
          />
        </div>
        <MinimalSelect value={gradeFilter} onChange={setGradeFilter} options={gradeOptions} />
        <MinimalSelect value={sectionFilter} onChange={setSectionFilter} options={sectionOptions} />
        <MinimalSelect value={statusFilter} onChange={setStatusFilter} options={statusOptions} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadStudents}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Directory */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 bg-brand-cream/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-brand-dark/60">
            No students match the selected filters within your assigned grades.
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-brand-dark/10 text-brand-dark/55 uppercase tracking-wider">
                    <th className="py-2.5 pr-3">Student</th>
                    <th className="py-2.5 pr-3">Student ID</th>
                    <th className="py-2.5 pr-3">Grade &amp; Section</th>
                    <th className="py-2.5 pr-3">Stream</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-dark/10">
                  {filtered.map((s) => {
                    const initials = s.fullName
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();
                    return (
                      <tr key={s._id} className="hover:bg-brand-cream/40">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-surface-obsidian/10 text-surface-obsidian font-bold text-[11px] flex items-center justify-center shrink-0">
                              {initials}
                            </div>
                            <span className="font-semibold text-brand-dark">{s.fullName}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-mono text-brand-dark/80">{s.studentCode}</td>
                        <td className="py-3 pr-3 text-brand-dark">
                          Grade {s.grade}
                          {s.section}
                        </td>
                        <td className="py-3 pr-3 text-brand-dark/70">
                          {s.stream && s.stream !== 'NONE' ? s.stream : 'General'}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                              s.status === 'AT_RISK'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {s.status || 'ACTIVE'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openStudent360(s._id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-obsidian text-white text-[11px] font-semibold hover:opacity-95"
                          >
                            <Eye className="w-3 h-3" /> Open 360
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-2.5">
              {filtered.map((s) => (
                <div
                  key={s._id}
                  className="p-3.5 rounded-xl bg-brand-cream/50 border border-brand-dark/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-brand-dark">{s.fullName}</p>
                    <p className="text-xs text-brand-dark/65">
                      {s.studentCode} · Grade {s.grade}
                      {s.section}
                      {s.stream && s.stream !== 'NONE' ? ` · ${s.stream}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openStudent360(s._id)}
                    className="px-3 py-1.5 rounded-lg bg-surface-obsidian text-white text-xs font-semibold shrink-0"
                  >
                    Open 360
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Student 360 Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-3xl w-full p-6 space-y-5 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-brand-dark/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-surface-obsidian text-white flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
                    STUDENT 360 PROFILE
                  </p>
                  <h2 className="text-xl font-bold text-brand-dark">
                    {detail.student?.fullName || 'Loading...'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="p-1.5 rounded-lg hover:bg-brand-cream text-brand-dark"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="h-48 bg-brand-cream/60 rounded-2xl animate-pulse" />
            ) : detail.error ? (
              <p className="text-sm text-red-600">{detail.error}</p>
            ) : (
              detail.student && (
                <div className="space-y-5">
                  {/* A. Identity */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-brand-cream/60 rounded-2xl p-4 text-xs">
                    <div>
                      <p className="text-brand-dark/55">Student ID</p>
                      <p className="font-bold text-brand-dark mt-0.5">{detail.student.studentCode}</p>
                    </div>
                    <div>
                      <p className="text-brand-dark/55">Grade &amp; Section</p>
                      <p className="font-bold text-brand-dark mt-0.5">
                        Grade {detail.student.grade}
                        {detail.student.section}
                      </p>
                    </div>
                    <div>
                      <p className="text-brand-dark/55">Stream</p>
                      <p className="font-bold text-brand-dark mt-0.5">
                        {detail.student.stream && detail.student.stream !== 'NONE'
                          ? detail.student.stream
                          : 'General'}
                      </p>
                    </div>
                    <div>
                      <p className="text-brand-dark/55">Enrollment</p>
                      <p className="font-bold text-brand-dark mt-0.5">
                        {detail.student.status || 'ACTIVE'} · AY 2026–27
                      </p>
                    </div>
                  </div>

                  {/* B. Attendance */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark/70 flex items-center gap-1.5 mb-2.5">
                      <CalendarCheck className="w-3.5 h-3.5 text-brand-accent" />
                      Attendance Overview ({detail.attendance?.length || 0} recent records)
                    </h3>
                    {detail.attendance?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {detail.attendance.slice(0, 10).map((att) => (
                          <span
                            key={att._id}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                              att.status === 'PRESENT'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : att.status === 'ABSENT'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {att.date}: {att.status}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-brand-dark/60">No attendance history recorded.</p>
                    )}
                  </div>

                  {/* C. Exam Results */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark/70 flex items-center gap-1.5 mb-2.5">
                      <Award className="w-3.5 h-3.5 text-brand-accent" />
                      Published Examination Results
                    </h3>
                    {detail.examResults?.length ? (
                      <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                        {detail.examResults.map((ex) => (
                          <div
                            key={ex._id}
                            className="p-3 rounded-xl bg-brand-cream/50 border border-brand-dark/10 flex items-center justify-between"
                          >
                            <div>
                              <p className="font-bold text-brand-dark">{ex.subject}</p>
                              <p className="text-[11px] text-brand-dark/60">{ex.examType}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-brand-dark">
                                {ex.marksObtained}/{ex.maxMarks}
                              </p>
                              <p className="text-[11px] text-brand-accent font-semibold">
                                Grade {ex.gradeLabel}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-brand-dark/60">No published exam marks yet.</p>
                    )}
                  </div>

                  {/* D. Assignments */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark/70 flex items-center gap-1.5 mb-2.5">
                      <BookOpen className="w-3.5 h-3.5 text-brand-accent" />
                      Assignments ({detail.assignments?.length || 0})
                    </h3>
                    {detail.assignments?.length ? (
                      <div className="space-y-2 text-xs">
                        {detail.assignments.map((a) => {
                          const sub = a.submissions?.find(
                            (s) => (s.studentId?._id || s.studentId) === detail.student._id
                          );
                          return (
                            <div
                              key={a._id}
                              className="p-3 rounded-xl bg-brand-cream/50 border border-brand-dark/10 flex items-center justify-between gap-2"
                            >
                              <div>
                                <p className="font-semibold text-brand-dark">{a.title}</p>
                                <p className="text-[11px] text-brand-dark/60">
                                  {a.subject} · Due {a.dueDate}
                                </p>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full bg-surface-tint text-brand-dark font-semibold text-[10px]">
                                {sub ? `${sub.status}${sub.marks != null ? ` (${sub.marks}/${a.maxMarks})` : ''}` : 'PENDING'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-brand-dark/60">No published assignments for this class.</p>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
