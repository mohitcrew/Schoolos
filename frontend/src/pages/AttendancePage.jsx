import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import MinimalSelect from '../components/MinimalSelect';

const GRADE_FILTERS = [
  { value: 'ALL', label: 'All Grades', meta: 'Classes 1–12' },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: `Grade ${i + 1}`,
    meta: i + 1 <= 5 ? 'Primary' : i + 1 <= 8 ? 'Middle' : i + 1 <= 10 ? 'High' : 'Intermediate',
  })),
];

const STATUS_BUTTONS = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];

export default function AttendancePage() {
  const { user } = useAuth();
  const canMark = user?.role === 'ADMIN' || user?.role === 'TEACHER';

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [grade, setGrade] = useState('ALL');
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = grade !== 'ALL' ? { grade } : {};
      const [stuRes, attRes] = await Promise.all([
        api.get('/students', { params }),
        api.get('/attendance', { params: { date, ...params } }),
      ]);

      const existingMap = {};
      for (const rec of attRes.data.records) {
        const sid = rec.studentId?._id || rec.studentId;
        existingMap[sid] = rec.status;
      }

      const initialMarks = {};
      for (const s of stuRes.data.students) {
        initialMarks[s._id] = existingMap[s._id] || 'PRESENT';
      }

      setStudents(stuRes.data.students);
      setMarks(initialMarks);
    } finally {
      setLoading(false);
    }
  }, [date, grade]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitRollCall = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const entries = students.map((s) => ({
        studentId: s._id,
        status: marks[s._id] || 'PRESENT',
      }));
      const { data } = await api.post('/attendance/bulk', { date, entries });
      setFeedback({
        message: data.message,
        drafts: data.triggeredDraftsCount,
      });
      await loadData();
    } catch (err) {
      setFeedback({ error: err.response?.data?.message || 'Failed to save attendance' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Daily Roll Call & Safeguarding
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Attendance Desk
          </h1>
        </div>
        {canMark && students.length > 0 && (
          <button
            type="button"
            disabled={saving}
            onClick={handleSubmitRollCall}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60 shrink-0"
          >
            <CheckCircle2 className="h-4 w-4" />
            {saving ? 'Saving Roll Call...' : `Submit Roll Call (${students.length})`}
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/50 mb-1">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl sm:rounded-2xl border border-brand-dark/12 bg-surface-card px-4 py-2.5 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
          />
        </div>
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/50 mb-1">
            Filter Grade
          </label>
          <MinimalSelect
            label="Filter Grade"
            value={grade}
            onChange={setGrade}
            options={GRADE_FILTERS}
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.error
              ? 'bg-red-50 border border-red-200 text-red-700'
              : 'bg-accent-soft border border-brand-accent/20 text-brand-accent'
          }`}
        >
          <span>{feedback.error || feedback.message}</span>
          {feedback.drafts > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-obsidian px-3 py-1 text-[10px] font-mono text-accent-dark-ui shrink-0">
              <Sparkles className="h-3 w-3" />
              {feedback.drafts} Safeguarding Draft(s) Queued
            </span>
          )}
        </div>
      )}

      {/* Roll Call List */}
      <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card divide-y divide-brand-dark/8">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading roll call...
          </div>
        ) : students.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-dark/60">
            No students found for this selection.
          </div>
        ) : (
          students.map((s) => {
            const current = marks[s._id] || 'PRESENT';
            return (
              <div
                key={s._id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-brand-dark truncate">{s.fullName}</span>
                    {s.status === 'AT_RISK' && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-800">
                        Risk {s.attendanceRiskScore}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono text-brand-dark/55">
                    {s.studentCode} · Grade {s.grade}{s.section}
                    {s.stream !== 'NONE' ? ` · ${s.stream}` : ''}
                  </div>
                </div>

                {/* Multi-action status pills: grid-cols-2 on mobile, flex on sm+ */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {STATUS_BUTTONS.map((st) => {
                    const active = current === st;
                    const activeStyle =
                      st === 'PRESENT'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : st === 'ABSENT'
                        ? 'bg-red-600 text-white border-red-600'
                        : st === 'LATE'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-brand-accent text-white border-brand-accent';
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={!canMark}
                        onClick={() => setMarks((prev) => ({ ...prev, [s._id]: st }))}
                        className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
                          active
                            ? activeStyle
                            : 'border-brand-dark/12 bg-surface-card text-brand-dark/70 hover:bg-surface-tint'
                        } disabled:cursor-default`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
