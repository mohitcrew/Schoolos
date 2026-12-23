import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';
import api from '../../lib/api';
import MinimalSelect from '../../components/MinimalSelect';

const DESIGNATIONS = [
  { value: 'Principal / Director', label: 'Principal / Director' },
  { value: 'School Owner / Trustee', label: 'School Owner / Trustee' },
  { value: 'Academic Coordinator', label: 'Academic Coordinator' },
  { value: 'IT / Operations Lead', label: 'IT / Operations Lead' },
];

const INSTITUTION_TYPES = [
  { value: 'K-12 School', label: 'K-12 School (Classes 1–12)' },
  { value: 'Primary & Middle School', label: 'Primary & Middle (1–8)' },
  { value: 'Intermediate / Junior College', label: 'Intermediate (11–12)' },
  { value: 'Multi-Campus Group', label: 'Multi-Campus School Group' },
];

const CONTACT_METHODS = [
  { value: 'Video Call (Google Meet / Zoom)', label: 'Video Call' },
  { value: 'Phone Call', label: 'Phone Call' },
  { value: 'On-Campus Walkthrough', label: 'On-Campus Walkthrough' },
];

const MODULES = [
  'Student 360',
  'Attendance & Safeguarding',
  'Fee Ledger & UPI',
  'Assignments & Grading',
  'Admissions CRM',
  'Public Website CMS',
];

export default function BookDemoPage() {
  const [form, setForm] = useState({
    institutionName: '',
    contactPerson: '',
    officialEmail: '',
    phone: '',
    designation: 'Principal / Director',
    institutionType: 'K-12 School',
    studentCount: '',
    interestedModules: ['Student 360', 'Attendance & Safeguarding'],
    preferredContactMethod: 'Video Call (Google Meet / Zoom)',
    notes: '',
    consent: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState('');
  const [error, setError] = useState('');

  const toggleModule = (mod) => {
    setForm((prev) => ({
      ...prev,
      interestedModules: prev.interestedModules.includes(mod)
        ? prev.interestedModules.filter((m) => m !== mod)
        : [...prev.interestedModules, mod],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.consent) {
      setError('Please accept the consent checkbox to proceed.');
      return;
    }
    setSubmitting(true);
    setError('');
    setRefId('');
    try {
      const { data } = await api.post('/public/demo-inquiries', form);
      setRefId(data.referenceId);
      setForm({
        institutionName: '',
        contactPerson: '',
        officialEmail: '',
        phone: '',
        designation: 'Principal / Director',
        institutionType: 'K-12 School',
        studentCount: '',
        interestedModules: ['Student 360'],
        preferredContactMethod: 'Video Call (Google Meet / Zoom)',
        notes: '',
        consent: true,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit demo request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      <div className="lg:col-span-5 space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
          <Sparkles className="h-3.5 w-3.5 text-blue-sky" />
          PRODUCT DEMONSTRATION
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
          Book a live SchoolOS walkthrough.
        </h1>
        <p className="text-sm leading-relaxed text-brand-dark/70">
          See how SchoolOS unifies Student 360, attendance safeguarding, fee reconciliation, and all 5
          role portals for your campus.
        </p>

        <div className="rounded-[1.5rem] bg-surface-tint p-6 space-y-3">
          <div className="text-xs font-bold text-brand-dark">What happens next</div>
          <ul className="space-y-2 text-xs text-brand-dark/75">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
              <span>We review your campus size and Class 1–12 requirements.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
              <span>A 25-minute tailored demo covering Admin, Teacher, Parent &amp; Student portals.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
              <span>Custom onboarding timeline &amp; subscription proposal.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8">
        <h2 className="text-xl font-bold text-brand-dark mb-4">Request a Campus Demo</h2>

        {refId && (
          <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
            <div className="font-bold">Demo Request Confirmed!</div>
            <div className="mt-1 font-mono">Reference ID: {refId}</div>
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                School / Institution Name *
              </label>
              <input
                type="text"
                required
                value={form.institutionName}
                onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Contact Person *
              </label>
              <input
                type="text"
                required
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Official Email *
              </label>
              <input
                type="email"
                required
                value={form.officialEmail}
                onChange={(e) => setForm({ ...form, officialEmail: e.target.value })}
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Designation
              </label>
              <MinimalSelect
                label="Designation"
                value={form.designation}
                onChange={(v) => setForm({ ...form, designation: v })}
                options={DESIGNATIONS}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Institution Type
              </label>
              <MinimalSelect
                label="Institution Type"
                value={form.institutionType}
                onChange={(v) => setForm({ ...form, institutionType: v })}
                options={INSTITUTION_TYPES}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Preferred Contact Method
              </label>
              <MinimalSelect
                label="Contact Method"
                value={form.preferredContactMethod}
                onChange={(v) => setForm({ ...form, preferredContactMethod: v })}
                options={CONTACT_METHODS}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Student Strength (Optional)
              </label>
              <input
                type="text"
                value={form.studentCount}
                onChange={(e) => setForm({ ...form, studentCount: e.target.value })}
                placeholder="e.g. 850 students"
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-2">
              Interested Modules
            </label>
            <div className="flex flex-wrap gap-2">
              {MODULES.map((mod) => {
                const active = form.interestedModules.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => toggleModule(mod)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-brand-accent text-white'
                        : 'border border-brand-dark/12 bg-surface-tint text-brand-dark/75'
                    }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
              Additional Requirements
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-brand-dark/70 cursor-pointer">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(e) => setForm({ ...form, consent: e.target.checked })}
              className="mt-0.5 rounded border-brand-dark/20"
            />
            <span>I consent to SchoolOS contacting me regarding this demonstration request.</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-brand-accent px-6 py-3 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
          >
            {submitting ? 'Submitting Request...' : 'Schedule Demo'}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
