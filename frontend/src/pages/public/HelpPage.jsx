import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  GraduationCap,
  Users,
  BookOpen,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  LifeBuoy,
} from 'lucide-react';
import api from '../../lib/api';
import MinimalSelect from '../../components/MinimalSelect';

const PORTAL_CARDS = [
  {
    value: 'Student Portal',
    icon: GraduationCap,
    description: 'Login assistance, account access, academic dashboard, and student portal issues.',
  },
  {
    value: 'Parent Portal',
    icon: Users,
    description: 'Parent account access, linked student information, and portal navigation.',
  },
  {
    value: 'Teacher Portal',
    icon: BookOpen,
    description: 'Login assistance, classroom dashboard, attendance, and academic workflow support.',
  },
  {
    value: 'Staff Portal',
    icon: Briefcase,
    description: 'Account access, administrative dashboard, and staff portal assistance.',
  },
];

const SUPPORT_TOPICS = [
  { value: 'Student Portal', label: 'Student Portal' },
  { value: 'Parent Portal', label: 'Parent Portal' },
  { value: 'Teacher Portal', label: 'Teacher Portal' },
  { value: 'Staff Portal', label: 'Staff Portal' },
  { value: 'General Platform Issues', label: 'General Platform Issues' },
  { value: 'Technical Issue', label: 'Technical Issue' },
  { value: 'Account & Login', label: 'Account & Login' },
  { value: 'Other', label: 'Other' },
];

export default function HelpPage() {
  const prefersReduced = useReducedMotion();
  const formRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    portalCategory: 'General Platform Issues',
    subject: '',
    description: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [ticketId, setTicketId] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Help & Support Center | SchoolOS';
  }, []);

  const handleSelectPortalCard = (portalName) => {
    setForm((prev) => ({ ...prev, portalCategory: portalName }));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Your name is required.';
    if (!form.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) errs.subject = 'Subject is required.';
    if (form.description.trim().length < 5) {
      errs.description = 'Please enter a description (at least 5 characters).';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');
    setTicketId('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/public/support/tickets', form);
      setTicketId(data.ticketId);
      setFieldErrors({});
      setForm({
        name: '',
        email: '',
        portalCategory: 'General Platform Issues',
        subject: '',
        description: '',
      });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to submit support ticket. Please try again.'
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
      {/* 1. Hero Section */}
      <section className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
          <LifeBuoy className="h-3.5 w-3.5 text-brand-accent" />
          HELP &amp; SUPPORT CENTER
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
          Portal &amp; Account Support.
        </h1>
        <p className="text-sm md:text-base leading-relaxed text-brand-dark/70">
          Need help signing into the Student, Parent, Teacher, or Staff portal? Submit a support
          ticket and our campus support desk will assist you.
        </p>
      </section>

      {/* 2. Four Portal Support Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PORTAL_CARDS.map((card) => {
          const selected = form.portalCategory === card.value;
          return (
            <button
              key={card.value}
              type="button"
              onClick={() => handleSelectPortalCard(card.value)}
              className={`text-left rounded-[1.5rem] p-5 flex flex-col justify-between gap-4 border transition-colors ${
                selected
                  ? 'border-2 border-brand-accent bg-surface-card'
                  : 'border-brand-dark/10 bg-surface-card hover:border-brand-accent/40'
              }`}
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                  <card.icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-bold text-brand-dark">{card.value}</h2>
                <p className="text-xs leading-relaxed text-brand-dark/70">{card.description}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent">
                Select Portal <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          );
        })}
      </section>

      {/* 3. Support Ticket Form + Info */}
      <section ref={formRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-brand-dark mb-1">Submit a Support Ticket</h2>
          <p className="text-xs text-brand-dark/60 mb-5">
            Tickets are stored in our MongoDB support desk for review.
          </p>

          {ticketId && (
            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Support request submitted!</div>
                <div className="mt-0.5 font-mono">Ticket ID: {ticketId}</div>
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
                  Your Name *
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

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Portal / Topic
              </label>
              <MinimalSelect
                label="Portal / Topic"
                value={form.portalCategory}
                onChange={(v) => setForm({ ...form, portalCategory: v })}
                options={SUPPORT_TOPICS}
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Subject *
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief summary of your issue"
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
              {fieldErrors.subject && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.subject}</p>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                Description *
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the issue, your portal role, and any error message you encountered..."
                className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.description}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-brand-accent px-6 py-3 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
            >
              {submitting ? 'Submitting Ticket...' : 'Submit Support Request'}
            </button>
          </form>
        </div>

        {/* 4. Additional Support Information */}
        <div className="lg:col-span-5 rounded-[1.5rem] bg-surface-tint p-6 sm:p-7 space-y-4">
          <h3 className="text-lg font-bold text-brand-dark">Need additional assistance?</h3>
          <p className="text-xs sm:text-sm leading-relaxed text-brand-dark/75">
            For account access problems or general platform questions, contact the appropriate
            campus administrator or support team.
          </p>
          <div className="pt-1">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich"
            >
              Contact Support
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
