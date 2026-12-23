import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Building2, ShieldCheck, HelpCircle } from 'lucide-react';

const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter Campus',
    limit: 'Up to 300 Students',
    monthlyPrice: '₹4,999',
    annualPrice: '₹59,988',
    monthlyPeriod: '/ month',
    annualPeriod: '/ year',
    description: 'Essential digital operations for growing Primary & Middle schools.',
    features: [
      'Student 360 Directory',
      'Daily Roll Call & Attendance',
      'Parent & Student Portals',
    ],
    ctaLabel: 'Start Subscription Demo',
    ctaTo: '/book-demo',
    recommended: false,
  },
  {
    id: 'growth',
    name: 'Growth School',
    limit: 'Up to 1,200 Students',
    monthlyPrice: '₹11,999',
    annualPrice: '₹1,43,988',
    monthlyPeriod: '/ month',
    annualPeriod: '/ year',
    description: 'Complete Class 1–12 + Intermediate SaaS for full-scale schools.',
    features: [
      'Intermediate Streams (MPC/BiPC/CEC)',
      'Fee Ledger & UPI Reconciliation',
      'Assignments & Grading Desk',
      'Admissions Lead Pipeline',
    ],
    ctaLabel: 'Start Subscription Demo',
    ctaTo: '/book-demo',
    recommended: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise Multi-Campus',
    limit: 'Unlimited Students',
    monthlyPrice: 'Custom Pricing',
    annualPrice: 'Custom Pricing',
    monthlyPeriod: '/ per campus',
    annualPeriod: '/ per campus (annual)',
    description: 'Governance, AI HITL agents, and custom CMS for school groups.',
    features: [
      'Agentic Safeguarding & Briefing Desk',
      'Live Public Website CMS',
      'Immutable Audit Logs & RBAC',
      'Dedicated 10-Day Onboarding',
    ],
    ctaLabel: 'Contact Sales',
    ctaTo: '/contact',
    recommended: false,
  },
];

const PRICING_FAQS = [
  {
    q: 'How does per-campus billing work?',
    a: 'Each physical campus or branch is licensed under one subscription tier based on active student strength, with zero per-parent or per-teacher seat fees.',
  },
  {
    q: 'Are all 5 role portals included in every plan?',
    a: 'Yes. Admin, Teacher, Parent, Student, and Staff portals are included in the platform architecture, with module capabilities aligned to your selected plan.',
  },
  {
    q: 'What happens if our student count grows beyond the plan limit?',
    a: 'You can upgrade from Starter Campus to Growth School or Enterprise Multi-Campus at any time without migrating your data.',
  },
  {
    q: 'How long does onboarding take?',
    a: 'Standard campus setup takes a few days with guided CSV/data import, while Enterprise Multi-Campus includes dedicated 10-day onboarding.',
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState('monthly');

  useEffect(() => {
    document.title = 'Pricing | SchoolOS';
  }, []);

  return (
    <div className="space-y-14">
      {/* 1. Hero Section */}
      <section className="max-w-3xl mx-auto text-center space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
          TRANSPARENT SAAS SUBSCRIPTIONS
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
          Plans built for every school size.
        </h1>

        <p className="text-sm md:text-base leading-relaxed text-brand-dark/70 max-w-2xl mx-auto">
          Simple monthly or annual per-campus subscriptions with zero hidden hardware fees and all 5
          role portals included.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="pt-2 flex flex-col items-center gap-2">
          <div className="inline-flex rounded-full border border-brand-dark/10 bg-surface-card p-1">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                billing === 'monthly'
                  ? 'bg-brand-accent text-white'
                  : 'text-brand-dark/70 hover:text-brand-dark'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                billing === 'annual'
                  ? 'bg-brand-accent text-white'
                  : 'text-brand-dark/70 hover:text-brand-dark'
              }`}
            >
              Annual Billing
            </button>
          </div>
          {billing === 'annual' && (
            <span className="text-[11px] font-mono text-brand-dark/60">
              Annual billing cycle (12 months per campus · contact sales for custom multi-campus terms)
            </span>
          )}
        </div>
      </section>

      {/* 2. Three Pricing Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {PRICING_PLANS.map((plan) => {
          const price = billing === 'annual' ? plan.annualPrice : plan.monthlyPrice;
          const period = billing === 'annual' ? plan.annualPeriod : plan.monthlyPeriod;
          return (
            <div
              key={plan.id}
              className={`rounded-[1.75rem] bg-surface-card p-6 sm:p-8 flex flex-col justify-between transition-colors ${
                plan.recommended
                  ? 'border-2 border-brand-accent ring-4 ring-accent-soft'
                  : 'border border-brand-dark/10 hover:border-brand-accent/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-brand-accent font-semibold">
                    {plan.limit}
                  </span>
                  {plan.recommended && (
                    <span className="rounded-full bg-accent-soft px-3 py-0.5 text-[10px] font-mono font-bold text-brand-accent">
                      Recommended
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-xl font-bold text-brand-dark">{plan.name}</h2>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-bold tracking-tight text-brand-dark">
                    {price}
                  </span>
                  <span className="text-xs font-mono text-brand-dark/55">{period}</span>
                </div>

                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-brand-dark/70">
                  {plan.description}
                </p>

                <ul className="mt-6 pt-5 border-t border-brand-dark/8 space-y-3">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-brand-dark/85">
                      <Check className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={plan.ctaTo}
                className={`mt-8 w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition-colors ${
                  plan.recommended
                    ? 'bg-brand-accent text-white hover:bg-blue-rich'
                    : 'border border-brand-dark/15 bg-surface-tint text-brand-dark hover:border-brand-accent hover:text-brand-accent'
                }`}
              >
                {plan.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </section>

      {/* 3. Per-Campus Explanation */}
      <section className="rounded-[1.5rem] bg-surface-tint p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-card text-brand-accent">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-dark">Simple Per-Campus Licensing</h3>
            <p className="mt-1 text-xs sm:text-sm text-brand-dark/70 leading-relaxed">
              Every subscription covers one campus with predictable capacity tiers, zero hardware
              lock-in, and unified access for Admin, Teacher, Parent, Student, and Staff portals.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-card text-brand-accent">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-dark">Security &amp; RBAC Built In</h3>
            <p className="mt-1 text-xs sm:text-sm text-brand-dark/70 leading-relaxed">
              JWT authentication, role-scoped dashboards, and verified parent-child privacy are
              standard across every plan.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Short Pricing FAQ */}
      <section className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-brand-accent" />
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-brand-dark">
            Pricing &amp; Subscription FAQs
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRICING_FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 space-y-2"
            >
              <h3 className="text-sm font-bold text-brand-dark">{item.q}</h3>
              <p className="text-xs leading-relaxed text-brand-dark/70">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
