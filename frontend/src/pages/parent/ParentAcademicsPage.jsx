import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useParentChild } from '../../context/ParentChildContext';
import ParentChildSwitcher from '../../components/ParentChildSwitcher';

const ASSIGN_FILTERS = ['ALL', 'PENDING', 'SUBMITTED', 'GRADED', 'OVERDUE'];

export default function ParentAcademicsPage() {
  const { selectedChild, selectedChildId } = useParentChild();

  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [assignFilter, setAssignFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAcademics = useCallback(async () => {
    if (!selectedChildId) {
      setAssignments([]);
      setExams([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [assignRes, examRes] = await Promise.all([
        api.get('/academics/assignments', { params: { studentId: selectedChildId } }),
        api.get('/academics/exams', { params: { studentId: selectedChildId } }),
      ]);
      setAssignments(assignRes.data.assignments || []);
      setExams(examRes.data.results || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load academic records');
    } finally {
      setLoading(false);
    }
  }, [selectedChildId]);

  useEffect(() => {
    document.title = 'Academics & Results | Parent Portal | SchoolOS';
    fetchAcademics();
  }, [fetchAcademics]);

  const todayIso = new Date().toISOString().slice(0, 10);

  const enrichedAssignments = useMemo(() => {
    return assignments.map((a) => {
      const sub = a.submissions?.find(
        (s) => (s.studentId?._id || s.studentId) === selectedChildId
      );
      let status = 'PENDING';
      if (sub?.status === 'GRADED') status = 'GRADED';
      else if (sub) status = 'SUBMITTED';
      else if (a.dueDate < todayIso) status = 'OVERDUE';

      return { ...a, studentSubmission: sub || null, computedStatus: status };
    });
  }, [assignments, selectedChildId, todayIso]);

  const filteredAssignments = useMemo(() => {
    if (assignFilter === 'ALL') return enrichedAssignments;
    return enrichedAssignments.filter((a) => a.computedStatus === assignFilter);
  }, [enrichedAssignments, assignFilter]);

  const subjects = useMemo(() => {
    const set = new Set();
    assignments.forEach((a) => a.subject && set.add(a.subject));
    exams.forEach((e) => e.subject && set.add(e.subject));
    return [...set];
  }, [assignments, exams]);

  const averagePct = useMemo(() => {
    if (!exams.length) return null;
    const totalPct = exams.reduce(
      (sum, e) => sum + (e.maxMarks ? (e.marksObtained / e.maxMarks) * 100 : 0),
      0
    );
    return Math.round(totalPct / exams.length);
  }, [exams]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            ACADEMIC PROGRESS · READ-ONLY
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Academics &amp; Results</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Monitor assignments, teacher feedback, and officially published examination results for your selected child.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-brand-dark/65 bg-surface-card border border-brand-dark/10 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-brand-accent" />
          Only published exam marks are visible
        </div>
      </div>

      <ParentChildSwitcher label="Select Child Academics" />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchAcademics}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Academic Overview */}
      {selectedChild && (
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">
              Grade &amp; Stream
            </p>
            <p className="text-base font-bold text-brand-dark mt-1">
              Grade {selectedChild.grade}
              {selectedChild.section}
              {selectedChild.stream && selectedChild.stream !== 'NONE'
                ? ` · ${selectedChild.stream}`
                : ''}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">
              Current Term
            </p>
            <p className="text-base font-bold text-brand-dark mt-1">Term 1 · AY 2026–27</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">
              Active Subjects
            </p>
            <p className="text-xs font-medium text-brand-dark mt-1.5">
              {subjects.length ? subjects.join(', ') : 'Configured by campus faculty'}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">
              Published Exam Average
            </p>
            <p className="text-base font-bold text-brand-dark mt-1">
              {averagePct !== null ? `${averagePct}%` : 'Awaiting publication'}
            </p>
          </div>
        </div>
      )}

      {/* Assignments Section */}
      <section className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-brand-accent" />
              Assignments &amp; Homework
            </h2>
            <p className="text-xs text-brand-dark/60">
              Read-only view of assigned tasks, submission status, and teacher feedback.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ASSIGN_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setAssignFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                  assignFilter === f
                    ? 'bg-surface-obsidian text-white'
                    : 'bg-brand-cream text-brand-dark/75 hover:bg-surface-tint'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-brand-cream/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="py-8 text-center text-sm text-brand-dark/60">
            No assignments match this filter for the selected child.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredAssignments.map((a) => {
              const st = a.computedStatus;
              const badgeClass =
                st === 'GRADED'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : st === 'SUBMITTED'
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : st === 'OVERDUE'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200';

              return (
                <div
                  key={a._id}
                  className="p-4 rounded-2xl bg-brand-cream/50 border border-brand-dark/10 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
                        {a.subject} · Max {a.maxMarks} pts
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${badgeClass}`}
                      >
                        {st === 'GRADED' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : st === 'OVERDUE' ? (
                          <AlertCircle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {st}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-brand-dark mt-1">{a.title}</h3>
                    {a.description && (
                      <p className="text-xs text-brand-dark/65 mt-1 line-clamp-2">{a.description}</p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-brand-dark/10 text-xs space-y-1">
                    <div className="flex justify-between text-brand-dark/65">
                      <span>Assigned: {a.createdAt ? a.createdAt.slice(0, 10) : '—'}</span>
                      <span>Due: {a.dueDate}</span>
                    </div>
                    {a.studentSubmission?.status === 'GRADED' && (
                      <div className="bg-white rounded-xl p-2.5 border border-brand-dark/10 mt-2">
                        <p className="font-bold text-brand-dark">
                          Score: {a.studentSubmission.marks} / {a.maxMarks}
                        </p>
                        {a.studentSubmission.feedback && (
                          <p className="text-[11px] text-brand-dark/70 mt-0.5">
                            Teacher Feedback: {a.studentSubmission.feedback}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Published Examination Results */}
      <section className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
            <Award className="w-4 h-4 text-brand-accent" />
            Published Examination Results
          </h2>
          <p className="text-xs text-brand-dark/60">
            Official published examination scores and subject-wise remarks.
          </p>
        </div>

        {loading ? (
          <div className="h-32 bg-brand-cream/60 rounded-xl animate-pulse" />
        ) : exams.length === 0 ? (
          <div className="py-8 text-center text-sm text-brand-dark/60">
            No published examination results available yet for this child.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-dark/10 text-brand-dark/55 uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Examination</th>
                  <th className="py-2.5 pr-3">Subject</th>
                  <th className="py-2.5 pr-3">Marks</th>
                  <th className="py-2.5 pr-3">Percentage</th>
                  <th className="py-2.5 pr-3">Grade</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Teacher Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-dark/10">
                {exams.map((ex) => {
                  const pct = ex.maxMarks
                    ? Math.round((ex.marksObtained / ex.maxMarks) * 100)
                    : 0;
                  return (
                    <tr key={ex._id} className="hover:bg-brand-cream/40">
                      <td className="py-3 pr-3 font-medium text-brand-dark">
                        {ex.examType?.replace(/_/g, ' ')} ({ex.academicYear})
                      </td>
                      <td className="py-3 pr-3 font-semibold text-brand-dark">{ex.subject}</td>
                      <td className="py-3 pr-3 font-bold text-brand-dark">
                        {ex.marksObtained} / {ex.maxMarks}
                      </td>
                      <td className="py-3 pr-3 text-brand-dark">{pct}%</td>
                      <td className="py-3 pr-3">
                        <span className="px-2 py-0.5 rounded-full bg-surface-tint font-semibold text-brand-dark">
                          {ex.gradeLabel}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          Published
                        </span>
                      </td>
                      <td className="py-3 text-brand-dark/70">{ex.remarks || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
