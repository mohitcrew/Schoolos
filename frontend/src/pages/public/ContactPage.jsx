import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Mail, Phone, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../../lib/api';
import MinimalSelect from '../../components/MinimalSelect';

const INQUIRY_CATEGORIES = [
  { value: 'General Inquiry', label: 'General Inquiry' },
  { value: 'Campus Onboarding', label: 'Campus Onboarding' },
  { value: 'Product Demo', label: 'Product Demo' },
  { value: 'Pricing & Subscriptions', label: 'Pricing & Subscriptions' },
  { value: 'Student Portal', label: 'Student Portal' },
  { value: 'Parent Portal', label: 'Parent Portal' },
  { value: 'Teacher & Staff Portals', label: 'Teacher & Staff Portals' },
  { value: 'Technical Support', label: 'Technical Support' },
  { value: 'Partnership', label: 'Partnership' },
  { value: 'Other', label: 'Other' },
];

export default function ContactPage() {
  const prefersReduced = useReducedMotion();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: 'General Inquiry',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState('');
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    document.title = 'Contact SchoolOS | SchoolOS';
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.phone.trim() && !/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (!form.subject.trim()) errs.subject = 'Subject is required.';
    if (form.message.trim().length < 5) {
      errs.message = 'Please enter a message (at least 5 characters).';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');
    setRefId('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/public/contact-inquiries', form);
      setRefId(data.referenceId);
      setFieldErrors({});
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        category: 'General Inquiry',
        message: '',
      });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Could not submit contact request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="space-y-12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Hero & Contact Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
              GET IN TOUCH
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
              Contact SchoolOS.
            </h1>
            <p className="text-sm md:text-base leading-relaxed text-brand-dark/70">
              Have questions about campus onboarding, parent/student portal access, or
              subscriptions? Send us a message and our team will respond.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href="mailto:admissions@schoolos.edu"
              className="flex items-start gap-3.5 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-4 transition-colors hover:border-brand-accent"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                  Email
                </div>
                <div className="text-sm font-bold text-brand-dark font-mono break-all">
                  admissions@schoolos.edu
                </div>
              </div>
            </a>

            <a
              href="tel:+919502886626"
              className="flex items-start gap-3.5 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-4 transition-colors hover:border-brand-accent"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                  Phone
                </div>
                <div className="text-sm font-bold text-brand-dark font-mono">
                  +91-9502886626
                </div>
              </div>
            </a>

            <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                  Support Hours
                </div>
                <div className="text-sm font-bold text-brand-dark">
                  Mon – Sat · 09:00 AM to 04:30 PM IST
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Send a Message Form */}
        <div className="lg:col-span-7 rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-brand-dark mb-1">Send a Message</h2>
          <p className="text-xs text-brand-dark/60 mb-5">
            All inquiries are persisted securely in MongoDB.
          </p>

          {refId && (
            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Message received!</div>
                <div className="mt-0.5 font-mono">Reference ID: {refId}</div>
              </div>
            </div>
          )}

          {serverError && (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-[11px] text-red-600">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-[11px] text-red-600">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91-9876543210"
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-[11px] text-red-600">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Inquiry Category
                </label>
                <MinimalSelect
                  label="Inquiry Category"
                  value={form.category}
                  onChange={(v) => setForm({ ...form, category: v })}
                  options={INQUIRY_CATEGORIES}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Subject *
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
              {fieldErrors.subject && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.subject}</p>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
              {fieldErrors.message && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-brand-accent px-6 py-3 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
            >
              {submitting ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>

      {/* Additional Contact CTA */}
      <section className="rounded-[1.5rem] bg-surface-tint p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-brand-dark">Still need assistance?</h3>
          <p className="text-xs sm:text-sm text-brand-dark/70">
            For portal login problems and account-related questions, visit our Help &amp; Support
            Center.
          </p>
        </div>
        <Link
          to="/help"
          className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0 self-start sm:self-auto"
        >
          Visit Help &amp; Support
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </motion.div>
  );
}
