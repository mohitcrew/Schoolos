import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  PlusCircle,
  BookOpen,
  FileText,
  Send,
  Archive,
  Edit3,
  Eye,
  CheckCircle2,
  X,
  RefreshCw,
  FolderOpen,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import MinimalSelect from '../../components/MinimalSelect';

const TABS = [
  { key: 'ALL', label: 'All Assignments' },
  { key: 'PUBLISHED', label: 'Published' },
  { key: 'DRAFTS', label: 'Drafts' },
  { key: 'SUBMISSIONS', label: 'Submissions' },
  { key: 'ARCHIVED', label: 'Archived' },
];

const TYPE_OPTIONS = [
  { value: 'HOMEWORK', label: 'Homework' },
  { value: 'CLASSWORK', label: 'Classwork' },
  { value: 'PROJECT', label: 'Project' },
  { value: 'PRACTICAL', label: 'Practical' },
  { value: 'LAB_REPORT', label: 'Laboratory Report' },
  { value: 'ASSESSMENT', label: 'Assessment' },
];

const SECTION_OPTIONS = [
  { value: 'ALL', label: 'All Sections' },
  { value: 'A', label: 'Section A' },
  { value: 'B', label: 'Section B' },
  { value: 'C', label: 'Section C' },
];

export default function TeacherAssignmentsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const todayIso = new Date().toISOString().slice(0, 10);

  const [tab, setTab] = useState(searchParams.get('tab') || 'ALL');
  const [assignments, setAssignments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Create / Edit modal
  const [editorOpen, setEditorOpen] = useState(searchParams.get('new') === '1');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    subject: user?.assignedSubjects?.[0] || 'Physics (MPC)',
    description: '',
    instructions: '',
    assignmentType: 'HOMEWORK',
    grade: String(user?.assignedGrades?.[0] || 12),
    section: 'ALL',
    maxMarks: '50',
    assignedDate: todayIso,
    dueDate: todayIso,
    relatedMaterialIds: [],
  });
  const [savingForm, setSavingForm] = useState(false);
  const [formError, setFormError] = useState('');

  // Preview & Publish confirmation modal
  const [previewItem, setPreviewItem] = useState(null);
  const [publishing, setPublishing] = useState(false);

  // Submission Grading modal
  const [gradeTarget, setGradeTarget] = useState(null); // { assignment, sub }
  const [gradeForm, setGradeForm] = useState({ marks: '', feedback: '', status: 'GRADED' });
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [assignRes, matRes] = await Promise.all([
        api.get('/academics/assignments'),
        api.get('/materials').catch(() => ({ data: { materials: [] } })),
      ]);
      setAssignments(assignRes.data.assignments || []);
      setMaterials(matRes.data.materials || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load assignments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Assignments & Drafts | Teacher Portal | SchoolOS';
    loadData();
  }, [loadData]);

  const gradeOptions = useMemo(() => {
    const grades = user?.assignedGrades?.length
      ? [...user.assignedGrades].sort((a, b) => a - b)
      : [9, 10, 11, 12];
    return grades.map((g) => ({ value: String(g), label: `Grade ${g}` }));
  }, [user]);

  const subjectOptions = useMemo(() => {
    const base = user?.assignedSubjects?.length
      ? user.assignedSubjects
      : ['Physics (MPC)', 'Mathematics (MPC)', 'Chemistry', 'English'];
    return base.map((s) => ({ value: s, label: s }));
  }, [user]);

  const stats = useMemo(() => {
    const total = assignments.length;
    const published = assignments.filter((a) => (a.status || 'PUBLISHED') === 'PUBLISHED').length;
    const drafts = assignments.filter((a) => a.status === 'DRAFT').length;
    const archived = assignments.filter((a) => a.status === 'ARCHIVED').length;
    const submissions = assignments.reduce((sum, a) => sum + (a.submissions?.length || 0), 0);
    const pendingReviews = assignments.reduce(
      (sum, a) => sum + (a.submissions || []).filter((s) => s.status === 'SUBMITTED').length,
      0
    );
    const overdue = assignments.filter(
      (a) => (a.status || 'PUBLISHED') === 'PUBLISHED' && a.dueDate < todayIso
    ).length;
    return { total, published, drafts, archived, submissions, pendingReviews, overdue };
  }, [assignments, todayIso]);

  const filteredAssignments = useMemo(() => {
    if (tab === 'PUBLISHED') return assignments.filter((a) => (a.status || 'PUBLISHED') === 'PUBLISHED');
    if (tab === 'DRAFTS') return assignments.filter((a) => a.status === 'DRAFT');
    if (tab === 'ARCHIVED') return assignments.filter((a) => a.status === 'ARCHIVED');
    return assignments;
  }, [assignments, tab]);

  const allSubmissions = useMemo(() => {
    const rows = [];
    assignments.forEach((a) => {
      (a.submissions || []).forEach((s) => {
        rows.push({ assignment: a, sub: s });
      });
    });
    return rows.sort((x, y) => new Date(y.sub.submittedAt) - new Date(x.sub.submittedAt));
  }, [assignments]);

  const openNewModal = () => {
    setEditingId(null);
    setForm({
      title: '',
      subject: subjectOptions[0]?.value || 'Physics (MPC)',
      description: '',
      instructions: '',
      assignmentType: 'HOMEWORK',
      grade: gradeOptions[0]?.value || '12',
      section: 'ALL',
      maxMarks: '50',
      assignedDate: todayIso,
      dueDate: todayIso,
      relatedMaterialIds: [],
    });
    setFormError('');
    setEditorOpen(true);
  };

  const openEditModal = (a) => {
    setEditingId(a._id);
    setForm({
      title: a.title || '',
      subject: a.subject || subjectOptions[0]?.value || 'Physics (MPC)',
      description: a.description || '',
      instructions: a.instructions || '',
      assignmentType: a.assignmentType || 'HOMEWORK',
      grade: String(a.grade || 12),
      section: a.section || 'ALL',
      maxMarks: String(a.maxMarks || 50),
      assignedDate: a.assignedDate || todayIso,
      dueDate: a.dueDate || todayIso,
      relatedMaterialIds: (a.relatedMaterialIds || []).map((m) => m._id || m),
    });
    setFormError('');
    setEditorOpen(true);
  };

  const toggleMaterial = (id) => {
    setForm((prev) => {
      const exists = prev.relatedMaterialIds.includes(id);
      return {
        ...prev,
        relatedMaterialIds: exists
          ? prev.relatedMaterialIds.filter((x) => x !== id)
          : [...prev.relatedMaterialIds, id],
      };
    });
  };

  const handleSaveAssignment = async (targetStatus) => {
    if (savingForm) return;
    setFormError('');
    if (!form.title.trim()) {
      setFormError('Assignment title is required.');
      return;
    }
    if (!form.dueDate) {
      setFormError('Due date is required.');
      return;
    }
    setSavingForm(true);
    try {
      const payload = {
        ...form,
        grade: Number(form.grade),
        maxMarks: Number(form.maxMarks || 50),
        status: targetStatus,
      };
      if (editingId) {
        await api.patch(`/academics/assignments/${editingId}`, payload);
        if (targetStatus === 'PUBLISHED') {
          await api.post(`/academics/assignments/${editingId}/publish`);
        }
        setToast(
          targetStatus === 'DRAFT'
            ? 'Draft updated successfully.'
            : 'Assignment updated and published.'
        );
      } else {
        await api.post('/academics/assignments', payload);
        setToast(
          targetStatus === 'DRAFT'
            ? 'Assignment saved privately as a draft.'
            : 'Assignment published to assigned students.'
        );
      }
      setEditorOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Unable to save assignment');
    } finally {
      setSavingForm(false);
    }
  };

  const handleConfirmPublish = async () => {
    if (!previewItem || publishing) return;
    setPublishing(true);
    try {
      await api.post(`/academics/assignments/${previewItem._id}/publish`);
      setPreviewItem(null);
      setToast(`Published "${previewItem.title}" to Grade ${previewItem.grade}${previewItem.section}.`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish assignment');
      setPreviewItem(null);
    } finally {
      setPublishing(false);
    }
  };

  const handleArchive = async (a) => {
    try {
      await api.post(`/academics/assignments/${a._id}/archive`);
      setToast(`Archived "${a.title}".`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to archive assignment');
    }
  };

  const openGradeModal = (assignment, sub) => {
    setGradeTarget({ assignment, sub });
    setGradeForm({
      marks: sub.marks != null ? String(sub.marks) : '',
      feedback: sub.feedback || '',
      status: sub.status === 'RESUBMIT' ? 'RESUBMIT' : 'GRADED',
    });
    setGradeError('');
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    if (!gradeTarget || grading) return;
    setGradeError('');
    const numMarks = Number(gradeForm.marks || 0);
    if (numMarks < 0 || numMarks > gradeTarget.assignment.maxMarks) {
      setGradeError(`Marks must be between 0 and ${gradeTarget.assignment.maxMarks}.`);
      return;
    }
    setGrading(true);
    try {
      await api.post(`/academics/assignments/${gradeTarget.assignment._id}/grade`, {
        studentId: gradeTarget.sub.studentId?._id || gradeTarget.sub.studentId,
        marks: numMarks,
        feedback: gradeForm.feedback.trim(),
        status: gradeForm.status,
      });
      setGradeTarget(null);
      setToast('Submission review saved and audited.');
      await loadData();
    } catch (err) {
      setGradeError(err.response?.data?.message || 'Unable to save grade');
    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            CURRICULUM &amp; SUBMISSIONS
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Assignments &amp; Drafts</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Create private drafts, link study materials, publish to assigned classes, and grade student submissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/portal/teacher/materials"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-dark/15 bg-surface-card text-xs font-semibold text-brand-dark hover:bg-brand-cream"
          >
            <FolderOpen className="w-3.5 h-3.5 text-brand-accent" /> Study Materials
          </Link>
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Create Assignment
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 flex items-center justify-between text-xs font-medium">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </span>
          <button type="button" onClick={() => setToast('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total', value: stats.total },
          { label: 'Published', value: stats.published },
          { label: 'Private Drafts', value: stats.drafts },
          { label: 'Submissions', value: stats.submissions },
          { label: 'Pending Review', value: stats.pendingReviews },
          { label: 'Overdue', value: stats.overdue },
        ].map((card) => (
          <div key={card.label} className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-dark/55">
              {card.label}
            </p>
            <p className="text-xl font-bold text-brand-dark mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.key
                ? 'bg-surface-obsidian text-white'
                : 'bg-surface-card border border-brand-dark/10 text-brand-dark/75 hover:bg-surface-tint'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="h-48 bg-surface-card border border-brand-dark/10 rounded-2xl animate-pulse" />
      ) : tab === 'SUBMISSIONS' ? (
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <h2 className="text-base font-bold text-brand-dark mb-4">Student Submissions</h2>
          {allSubmissions.length === 0 ? (
            <p className="py-8 text-center text-sm text-brand-dark/60">
              No student submissions received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {allSubmissions.map(({ assignment, sub }, idx) => (
                <div
                  key={`${assignment._id}-${idx}`}
                  className="p-4 rounded-2xl bg-brand-cream/50 border border-brand-dark/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-brand-dark">
                        {sub.studentId?.fullName || 'Student'} ({sub.studentId?.studentCode || '—'})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          sub.status === 'GRADED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : sub.status === 'RESUBMIT'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-brand-accent mt-1">
                      {assignment.title} · {assignment.subject}
                    </p>
                    <p className="text-xs text-brand-dark/70 mt-1">{sub.content}</p>
                    {sub.marks != null && (
                      <p className="text-xs font-bold text-brand-dark mt-1">
                        Marks: {sub.marks} / {assignment.maxMarks}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openGradeModal(assignment, sub)}
                    className="px-4 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 shrink-0 self-start md:self-center"
                  >
                    {sub.status === 'GRADED' ? 'Update Grade' : 'Review & Grade'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-10 text-center text-sm text-brand-dark/60">
          No assignments in this tab.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredAssignments.map((a) => {
            const st = a.status || 'PUBLISHED';
            return (
              <div
                key={a._id}
                className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
                      {a.subject} · Grade {a.grade}
                      {a.section} · {a.assignmentType || 'HOMEWORK'}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        st === 'DRAFT'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : st === 'ARCHIVED'
                          ? 'bg-gray-100 text-gray-600 border-gray-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {st}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-brand-dark mt-1.5">{a.title}</h3>
                  {a.description && (
                    <p className="text-xs text-brand-dark/65 mt-1 line-clamp-2">{a.description}</p>
                  )}
                  <p className="text-[11px] text-brand-dark/55 mt-2">
                    Max {a.maxMarks} pts · Due {a.dueDate} · {a.submissions?.length || 0} submissions
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-brand-dark/10">
                  <button
                    type="button"
                    onClick={() => openEditModal(a)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-cream hover:bg-surface-tint text-xs font-semibold text-brand-dark"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  {st === 'DRAFT' && (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(a)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview &amp; Publish
                    </button>
                  )}
                  {st === 'PUBLISHED' && (
                    <button
                      type="button"
                      onClick={() => handleArchive(a)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream"
                    >
                      <Archive className="w-3.5 h-3.5" /> Archive
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Assignment Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
                  {editingId ? 'EDIT ASSIGNMENT' : 'NEW ASSIGNMENT OR DRAFT'}
                </p>
                <h2 className="text-lg font-bold text-brand-dark mt-0.5">
                  {editingId ? form.title : 'Create Learning Activity'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-lg hover:bg-brand-cream text-brand-dark"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-dark mb-1">Title*</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g., Optics Prism Lab Observation Report"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">Subject</label>
                <MinimalSelect
                  value={form.subject}
                  onChange={(val) => setForm((f) => ({ ...f, subject: val }))}
                  options={subjectOptions}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">Type</label>
                <MinimalSelect
                  value={form.assignmentType}
                  onChange={(val) => setForm((f) => ({ ...f, assignmentType: val }))}
                  options={TYPE_OPTIONS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">Grade</label>
                <MinimalSelect
                  value={form.grade}
                  onChange={(val) => setForm((f) => ({ ...f, grade: val }))}
                  options={gradeOptions}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">Section</label>
                <MinimalSelect
                  value={form.section}
                  onChange={(val) => setForm((f) => ({ ...f, section: val }))}
                  options={SECTION_OPTIONS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">
                  Maximum Marks
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.maxMarks}
                  onChange={(e) => setForm((f) => ({ ...f, maxMarks: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">Due Date*</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-dark mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-dark mb-1">
                  Submission Instructions
                </label>
                <textarea
                  rows={2}
                  value={form.instructions}
                  onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
                  placeholder="Specify required format or rubric notes..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                />
              </div>

              {materials.length > 0 && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-brand-dark mb-1.5">
                    Link Study Materials
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {materials.slice(0, 6).map((m) => {
                      const checked = form.relatedMaterialIds.includes(m._id);
                      return (
                        <button
                          key={m._id}
                          type="button"
                          onClick={() => toggleMaterial(m._id)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                            checked
                              ? 'bg-surface-obsidian text-white border-surface-obsidian'
                              : 'bg-brand-cream/50 text-brand-dark border-brand-dark/15'
                          }`}
                        >
                          <BookOpen className="w-3 h-3 inline mr-1" />
                          {m.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {formError && <p className="text-xs text-red-600 font-medium">{formError}</p>}

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-brand-dark/10">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingForm}
                onClick={() => handleSaveAssignment('DRAFT')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent-soft text-brand-dark text-xs font-semibold hover:opacity-90 disabled:opacity-50"
              >
                <FileText className="w-3.5 h-3.5" /> Save Draft
              </button>
              <button
                type="button"
                disabled={savingForm}
                onClick={() => handleSaveAssignment('PUBLISHED')}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" /> Publish Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview & Publish Confirmation Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
              REVIEW BEFORE PUBLISHING
            </p>
            <h3 className="text-lg font-bold text-brand-dark">{previewItem.title}</h3>
            <div className="bg-brand-cream/60 rounded-2xl p-4 text-xs space-y-1.5">
              <p>
                <strong>Subject:</strong> {previewItem.subject} ({previewItem.assignmentType})
              </p>
              <p>
                <strong>Target Class:</strong> Grade {previewItem.grade}
                {previewItem.section}
              </p>
              <p>
                <strong>Maximum Marks:</strong> {previewItem.maxMarks}
              </p>
              <p>
                <strong>Due Date:</strong> {previewItem.dueDate}
              </p>
              {previewItem.description && (
                <p className="pt-1 text-brand-dark/75">{previewItem.description}</p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark"
              >
                Keep as Draft
              </button>
              <button
                type="button"
                disabled={publishing}
                onClick={handleConfirmPublish}
                className="px-5 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
              >
                {publishing ? 'Publishing...' : 'Confirm & Publish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submission Grading Modal */}
      {gradeTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleGradeSubmit}
            className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
                SUBMISSION REVIEW
              </p>
              <h3 className="text-lg font-bold text-brand-dark mt-0.5">
                {gradeTarget.sub.studentId?.fullName || 'Student'}
              </h3>
              <p className="text-xs text-brand-dark/60">{gradeTarget.assignment.title}</p>
            </div>

            <div className="bg-brand-cream/60 rounded-xl p-3 text-xs text-brand-dark">
              <p className="font-semibold mb-1">Submitted Work:</p>
              <p>{gradeTarget.sub.content}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">
                  Marks (Max {gradeTarget.assignment.maxMarks})
                </label>
                <input
                  type="number"
                  min="0"
                  max={gradeTarget.assignment.maxMarks}
                  value={gradeForm.marks}
                  onChange={(e) => setGradeForm((g) => ({ ...g, marks: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">Decision</label>
                <MinimalSelect
                  value={gradeForm.status}
                  onChange={(val) => setGradeForm((g) => ({ ...g, status: val }))}
                  options={[
                    { value: 'GRADED', label: 'Award Marks' },
                    { value: 'RESUBMIT', label: 'Return for Resubmission' },
                  ]}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-dark mb-1">
                Teacher Feedback
              </label>
              <textarea
                rows={3}
                value={gradeForm.feedback}
                onChange={(e) => setGradeForm((g) => ({ ...g, feedback: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark"
              />
            </div>

            {gradeError && <p className="text-xs text-red-600 font-medium">{gradeError}</p>}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setGradeTarget(null)}
                className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={grading}
                className="px-5 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
              >
                {grading ? 'Saving...' : 'Save Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
