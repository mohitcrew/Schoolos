import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, BookOpen, CheckCircle2, X } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import MinimalSelect from '../components/MinimalSelect';

const GRADE_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `Grade ${i + 1}`,
  meta: i + 1 <= 5 ? 'Primary' : i + 1 <= 8 ? 'Middle' : i + 1 <= 10 ? 'High' : 'Intermediate',
}));

export default function AssignmentsPage() {
  const { user } = useAuth();
  const canCreate = user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const isStudent = user?.role === 'STUDENT';

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [submittingText, setSubmittingText] = useState({});
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [form, setForm] = useState({
    title: '',
    subject: '',
    description: '',
    grade: 12,
    maxMarks: 50,
    dueDate: new Date().toISOString().slice(0, 10),
  });

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/academics/assignments');
      setAssignments(data.assignments);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/academics/assignments', form);
    setShowCreate(false);
    setForm({
      title: '',
      subject: '',
      description: '',
      grade: 12,
      maxMarks: 50,
      dueDate: new Date().toISOString().slice(0, 10),
    });
    await loadAssignments();
  };

  const handleStudentSubmit = async (assignmentId) => {
    const content = submittingText[assignmentId];
    if (!content?.trim()) return;
    await api.post(`/academics/assignments/${assignmentId}/submit`, { content });
    setFeedbackMsg('Assignment submitted successfully.');
    await loadAssignments();
  };

  const handleGrade = async (assignmentId, studentId, maxMarks) => {
    const marks = window.prompt(`Enter marks (out of ${maxMarks}):`, String(maxMarks));
    if (marks === null) return;
    await api.post(`/academics/assignments/${assignmentId}/grade`, {
      studentId,
      marks: Number(marks),
      feedback: 'Evaluated via Teacher Desk',
    });
    await loadAssignments();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Academic Workspace
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Assignments &amp; Marks
          </h1>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0"
          >
            <Plus className="h-4 w-4" />
            New Assignment
          </button>
        )}
      </div>

      {feedbackMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {feedbackMsg}
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/60">
            No assignments posted for your scope yet.
          </div>
        ) : (
          assignments.map((a) => {
            const mySub = isStudent
              ? a.submissions?.find(
                  (s) => (s.studentId?._id || s.studentId) === user?.linkedStudentId
                )
              : null;

            return (
              <div
                key={a._id}
                className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                      {a.subject}
                    </span>
                    <span className="rounded-full bg-surface-tint px-3 py-1 text-[10px] font-mono text-brand-dark/70">
                      Grade {a.grade} · Max {a.maxMarks} pts
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-brand-dark/55">Due {a.dueDate}</span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-brand-accent shrink-0" />
                    {a.title}
                  </h2>
                  {a.description && (
                    <p className="mt-1 text-xs sm:text-sm text-brand-dark/70">{a.description}</p>
                  )}
                </div>

                {/* Student Submission Box */}
                {isStudent && (
                  <div className="pt-2 border-t border-brand-dark/8">
                    {mySub ? (
                      <div className="rounded-2xl bg-surface-tint p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="text-xs text-brand-dark/80">
                          <span className="font-bold text-brand-accent inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {mySub.status}
                          </span>{' '}
                          — {mySub.content}
                        </div>
                        {mySub.marks !== null && (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-mono font-bold text-emerald-800 shrink-0">
                            Score: {mySub.marks} / {a.maxMarks}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={submittingText[a._id] || ''}
                          onChange={(e) =>
                            setSubmittingText({ ...submittingText, [a._id]: e.target.value })
                          }
                          placeholder="Enter solution summary or document link..."
                          className="w-full sm:flex-1 min-w-0 rounded-full border border-brand-dark/12 px-4 py-2 text-xs focus:outline-none focus:border-brand-accent"
                        />
                        <button
                          type="button"
                          onClick={() => handleStudentSubmit(a._id)}
                          className="w-full sm:w-auto shrink-0 rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white hover:bg-blue-rich"
                        >
                          Submit Work
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Teacher/Admin Submissions List */}
                {canCreate && a.submissions?.length > 0 && (
                  <div className="pt-2 border-t border-brand-dark/8 space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                      Submissions ({a.submissions.length})
                    </div>
                    {a.submissions.map((sub, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-surface-tint p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-bold text-brand-dark">
                            {sub.studentId?.fullName || 'Student'}
                          </span>{' '}
                          <span className="font-mono text-[10px] text-brand-dark/50">
                            ({sub.studentId?.studentCode})
                          </span>
                          <div className="text-brand-dark/75 mt-0.5">{sub.content}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {sub.status === 'GRADED' ? (
                            <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono font-bold text-emerald-800">
                              {sub.marks} / {a.maxMarks}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleGrade(a._id, sub.studentId?._id || sub.studentId, a.maxMarks)
                              }
                              className="rounded-full bg-brand-accent px-3.5 py-1.5 font-bold text-white"
                            >
                              Grade
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Create Assignment Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] bg-surface-card p-6 border border-brand-dark/10">
            <div className="flex items-center justify-between pb-3 border-b border-brand-dark/10">
              <h2 className="text-lg font-bold text-brand-dark">Create Assignment</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Physics (MPC)"
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                    Grade
                  </label>
                  <MinimalSelect
                    label="Grade"
                    value={form.grade}
                    onChange={(v) => setForm({ ...form, grade: v })}
                    options={GRADE_OPTIONS}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Instructions
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white"
                >
                  Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
