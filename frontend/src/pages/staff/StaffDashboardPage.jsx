import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Users,
  IndianRupee,
  Scale,
  ArrowUpRight,
  UserPlus,
  Receipt,
  CheckCircle2,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function StaffDashboardPage() {
  const { user } = useAuth();
  const prefersReduced = useReducedMotion();
  const [leads, setLeads] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Operations Command Desk | SchoolOS';
    Promise.all([api.get('/leads'), api.get('/fees')])
      .then(([leadRes, feeRes]) => {
        setLeads(leadRes.data?.leads || []);
        setInvoices(feeRes.data?.invoices || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const admissionsStats = useMemo(() => {
    return {
      total: leads.length,
      newLeads: leads.filter((l) => l.status === 'NEW').length,
      counseling: leads.filter((l) => l.status === 'COUNSELING').length,
      enrolled: leads.filter((l) => l.status === 'ENROLLED').length,
    };
  }, [leads]);

  const feeStats = useMemo(() => {
    const collected = invoices.reduce((s, inv) => s + inv.paidAmount, 0);
    const txCount = invoices.reduce((s, inv) => s + (inv.paymentHistory?.length || 0), 0);
    const pendingCount = invoices.filter((inv) => inv.status !== 'PAID').length;
    return { collected, txCount, pendingCount };
  }, [invoices]);

  const reconStats = useMemo(() => {
    const matched = invoices.filter((inv) => inv.reconciliationStatus === 'MATCHED').length;
    const pending = invoices.filter(
      (inv) => !inv.reconciliationStatus || inv.reconciliationStatus === 'PENDING_REVIEW'
    ).length;
    const unmatched = invoices.filter(
      (inv) => inv.reconciliationStatus === 'UNMATCHED' || inv.reconciliationStatus === 'EXCEPTION'
    ).length;
    return { total: invoices.length, matched, pending, unmatched };
  }, [invoices]);

  const recentTx = useMemo(() => {
    const list = [];
    for (const inv of invoices) {
      for (const tx of inv.paymentHistory || []) {
        list.push({
          ...tx,
          invoiceCode: inv.invoiceCode,
          studentName: inv.studentId?.fullName || 'Student',
          studentCode: inv.studentId?.studentCode || '',
          title: inv.title,
        });
      }
    }
    return list.sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt)).slice(0, 4);
  }, [invoices]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 rounded-3xl bg-surface-tint" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-[1.5rem] bg-surface-card border border-brand-dark/10" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="space-y-8"
    >
      {/* Dashboard Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            CAMPUS OPERATIONS · {todayFormatted}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Operations Command Desk
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/65 max-w-2xl">
            Manage admissions enquiries, support fee-counter operations, and monitor payment
            reconciliation from one centralized workspace.
          </p>
        </div>

        <div className="rounded-2xl bg-surface-tint px-4 py-3 text-xs shrink-0">
          <div className="font-bold text-brand-dark">{user?.name}</div>
          <div className="font-mono text-[11px] text-brand-dark/65">
            Ops Staff · {user?.campus || 'Main Campus'}
          </div>
        </div>
      </section>

      {/* 3 Operational Overview Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Admissions Overview
            </span>
            <Users className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="text-3xl font-bold text-brand-dark">{admissionsStats.total} Leads</div>
          <div className="text-xs text-brand-dark/70">
            {admissionsStats.newLeads} New · {admissionsStats.counseling} Counseling ·{' '}
            {admissionsStats.enrolled} Enrolled
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Fee Counter Overview
            </span>
            <IndianRupee className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="text-3xl font-bold font-mono text-brand-dark">
            ₹{feeStats.collected.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-brand-dark/70">
            {feeStats.txCount} receipt(s) · {feeStats.pendingCount} open invoice(s)
          </div>
        </div>

        <div className="rounded-[1.5rem] bg-surface-obsidian p-6 text-white border border-white/15 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
              Reconciliation Overview
            </span>
            <Scale className="h-4 w-4 text-accent-dark-ui" />
          </div>
          <div className="text-3xl font-bold">{reconStats.total} Invoices</div>
          <div className="text-xs text-white/75">
            {reconStats.matched} Matched · {reconStats.pending} Pending · {reconStats.unmatched}{' '}
            Exception
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="flex flex-wrap gap-2.5">
        <Link
          to="/portal/staff/admissions"
          className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Admissions Leads Desk
        </Link>
        <Link
          to="/portal/staff/fee-counter"
          className="inline-flex items-center gap-2 rounded-full border border-brand-dark/15 bg-surface-card px-5 py-2.5 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent"
        >
          <Receipt className="h-3.5 w-3.5" />
          Open Fee Counter
        </Link>
        <Link
          to="/portal/staff/reconciliation"
          className="inline-flex items-center gap-2 rounded-full border border-brand-dark/15 bg-surface-card px-5 py-2.5 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Review Reconciliation
        </Link>
      </section>

      {/* Admissions Leads Overview + Recent Fee Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-dark">Admissions Leads Overview</h2>
            <Link
              to="/portal/staff/admissions"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:underline"
            >
              View All Leads <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {leads.length === 0 ? (
            <p className="text-xs text-brand-dark/60">No admissions leads recorded yet.</p>
          ) : (
            <div className="divide-y divide-brand-dark/8">
              {leads.slice(0, 4).map((l) => (
                <div key={l._id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-brand-dark truncate">{l.studentName}</div>
                    <div className="font-mono text-[11px] text-brand-dark/55">
                      Grade {l.targetGrade} · {l.guardianName} · {l.phone}
                    </div>
                  </div>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-mono font-bold text-brand-dark shrink-0">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-dark">Recent Fee Transactions</h2>
            <Link
              to="/portal/staff/fee-counter"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:underline"
            >
              View Fee Counter <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentTx.length === 0 ? (
            <p className="text-xs text-brand-dark/60">No fee transactions recorded yet.</p>
          ) : (
            <div className="divide-y divide-brand-dark/8">
              {recentTx.map((tx, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-brand-dark truncate">
                      {tx.studentName} ({tx.invoiceCode})
                    </div>
                    <div className="font-mono text-[11px] text-brand-dark/55">
                      {tx.referenceId} · {tx.method}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-700 shrink-0">
                    ₹{tx.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
