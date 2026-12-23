import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Archive, CheckCircle2, X } from 'lucide-react';
import api from '../lib/api';
import MinimalSelect from '../components/MinimalSelect';

const GRADE_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `Grade ${i + 1}`,
}));

const STREAM_OPTIONS = [
  { value: 'ALL', label: 'All Streams' },
  { value: 'MPC', label: 'MPC' },
  { value: 'BiPC', label: 'BiPC' },
  { value: 'CEC', label: 'CEC' },
  { value: 'MEC', label: 'MEC' },
  { value: 'HUMANITIES', label: 'Humanities' },
];

const CATEGORY_OPTIONS = [
  { value: 'Notes', label: 'Notes' },
  { value: 'PDFs', label: 'PDFs' },
  { value: 'Presentations', label: 'Presentations' },
  { value: 'Reference Documents', label: 'Reference Documents' },
];

const FORMAT_OPTIONS = [
  { value: 'PDF', label: 'PDF' },
  { value: 'DOCX', label: 'DOCX' },
  { value: 'PPTX', label: 'PPTX' },
];

export default function MaterialsManagePage() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subject: 'Mathematics',
    description: '',
    grade: 12,
    academicStream: 'MPC',
    category: 'Notes',
    fileType: 'PDF',
    contentPreview: '',
  });

  const loadMaterials = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/materials');
      setMaterials(data.materials || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const handlePublish = async (e) => {
    e.preventDefault();
    await api.post('/materials', form);
    setShowCreate(false);
    setForm({
      title: '',
      subject: 'Mathematics',
      description: '',
      grade: 12,
      academicStream: 'MPC',
      category: 'Notes',
      fileType: 'PDF',
      contentPreview: '',
    });
    await loadMaterials();
  };

  const toggleArchive = async (m) => {
    const nextStatus = m.publicationStatus === 'PUBLISHED' ? 'ARCHIVED' : 'PUBLISHED';
    await api.patch(`/materials/${m._id}`, { publicationStatus: nextStatus });
    await loadMaterials();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Teacher &amp; Admin Content Desk
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Study Materials
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0"
        >
          <Plus className="h-4 w-4" />
          Publish Material
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading materials...
          </div>
        ) : (
          materials.map((m) => (
            <div
              key={m._id}
              className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-mono text-brand-dark font-semibold">
                    {m.subject} · Grade {m.applicableGrades.join(', ')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                      m.publicationStatus === 'PUBLISHED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-surface-tint text-brand-dark/60'
                    }`}
                  >
                    {m.publicationStatus}
                  </span>
                  <span className="text-[11px] font-mono text-brand-dark/50">
                    {m.downloadCount || 0} download(s)
                  </span>
                </div>
                <h2 className="mt-1.5 text-base font-bold text-brand-dark">{m.title}</h2>
                <p className="text-xs text-brand-dark/65">{m.description}</p>
              </div>

              <button
                type="button"
                onClick={() => toggleArchive(m)}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/15 px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-accent shrink-0 self-start sm:self-auto"
              >
                {m.publicationStatus === 'PUBLISHED' ? (
                  <>
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Publish
                  </>
                )}
              </button>
            </div>
          ))
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-[1.75rem] bg-surface-card p-6 border border-brand-dark/10">
            <div className="flex items-center justify-between pb-3 border-b border-brand-dark/10">
              <h2 className="text-lg font-bold text-brand-dark">Publish Study Material</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handlePublish} className="mt-4 space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Material Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                </div>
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
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                    Stream
                  </label>
                  <MinimalSelect
                    label="Stream"
                    value={form.academicStream}
                    onChange={(v) => setForm({ ...form, academicStream: v })}
                    options={STREAM_OPTIONS}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                    Category
                  </label>
                  <MinimalSelect
                    label="Category"
                    value={form.category}
                    onChange={(v) => setForm({ ...form, category: v })}
                    options={CATEGORY_OPTIONS}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                    Format
                  </label>
                  <MinimalSelect
                    label="Format"
                    value={form.fileType}
                    onChange={(v) => setForm({ ...form, fileType: v })}
                    options={FORMAT_OPTIONS}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Document Notes / Preview Content
                </label>
                <textarea
                  rows={3}
                  value={form.contentPreview}
                  onChange={(e) => setForm({ ...form, contentPreview: e.target.value })}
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
