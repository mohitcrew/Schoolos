import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, ArrowLeft, Trash2, HeartPulse, ShieldAlert, X } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import MinimalSelect from '../components/MinimalSelect';

const STAGE_CHIPS = [
  { value: 'ALL', label: 'All Stages' },
  { value: 'PRIMARY', label: 'Primary (1–5)' },
  { value: 'MIDDLE', label: 'Middle (6–8)' },
  { value: 'HIGH', label: 'High (9–10)' },
  { value: 'INTERMEDIATE', label: 'Intermediate (11–12)' },
];

const GRADE_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `Grade ${i + 1}`,
  meta: i + 1 <= 5 ? 'Primary' : i + 1 <= 8 ? 'Middle' : i + 1 <= 10 ? 'High' : 'Intermediate',
}));

const SECTION_OPTIONS = [
  { value: 'A', label: 'Section A' },
  { value: 'B', label: 'Section B' },
  { value: 'C', label: 'Section C' },
];

const STREAM_OPTIONS = [
  { value: 'MPC', label: 'MPC', meta: 'Maths, Physics, Chemistry' },
  { value: 'BiPC', label: 'BiPC', meta: 'Biology, Physics, Chemistry' },
  { value: 'CEC', label: 'CEC', meta: 'Civics, Economics, Commerce' },
  { value: 'MEC', label: 'MEC', meta: 'Maths, Economics, Commerce' },
  { value: 'HUMANITIES', label: 'Humanities', meta: 'Arts & Social Sciences' },
];

export default function StudentsPage() {
  const { user } = useAuth();
  const canEdit = user?.role === 'ADMIN' || user?.role === 'TEACHER' || user?.role === 'STAFF';

  const [students, setStudents] = useState([]);
  const [stage, setStage] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [mobilePane, setMobilePane] = useState('list');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    grade: 11,
    section: 'A',
    stream: 'MPC',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    healthNote: '',
  });

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/students', { params: { stage, search } });
      setStudents(data.students);
      if (data.students.length > 0 && !selectedId) {
        setSelectedId(data.students[0]._id);
      }
    } finally {
      setLoading(false);
    }
  }, [stage, search]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    api
      .get(`/students/${selectedId}`)
      .then((res) => setDetail(res.data))
      .catch(() => setDetail(null));
  }, [selectedId]);

  const handleSelectStudent = (id) => {
    setSelectedId(id);
    setMobilePane('detail');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      const payload = {
        ...form,
        stream: form.grade >= 11 ? form.stream : 'NONE',
      };
      const { data } = await api.post('/students', payload);
      setShowCreate(false);
      setForm({
        fullName: '',
        grade: 11,
        section: 'A',
        stream: 'MPC',
        guardianName: '',
        guardianPhone: '',
        guardianEmail: '',
        healthNote: '',
      });
      await loadStudents();
      setSelectedId(data.student._id);
      setMobilePane('detail');
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not enroll student');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student and all linked records?')) return;
    await api.delete(`/students/${id}`);
    setSelectedId(null);
    setDetail(null);
    setMobilePane('list');
    await loadStudents();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-5">
      {/* Header (hidden on mobile detail view per AtoZenius Section 5D) */}
      <div className={`${mobilePane === 'detail' ? 'hidden lg:flex' : 'flex'} flex-col sm:flex-row sm:items-end justify-between gap-4`}>
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Student 360 Directory
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Classes 1 to 12
          </h1>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0"
          >
            <Plus className="h-4 w-4" />
            Enroll Student
          </button>
        )}
      </div>

      {/* Filter Chips & Search */}
      <div className={`${mobilePane === 'detail' ? 'hidden lg:block' : 'block'} space-y-3`}>
        <div className="flex flex-nowrap overflow-x-auto pb-1 lg:flex-wrap gap-2">
          {STAGE_CHIPS.map((chip) => {
            const active = stage === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => setStage(chip.value)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-brand-accent text-white'
                    : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-brand-dark/40 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, ID (SOS-...), or guardian..."
            className="w-full rounded-2xl border border-brand-dark/10 bg-surface-card pl-11 pr-4 py-2.5 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
          />
        </div>
      </div>

      {/* Master-Detail Split Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* List Pane */}
        <div
          className={`lg:col-span-4 space-y-2.5 ${
            mobilePane === 'detail' ? 'hidden lg:block' : 'block'
          }`}
        >
          {loading ? (
            <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 text-center text-xs font-mono text-brand-dark/50">
              Loading students...
            </div>
          ) : students.length === 0 ? (
            <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 text-center text-xs text-brand-dark/60">
              No students match the current filter.
            </div>
          ) : (
            students.map((s) => {
              const active = s._id === selectedId;
              const initials = s.fullName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => handleSelectStudent(s._id)}
                  className={`w-full flex items-center gap-3.5 rounded-[1.5rem] border p-4 text-left transition-colors ${
                    active
                      ? 'border-brand-accent bg-accent-soft/60'
                      : 'border-brand-dark/10 bg-surface-card hover:bg-surface-tint'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      active ? 'bg-brand-accent text-white' : 'bg-surface-tint text-brand-accent'
                    }`}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-brand-dark">{s.fullName}</span>
                      {s.status === 'AT_RISK' && (
                        <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-800">
                          AT_RISK
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] font-mono text-brand-dark/55">
                      {s.studentCode} · Gr {s.grade}{s.section}
                      {s.stream !== 'NONE' ? ` · ${s.stream}` : ''}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Detail Pane */}
        <div
          className={`lg:col-span-8 ${
            mobilePane === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          {detail?.student ? (
            <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-5 sm:p-7 space-y-6">
              {/* Mobile Back Header */}
              <div className="flex lg:hidden items-center justify-between pb-3 border-b border-brand-dark/10">
                <button
                  type="button"
                  onClick={() => setMobilePane('list')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Directory
                </button>
                <span className="text-[11px] font-mono text-brand-dark/50">
                  {detail.student.studentCode}
                </span>
              </div>

              {/* Student Identity Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                      {detail.student.stage}
                    </span>
                    <span className="rounded-full bg-surface-tint px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark/70">
                      Grade {detail.student.grade} · Section {detail.student.section}
                    </span>
                    {detail.student.stream !== 'NONE' && (
                      <span className="rounded-full bg-surface-obsidian px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
                        Stream: {detail.student.stream}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                    {detail.student.fullName}
                  </h2>
                  <p className="mt-1 text-xs font-mono text-brand-dark/55">
                    ID: {detail.student.studentCode} · Risk Score: {detail.student.attendanceRiskScore}/100
                  </p>
                </div>

                {user?.role === 'ADMIN' && (
                  <button
                    type="button"
                    onClick={() => handleDelete(detail.student._id)}
                    className="self-start inline-flex items-center gap-1.5 rounded-full border border-red-600/20 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>

              {/* Guardian & Health Vault */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-surface-tint p-4">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                    Primary Guardian
                  </div>
                  <div className="mt-1 text-sm font-bold text-brand-dark">
                    {detail.student.guardianName}
                  </div>
                  <div className="mt-1 text-xs text-brand-dark/70 font-mono">
                    {detail.student.guardianPhone}
                  </div>
                  <div className="mt-0.5 text-xs text-brand-dark/70 break-all">
                    {detail.student.guardianEmail}
                  </div>
                </div>

                <div className="rounded-2xl bg-surface-tint p-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                    <HeartPulse className="h-3.5 w-3.5 text-brand-accent" />
                    Health & Safeguarding Vault
                  </div>
                  <div className="mt-1.5 text-xs leading-relaxed text-brand-dark/80">
                    {detail.student.healthNote || 'No restricted medical or allergy alerts recorded.'}
                  </div>
                </div>
              </div>

              {/* Recent Attendance */}
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50 mb-2.5">
                  Recent Attendance ({detail.attendance?.length || 0})
                </div>
                {detail.attendance?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {detail.attendance.map((a) => (
                      <div
                        key={a._id}
                        className="rounded-xl border border-brand-dark/10 px-3 py-2 text-xs"
                      >
                        <div className="font-mono text-[10px] text-brand-dark/50">{a.date}</div>
                        <div
                          className={`font-bold ${
                            a.status === 'PRESENT'
                              ? 'text-emerald-700'
                              : a.status === 'ABSENT'
                              ? 'text-red-600'
                              : 'text-amber-600'
                          }`}
                        >
                          {a.status}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-brand-dark/55">No attendance records logged yet.</p>
                )}
              </div>

              {/* Fee Invoices */}
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50 mb-2.5">
                  Fee Ledger ({detail.invoices?.length || 0})
                </div>
                {detail.invoices?.length ? (
                  <div className="divide-y divide-brand-dark/8 rounded-2xl border border-brand-dark/10">
                    {detail.invoices.map((inv) => (
                      <div
                        key={inv._id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5"
                      >
                        <div>
                          <div className="text-xs font-bold text-brand-dark">{inv.title}</div>
                          <div className="text-[11px] font-mono text-brand-dark/50">
                            {inv.invoiceCode} · Due {inv.dueDate}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-bold text-brand-dark">
                            ₹{inv.paidAmount.toLocaleString('en-IN')} / ₹{inv.amount.toLocaleString('en-IN')}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                              inv.status === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : inv.status === 'OVERDUE'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-brand-dark/55">No invoices issued.</p>
                )}
              </div>

              {/* Linked Agent Drafts */}
              {detail.agentDrafts?.length > 0 && (
                <div className="rounded-2xl bg-surface-obsidian p-4 text-white">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Agentic Alerts ({detail.agentDrafts.length})
                  </div>
                  <div className="mt-2 space-y-2">
                    {detail.agentDrafts.map((d) => (
                      <div key={d._id} className="text-xs text-white/85 flex items-center justify-between gap-2">
                        <span className="truncate">{d.title}</span>
                        <span className="shrink-0 font-mono text-[10px] text-accent-dark-ui">
                          {d.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/55">
              Select a student from the directory to view their 360° profile.
            </div>
          )}
        </div>
      </div>

      {/* Enroll Student Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-[1.75rem] bg-surface-card p-6 sm:p-7 border border-brand-dark/10">
            <div className="flex items-center justify-between pb-4 border-b border-brand-dark/10">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  Admissions & Enrollment
                </div>
                <h2 className="text-xl font-bold text-brand-dark">Enroll New Student</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Student Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Neha Reddy"
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Grade (1–12)
                  </label>
                  <MinimalSelect
                    label="Grade"
                    value={form.grade}
                    onChange={(v) => setForm({ ...form, grade: v })}
                    options={GRADE_OPTIONS}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Section
                  </label>
                  <MinimalSelect
                    label="Section"
                    value={form.section}
                    onChange={(v) => setForm({ ...form, section: v })}
                    options={SECTION_OPTIONS}
                  />
                </div>
              </div>

              {form.grade >= 11 && (
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Intermediate Stream (Grades 11–12)
                  </label>
                  <MinimalSelect
                    label="Stream"
                    value={form.stream}
                    onChange={(v) => setForm({ ...form, stream: v })}
                    options={STREAM_OPTIONS}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Guardian Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                    className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Guardian Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={form.guardianPhone}
                    onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                    placeholder="+91-98..."
                    className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Guardian Email
                </label>
                <input
                  type="email"
                  required
                  value={form.guardianEmail}
                  onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Health / Allergy Note (Optional)
                </label>
                <input
                  type="text"
                  value={form.healthNote}
                  onChange={(e) => setForm({ ...form, healthNote: e.target.value })}
                  placeholder="Optional medical vault note"
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-full border border-brand-dark/12 px-5 py-2.5 text-xs font-bold text-brand-dark"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich"
                >
                  Save Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
