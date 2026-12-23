import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Globe } from 'lucide-react';
import api from '../lib/api';

export default function CmsPage() {
  const [form, setForm] = useState({
    announcementText: '',
    heroHeadline: '',
    heroSubheadline: '',
    contactEmail: '',
    contactPhone: '',
    admissionsOpen: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api
      .get('/cms')
      .then((res) => {
        if (res.data.config) {
          setForm({
            announcementText: res.data.config.announcementText || '',
            heroHeadline: res.data.config.heroHeadline || '',
            heroSubheadline: res.data.config.heroSubheadline || '',
            contactEmail: res.data.config.contactEmail || '',
            contactPhone: res.data.config.contactPhone || '',
            admissionsOpen: Boolean(res.data.config.admissionsOpen),
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await api.put('/cms', form);
      setSavedMsg('Public Website CMS updated in MongoDB and logged in Audit Trail.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-xs font-mono text-brand-dark/50">
        Loading Public Website CMS...
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Admin Governance · Live Content
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Public Website CMS
          </h1>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-brand-dark/12 bg-surface-card px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-accent"
        >
          <Globe className="h-3.5 w-3.5 text-brand-accent" />
          Preview Public Site
        </a>
      </div>

      {savedMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8 space-y-5"
      >
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
            Top Announcement Strip
          </label>
          <input
            type="text"
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
          />
        </div>

        <div>
          <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
            Homepage Hero Headline
          </label>
          <input
            type="text"
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm font-semibold focus:outline-none focus:border-brand-accent"
          />
        </div>

        <div>
          <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
            Hero Subheadline
          </label>
          <textarea
            rows={3}
            value={form.heroSubheadline}
            onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
            className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
              Admissions Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
              Campus Phone
            </label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Publishing...' : 'Publish Live Changes'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
