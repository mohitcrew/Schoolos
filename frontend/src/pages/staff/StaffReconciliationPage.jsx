import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Scale, CheckCircle2, X } from 'lucide-react';
import api from '../../lib/api';
import MinimalSelect from '../../components/MinimalSelect';

const RECON_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'MATCHED', label: 'Matched' },
  { value: 'PENDING_REVIEW', label: 'Pending Review' },
  { value: 'UNMATCHED', label: 'Unmatched' },
  { value: 'EXCEPTION', label: 'Exception' },
];

const REVIEW_DECISIONS = [
  { value: 'MATCHED', label: 'Matched' },
  { value: 'PENDING_REVIEW', label: 'Pending Review' },
  { value: 'UNMATCHED', label: 'Unmatched' },
  { value: 'EXCEPTION', label: 'Exception' },
];

export default function StaffReconciliationPage() {
  const [invoices, setInvoices] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [reviewModal, setReviewModal] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('MATCHED');
  const [reviewNote, setReviewNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/fees');
      setInvoices(data.invoices || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Payment Reconciliation | SchoolOS';
    loadInvoices();
  }, [loadInvoices]);

  const summary = useMemo(() => {
    const total = invoices.length;
    const matched = invoices.filter((i) => i.reconciliationStatus === 'MATCHED').length;
    const pending = invoices.filter(
      (i) => !i.reconciliationStatus || i.reconciliationStatus === 'PENDING_REVIEW'
    ).length;
    const unmatched = invoices.filter((i) => i.reconciliationStatus === 'UNMATCHED').length;
    const exception = invoices.filter((i) => i.reconciliationStatus === 'EXCEPTION').length;
    return { total, matched, pending, unmatched, exception };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const st = inv.reconciliationStatus || 'PENDING_REVIEW';
      const stOk = statusFilter === 'ALL' || st === statusFilter;
      const qOk =
        !q ||
        inv.invoiceCode.toLowerCase().includes(q) ||
        (inv.studentId?.fullName || '').toLowerCase().includes(q) ||
        (inv.studentId?.studentCode || '').toLowerCase().includes(q);
      return stOk && qOk;
    });
  }, [invoices, statusFilter, search]);

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (saving || !reviewModal) return;
    setSaving(true);
    try {
      await api.post(`/fees/${reviewModal._id}/reconcile`, {
        reconciliationStatus: reviewStatus,
        reconciliationNote: reviewNote,
      });
      setReviewModal(null);
      setReviewNote('');
      await loadInvoices();
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
          CAMPUS OPERATIONS · AUDIT TRAIL
        </div>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
          Payment Reconciliation
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-brand-dark/65">
          Review payment records and identify discrepancies between expected fee amounts and
          recorded transactions.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase text-brand-dark/50">Total</div>
          <div className="mt-2 text-2xl font-bold text-brand-dark">{summary.total}</div>
        </div>
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase text-emerald-700">Matched</div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{summary.matched}</div>
        </div>
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase text-amber-700">Pending Review</div>
          <div className="mt-2 text-2xl font-bold text-amber-700">{summary.pending}</div>
        </div>
        <div className="rounded-[1.5rem] bg-surface-obsidian p-5 text-white border border-white/15">
          <div className="text-[10px] font-mono uppercase text-accent-dark-ui">
            Unmatched / Exceptions
          </div>
          <div className="mt-2 text-2xl font-bold">{summary.unmatched + summary.exception}</div>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="h-4 w-4 text-brand-dark/40 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Invoice Code, Student Name, or Student ID..."
            className="w-full rounded-2xl border border-brand-dark/10 bg-surface-card pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
          />
        </div>
        <div>
          <MinimalSelect
            label="Reconciliation Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={RECON_STATUS_OPTIONS}
          />
        </div>
      </div>

      {/* Reconciliation Table */}
      <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading reconciliation ledger...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-dark/60">
            No matching transactions.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-tint text-[10px] font-mono uppercase tracking-wider text-brand-dark/60">
                <tr>
                  <th className="px-5 py-3.5">Invoice / Student</th>
                  <th className="px-5 py-3.5 text-right">Expected</th>
                  <th className="px-5 py-3.5 text-right">Received</th>
                  <th className="px-5 py-3.5 text-right">Difference</th>
                  <th className="px-5 py-3.5">Recon Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-dark/8">
                {filtered.map((inv) => {
                  const diff = inv.amount - inv.paidAmount;
                  const reconStatus = inv.reconciliationStatus || 'PENDING_REVIEW';
                  return (
                    <tr key={inv._id} className="hover:bg-surface-tint/40">
                      <td className="px-5 py-4">
                        <div className="font-mono font-bold text-brand-accent">
                          {inv.invoiceCode}
                        </div>
                        <div className="text-brand-dark font-semibold">
                          {inv.studentId?.fullName} ({inv.studentId?.studentCode})
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right font-mono">
                        ₹{inv.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-bold">
                        ₹{inv.paidAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-amber-700">
                        ₹{diff.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                            reconStatus === 'MATCHED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : reconStatus === 'PENDING_REVIEW'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {reconStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setReviewModal(inv);
                            setReviewStatus(reconStatus);
                            setReviewNote(inv.reconciliationNote || '');
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-brand-dark/15 px-3.5 py-1.5 text-[11px] font-bold text-brand-dark hover:border-brand-accent"
                        >
                          <Scale className="h-3 w-3" />
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] bg-surface-card p-6 border border-brand-dark/10">
            <div className="flex items-center justify-between pb-3 border-b border-brand-dark/10">
              <div>
                <div className="text-[10px] font-mono uppercase text-brand-accent">
                  {reviewModal.invoiceCode}
                </div>
                <h2 className="text-lg font-bold text-brand-dark">Mark Reconciliation Status</h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveReview} className="mt-4 space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Reconciliation Status
                </label>
                <MinimalSelect
                  label="Status"
                  value={reviewStatus}
                  onChange={setReviewStatus}
                  options={REVIEW_DECISIONS}
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Reconciliation Remarks
                </label>
                <textarea
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Verified against bank settlement / UPI reference..."
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewModal(null)}
                  className="rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {saving ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
