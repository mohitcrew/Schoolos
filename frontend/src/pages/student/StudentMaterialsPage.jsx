import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Search,
  Eye,
  Download,
  FileText,
  Presentation,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import api from '../../lib/api';

const CATEGORIES = ['All Materials', 'Notes', 'PDFs', 'Presentations', 'Reference Documents'];

function FormatIcon({ fileType }) {
  if (fileType === 'PPTX') return <Presentation className="h-4 w-4 text-amber-600" />;
  if (fileType === 'DOCX') return <FileSpreadsheet className="h-4 w-4 text-brand-accent" />;
  return <FileText className="h-4 w-4 text-red-600" />;
}

export async function downloadAuthorizedMaterial(material) {
  const response = await api.get(`/materials/${material._id}/download`, {
    responseType: 'blob',
  });
  const url = URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${material.fileName}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function StudentMaterialsPage() {
  const prefersReduced = useReducedMotion();
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || 'All Subjects';

  const [materials, setMaterials] = useState([]);
  const [subject, setSubject] = useState(initialSubject);
  const [category, setCategory] = useState('All Materials');
  const [search, setSearch] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Study Materials | SchoolOS';
    api
      .get('/materials')
      .then((res) => setMaterials(res.data?.materials || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load study materials.'))
      .finally(() => setLoading(false));
  }, []);

  const subjectTabs = useMemo(() => {
    const unique = [...new Set(materials.map((m) => m.subject))];
    return ['All Subjects', ...unique];
  }, [materials]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      const subOk = subject === 'All Subjects' || m.subject === subject;
      const catOk = category === 'All Materials' || m.category === category;
      const qOk =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.teacherName.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q);
      return subOk && catOk && qOk;
    });
  }, [materials, subject, category, search]);

  const handleDownload = async (m) => {
    setDownloadingId(m._id);
    setError('');
    try {
      await downloadAuthorizedMaterial(m);
    } catch {
      setError('Unable to download this material.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
          ACADEMIC RESOURCES
        </div>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
          Study Materials
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-brand-dark/65">
          Access your class notes, learning resources, presentations, and study documents shared by
          your teachers.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
            Total Available Materials
          </div>
          <div className="mt-2 text-3xl font-bold text-brand-dark">{materials.length}</div>
        </div>
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
            Subjects Covered
          </div>
          <div className="mt-2 text-3xl font-bold text-brand-dark">
            {Math.max(0, subjectTabs.length - 1)}
          </div>
        </div>
        <div className="rounded-[1.5rem] bg-surface-obsidian p-5 text-white border border-white/15">
          <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
            Recently Added
          </div>
          <div className="mt-2 text-lg font-bold truncate">
            {materials[0]?.title || 'No recent uploads'}
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="relative max-w-lg">
          <Search className="h-4 w-4 text-brand-dark/40 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by material title, subject, teacher, or description..."
            className="w-full rounded-2xl border border-brand-dark/10 bg-surface-card pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
          />
        </div>

        <div className="flex flex-nowrap overflow-x-auto pb-1 sm:flex-wrap gap-2">
          {subjectTabs.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubject(sub)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                subject === sub
                  ? 'bg-brand-accent text-white'
                  : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="flex flex-nowrap overflow-x-auto pb-1 sm:flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
                category === cat
                  ? 'bg-accent-soft text-brand-accent border border-brand-accent/30'
                  : 'bg-surface-tint text-brand-dark/65 hover:text-brand-dark'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Material Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 rounded-[1.5rem] bg-surface-card border border-brand-dark/10" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-10 text-center text-xs text-brand-dark/60">
          No study materials match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((m) => (
            <div
              key={m._id}
              className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark font-semibold">
                    {m.subject} · Grade {m.applicableGrades.join(', ')}
                    {m.academicStream && m.academicStream !== 'ALL' ? ` ${m.academicStream}` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-brand-dark/60">
                    <FormatIcon fileType={m.fileType} />
                    {m.fileType} · {m.fileSize}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-brand-accent shrink-0" />
                  {m.title}
                </h2>
                <p className="text-xs sm:text-sm text-brand-dark/70 leading-relaxed">
                  {m.description}
                </p>
              </div>

              <div className="pt-3 border-t border-brand-dark/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-[11px] font-mono text-brand-dark/55">
                  {m.teacherName} · {m.publishedAt}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(m)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/15 px-4 py-1.5 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    disabled={downloadingId === m._id}
                    onClick={() => handleDownload(m)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {downloadingId === m._id ? 'Downloading...' : 'Download'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/70 p-4 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[1.75rem] bg-surface-card p-6 sm:p-8 border border-brand-dark/10 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-brand-dark/10">
              <div>
                <div className="text-[10px] font-mono uppercase text-brand-accent">
                  {previewItem.subject} · {previewItem.fileType} · {previewItem.fileSize}
                </div>
                <h2 className="text-xl font-bold text-brand-dark mt-0.5">{previewItem.title}</h2>
                <div className="text-xs text-brand-dark/60">
                  Shared by {previewItem.teacherName} on {previewItem.publishedAt}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-surface-obsidian p-5 text-white">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/90">
                {previewItem.contentPreview || previewItem.description}
              </pre>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-full border border-brand-dark/12 px-5 py-2 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownload(previewItem)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download File
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
