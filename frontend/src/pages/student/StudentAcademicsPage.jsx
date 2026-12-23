import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
  Upload,
  FileText,
  X,
  MessageSquare,
  BarChart3,
  Download,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import MinimalSelect from '../../components/MinimalSelect';
import { downloadAuthorizedMaterial } from './StudentMaterialsPage';

const ASSIGN_FILTERS = ['All', 'Pending', 'Submitted', 'Graded', 'Overdue'];

const EXAM_TYPE_OPTIONS = [
  { value: 'ALL', label: 'All Exam Types' },
  { value: 'Unit Test', label: 'Unit Test' },
  { value: 'Mid-Term', label: 'Mid-Term' },
  { value: 'Final Examination', label: 'Final Examination' },
  { value: 'Practical Examination', label: 'Practical Examination' },
];

const YEAR_OPTIONS = [
  { value: 'ALL', label: 'All Years' },
  { value: '2026–27', label: '2026–27' },
];

export default function StudentAcademicsPage() {
  const { user, linkedStudents } = useAuth();
  const prefersReduced = useReducedMotion();
  const todayISO = new Date().toISOString().slice(0, 10);

  const [activeTab, setActiveTab] = useState('assignments');
  const [assignments, setAssignments] = useState([]);
  const [examResults, setExamResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Assignment Filters & Submission Modal
  const [assignFilter, setAssignFilter] = useState('All');
  const [submitModal, setSubmitModal] = useState(null);
  const [subText, setSubText] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [subError, setSubError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subSuccess, setSubSuccess] = useState('');

  // Exam Filters
  const [examType, setExamType] = useState('ALL');
  const [academicYear, setAcademicYear] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [assignRes, examRes] = await Promise.all([
        api.get('/academics/assignments'),
        api.get('/academics/exams'),
      ]);
      setAssignments(assignRes.data?.assignments || []);
      setExamResults(examRes.data?.results || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load academic workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Assignments & Marks | SchoolOS';
    loadData();
  }, [loadData]);

  const studentInfo = linkedStudents?.[0];

  // Enrich assignments with student submission status
  const assignmentData = useMemo(() => {
    let pending = 0;
    let submitted = 0;
    let graded = 0;
    let overdue = 0;

    const list = assignments.map((a) => {
      const mySub = a.submissions?.find(
        (s) => (s.studentId?._id || s.studentId) === user?.linkedStudentId
      );
      let status = 'Pending';
      if (mySub?.status === 'GRADED') {
        status = 'Graded';
        graded += 1;
      } else if (mySub) {
        status = 'Submitted';
        submitted += 1;
      } else if (a.dueDate < todayISO) {
        status = 'Overdue';
        overdue += 1;
        pending += 1;
      } else {
        pending += 1;
      }
      return { ...a, status, mySub };
    });

    const filtered = list.filter((item) => assignFilter === 'All' || item.status === assignFilter);

    return {
      total: list.length,
      pending,
      submitted,
      graded,
      overdue,
      list,
      filtered,
    };
  }, [assignments, user?.linkedStudentId, todayISO, assignFilter]);

  // Exam Filtering & Summary
  const subjectOptions = useMemo(() => {
    const unique = [...new Set(examResults.map((r) => r.subject))];
    return [{ value: 'ALL', label: 'All Subjects' }, ...unique.map((s) => ({ value: s, label: s }))];
  }, [examResults]);

  const filteredExams = useMemo(() => {
    return examResults.filter((r) => {
      if (examType !== 'ALL' && r.examType !== examType) return false;
      if (academicYear !== 'ALL' && r.academicYear !== academicYear) return false;
      if (subjectFilter !== 'ALL' && r.subject !== subjectFilter) return false;
      return true;
    });
  }, [examResults, examType, academicYear, subjectFilter]);

  const examSummary = useMemo(() => {
    const totalMax = filteredExams.reduce((sum, r) => sum + r.maxMarks, 0);
    const totalObtained = filteredExams.reduce((sum, r) => sum + r.marksObtained, 0);
    const pct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
    const latestDate = filteredExams[0]?.publishedAt || '—';
    let grade = '—';
    if (totalMax > 0) {
      if (pct >= 90) grade = 'A+';
      else if (pct >= 80) grade = 'A';
      else if (pct >= 70) grade = 'B+';
      else if (pct >= 60) grade = 'B';
      else if (pct >= 40) grade = 'C';
      else grade = 'F';
    }
    return { totalMax, totalObtained, pct, grade, latestDate };
  }, [filteredExams]);

  const handleAttachment = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSubError('');
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setSubError('Only PDF, JPG, PNG, or WEBP attachments are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubError('Attachment must be 5 MB or smaller.');
      return;
    }
    setAttachment(file);
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (submitting || !submitModal) return;
    setSubError('');
    if (!subText.trim()) {
      setSubError('Please enter your written response or solution summary.');
      return;
    }
    setSubmitting(true);
    try {
      const content = attachment
        ? `${subText.trim()} [Attachment: ${attachment.name}]`
        : subText.trim();
      await api.post(`/academics/assignments/${submitModal._id}/submit`, { content });
      setSubSuccess(`Submitted "${submitModal.title}" successfully.`);
      setSubmitModal(null);
      setSubText('');
      setAttachment(null);
      await loadData();
    } catch (err) {
      setSubError(err.response?.data?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const feedbackItems = useMemo(() => {
    const fromAssign = assignmentData.list
      .filter((a) => a.mySub?.status === 'GRADED')
      .map((a) => ({
        id: a._id,
        source: a.subject,
        title: a.title,
        score: `${a.mySub.marks} / ${a.maxMarks}`,
        comment: a.mySub.feedback || 'Evaluated by faculty.',
      }));
    const fromExams = examResults
      .filter((e) => e.remarks)
      .map((e) => ({
        id: e._id,
        source: `${e.examType} · ${e.subject}`,
        title: e.subject,
        score: `${e.marksObtained} / ${e.maxMarks}`,
        comment: e.remarks,
      }));
    return [...fromAssign, ...fromExams];
  }, [assignmentData.list, examResults]);

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="space-y-6"
    >
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            ACADEMIC WORKSPACE
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Assignments &amp; Marks
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-brand-dark/65">
            Manage your assignments, track submissions, and review your academic performance in one
            place.
          </p>
        </div>

        {studentInfo && (
          <div className="rounded-2xl bg-surface-tint px-4 py-2.5 text-xs shrink-0">
            <div className="font-bold text-brand-dark">{studentInfo.fullName}</div>
            <div className="font-mono text-[11px] text-brand-dark/60">
              Grade {studentInfo.grade}
              {studentInfo.section}
              {studentInfo.stream && studentInfo.stream !== 'NONE' ? ` · ${studentInfo.stream}` : ''}{' '}
              · 2026–27
            </div>
          </div>
        )}
      </div>

      {/* 2. Four Academic Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Total Assignments
            </span>
            <BookOpen className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-3xl font-bold text-brand-dark">{assignmentData.total}</div>
          <div className="mt-1 text-xs text-brand-dark/60">Assigned tasks</div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Pending Work
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-3 text-3xl font-bold text-brand-dark">{assignmentData.pending}</div>
          <div className="mt-1 text-xs text-brand-dark/60">
            {assignmentData.overdue > 0 ? `${assignmentData.overdue} overdue` : 'Awaiting submission'}
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Submitted
            </span>
            <CheckCircle2 className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-3xl font-bold text-brand-dark">{assignmentData.submitted}</div>
          <div className="mt-1 text-xs text-brand-dark/60">Awaiting evaluation</div>
        </div>

        <div className="rounded-[1.5rem] bg-surface-obsidian p-5 text-white border border-white/15">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
              Graded
            </span>
            <Award className="h-4 w-4 text-accent-dark-ui" />
          </div>
          <div className="mt-3 text-3xl font-bold">{assignmentData.graded}</div>
          <div className="mt-1 text-xs text-white/70">Evaluated by teachers</div>
        </div>
      </div>

      {/* Section Switcher Tabs */}
      <div className="inline-flex rounded-full border border-brand-dark/10 bg-surface-card p-1">
        <button
          type="button"
          onClick={() => setActiveTab('assignments')}
          className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
            activeTab === 'assignments'
              ? 'bg-brand-accent text-white'
              : 'text-brand-dark/70 hover:text-brand-dark'
          }`}
        >
          My Assignments
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('exams')}
          className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
            activeTab === 'exams'
              ? 'bg-brand-accent text-white'
              : 'text-brand-dark/70 hover:text-brand-dark'
          }`}
        >
          Final Exam Marks
        </button>
      </div>

      {subSuccess && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{subSuccess}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-[1.5rem] bg-surface-card border border-brand-dark/10" />
          ))}
        </div>
      ) : activeTab === 'assignments' ? (
        <div className="space-y-6">
          {/* Assignment Filters */}
          <div className="flex flex-nowrap overflow-x-auto pb-1 sm:flex-wrap gap-2">
            {ASSIGN_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setAssignFilter(f)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  assignFilter === f
                    ? 'bg-brand-accent text-white'
                    : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Assignment Cards */}
          {assignmentData.filtered.length === 0 ? (
            <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/60">
              No assignments in this status.
            </div>
          ) : (
            <div className="space-y-4">
              {assignmentData.filtered.map((a) => (
                <div
                  key={a._id}
                  className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark font-semibold">
                        {a.subject}
                      </span>
                      <span className="rounded-full bg-surface-tint px-3 py-1 text-[10px] font-mono text-brand-dark/70">
                        Grade {a.grade} · Max {a.maxMarks} pts
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                          a.status === 'Graded'
                            ? 'bg-emerald-100 text-emerald-800'
                            : a.status === 'Submitted'
                            ? 'bg-accent-soft text-brand-accent'
                            : a.status === 'Overdue'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {a.status.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-brand-dark/55">
                      Due: {a.dueDate}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-brand-dark">{a.title}</h2>
                    {a.description && (
                      <p className="mt-1 text-xs sm:text-sm text-brand-dark/70">{a.description}</p>
                    )}
                  </div>

                  {a.relatedMaterialIds?.length > 0 && (
                    <div className="rounded-2xl border border-brand-dark/10 bg-brand-cream p-3.5 space-y-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                        Related Study Materials
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {a.relatedMaterialIds.map((mat) => (
                          <button
                            key={mat._id}
                            type="button"
                            onClick={() => downloadAuthorizedMaterial(mat)}
                            className="inline-flex items-center gap-2 rounded-full border border-brand-dark/12 bg-surface-card px-3.5 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-accent hover:text-brand-accent"
                          >
                            <FileText className="h-3.5 w-3.5 text-brand-accent" />
                            <span>{mat.title}</span>
                            <span className="font-mono text-[10px] text-brand-dark/50">
                              {mat.fileType} · {mat.fileSize}
                            </span>
                            <Download className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {a.mySub ? (
                    <div className="rounded-2xl bg-surface-tint p-4 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <span className="text-brand-dark/80">
                          <strong>Your Submission:</strong> {a.mySub.content}
                        </span>
                        {a.mySub.status === 'GRADED' && (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono font-bold text-emerald-800 shrink-0 self-start sm:self-auto">
                            Score: {a.mySub.marks} / {a.maxMarks}
                          </span>
                        )}
                      </div>
                      {a.mySub.feedback && (
                        <div className="text-xs text-brand-dark/75 border-t border-brand-dark/8 pt-2">
                          <strong>Teacher Feedback:</strong> {a.mySub.feedback}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitModal(a);
                          setSubText('');
                          setAttachment(null);
                          setSubError('');
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Submit Work
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 7. Teacher Feedback Section */}
          {feedbackItems.length > 0 && (
            <section className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-brand-accent" />
                <h2 className="text-lg font-bold text-brand-dark">Teacher Feedback</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {feedbackItems.map((fb) => (
                  <div key={fb.id} className="rounded-2xl bg-surface-tint p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-brand-accent font-semibold">
                        {fb.source}
                      </span>
                      <span className="font-mono font-bold text-brand-dark">{fb.score}</span>
                    </div>
                    <div className="font-bold text-brand-dark">{fb.title}</div>
                    <p className="text-brand-dark/75 leading-relaxed">{fb.comment}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* 5 & 6. Final Examination Marks */
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
              EXAMINATION RESULTS
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
              Final Exam Marks
            </h2>
            <p className="text-xs sm:text-sm text-brand-dark/65">
              Review your officially published examination results and subject-wise academic
              performance.
            </p>
          </div>

          {/* Custom MinimalSelect Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                Examination Type
              </label>
              <MinimalSelect
                label="Examination Type"
                value={examType}
                onChange={setExamType}
                options={EXAM_TYPE_OPTIONS}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                Academic Year
              </label>
              <MinimalSelect
                label="Academic Year"
                value={academicYear}
                onChange={setAcademicYear}
                options={YEAR_OPTIONS}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                Subject
              </label>
              <MinimalSelect
                label="Subject"
                value={subjectFilter}
                onChange={setSubjectFilter}
                options={subjectOptions}
              />
            </div>
          </div>

          {/* Examination Summary Strip */}
          {filteredExams.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-surface-obsidian p-4 text-white">
                <div className="text-[10px] font-mono uppercase text-accent-dark-ui">
                  Overall Percentage
                </div>
                <div className="mt-1 text-2xl font-bold font-mono">{examSummary.pct}%</div>
              </div>
              <div className="rounded-2xl bg-surface-tint p-4">
                <div className="text-[10px] font-mono uppercase text-brand-dark/55">
                  Total Marks
                </div>
                <div className="mt-1 text-2xl font-bold font-mono text-brand-dark">
                  {examSummary.totalObtained} / {examSummary.totalMax}
                </div>
              </div>
              <div className="rounded-2xl bg-surface-tint p-4">
                <div className="text-[10px] font-mono uppercase text-brand-dark/55">
                  Overall Grade
                </div>
                <div className="mt-1 text-2xl font-bold font-mono text-brand-accent">
                  {examSummary.grade}
                </div>
              </div>
              <div className="rounded-2xl bg-surface-tint p-4">
                <div className="text-[10px] font-mono uppercase text-brand-dark/55">
                  Published Date
                </div>
                <div className="mt-1 text-base font-bold font-mono text-brand-dark">
                  {examSummary.latestDate}
                </div>
              </div>
            </div>
          )}

          {/* Marks Table (Desktop) + Cards (Mobile) */}
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card overflow-hidden">
            {filteredExams.length === 0 ? (
              <div className="p-8 text-center text-xs text-brand-dark/60">
                No published examination results match the selected filters.
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-tint text-[10px] font-mono uppercase tracking-wider text-brand-dark/60">
                      <tr>
                        <th className="px-6 py-3.5">Subject</th>
                        <th className="px-6 py-3.5">Exam Type</th>
                        <th className="px-6 py-3.5 text-right">Max Marks</th>
                        <th className="px-6 py-3.5 text-right">Marks Obtained</th>
                        <th className="px-6 py-3.5 text-right">Percentage</th>
                        <th className="px-6 py-3.5">Grade</th>
                        <th className="px-6 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-dark/8">
                      {filteredExams.map((r) => {
                        const pct = Math.round((r.marksObtained / r.maxMarks) * 100);
                        return (
                          <tr key={r._id} className="hover:bg-surface-tint/40">
                            <td className="px-6 py-4 font-bold text-brand-dark">{r.subject}</td>
                            <td className="px-6 py-4 text-brand-dark/70">{r.examType}</td>
                            <td className="px-6 py-4 text-right font-mono">{r.maxMarks}</td>
                            <td className="px-6 py-4 text-right font-mono font-bold text-brand-dark">
                              {r.marksObtained}
                            </td>
                            <td className="px-6 py-4 text-right font-mono">{pct}%</td>
                            <td className="px-6 py-4 font-mono font-bold text-brand-accent">
                              {r.grade}
                            </td>
                            <td className="px-6 py-4">
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-800">
                                Published
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden divide-y divide-brand-dark/8">
                  {filteredExams.map((r) => {
                    const pct = Math.round((r.marksObtained / r.maxMarks) * 100);
                    return (
                      <div key={r._id} className="p-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-brand-dark">{r.subject}</div>
                          <div className="text-[11px] font-mono text-brand-dark/55">
                            {r.examType} · Grade {r.grade}
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-sm font-bold text-brand-dark">
                            {r.marksObtained} / {r.maxMarks}
                          </div>
                          <div className="text-[11px] text-emerald-700 font-bold">
                            {pct}% · Published
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* 8. Subject-Wise Marks Chart (when real data exists) */}
          {filteredExams.length > 0 && (
            <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-brand-accent" />
                <h3 className="text-base font-bold text-brand-dark">Subject-Wise Performance</h3>
              </div>
              <div className="space-y-3">
                {filteredExams.map((r) => {
                  const pct = Math.round((r.marksObtained / r.maxMarks) * 100);
                  return (
                    <div key={r._id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-brand-dark">{r.subject}</span>
                        <span className="font-mono text-brand-accent">
                          {r.marksObtained}/{r.maxMarks} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-surface-tint overflow-hidden">
                        <div
                          className="h-full rounded-full bg-brand-accent"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Assignment Submission Modal */}
      {submitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[1.75rem] bg-surface-card p-6 sm:p-7 border border-brand-dark/10 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-brand-dark/10">
              <div>
                <div className="text-[10px] font-mono uppercase text-brand-accent">
                  {submitModal.subject} · Due {submitModal.dueDate}
                </div>
                <h2 className="text-lg font-bold text-brand-dark">{submitModal.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSubmitModal(null)}
                aria-label="Close submission modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitModal.description && (
              <p className="text-xs text-brand-dark/70 bg-surface-tint rounded-xl p-3">
                {submitModal.description}
              </p>
            )}

            {subError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                {subError}
              </div>
            )}

            <form onSubmit={handleSubmitWork} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Written Response / Solution Summary *
                </label>
                <textarea
                  rows={4}
                  required
                  value={subText}
                  onChange={(e) => setSubText(e.target.value)}
                  placeholder="Enter your solution summary, lab readings, or notes..."
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
                  Attachment (PDF, PNG, JPG, WEBP · Max 5 MB)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  onChange={handleAttachment}
                  className="block w-full text-xs text-brand-dark/70 file:mr-3 file:rounded-full file:border-0 file:bg-surface-tint file:px-4 file:py-2 file:text-xs file:font-bold file:text-brand-dark hover:file:bg-accent-soft"
                />
                {attachment && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-mono text-brand-dark">
                    <FileText className="h-3.5 w-3.5 text-brand-accent" />
                    <span>{attachment.name}</span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="text-red-600 font-bold ml-1"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitModal(null)}
                  className="rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
