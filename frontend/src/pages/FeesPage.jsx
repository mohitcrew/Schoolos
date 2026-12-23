import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, IndianRupee, X, Check } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import MinimalSelect from '../components/MinimalSelect';

const STATUS_CHIPS = ['ALL', 'OVERDUE', 'PENDING', 'PARTIAL', 'PAID'];

const PAYMENT_METHODS = [
  { value: 'UPI', label: 'UPI', meta: 'Instant QR / VPA' },
  { value: 'CARD', label: 'Credit / Debit Card', meta: 'Gateway' },
  { value: 'BANK_TRANSFER', label: 'NEFT / IMPS', meta: 'Bank Transfer' },
  { value: 'CASH', label: 'Cash Desk', meta: 'Campus Counter' },
];

export default function FeesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const canPay = user?.role === 'ADMIN' || user?.role === 'PARENT';

  const [invoices, setInvoices] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    studentId: '',
    title: '',
    amount: '',
    dueDate: new Date().toISOString().slice(0, 10),
  });
  const [formError, setFormError] = useState('');

  const [payInvoice, setPayInvoice] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payError, setPayError] = useState('');

  const loadFees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/fees', { params: { status: statusFilter } });
      setInvoices(data.invoices);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadFees();
  }, [loadFees]);

  useEffect(() => {
    if (isAdmin) {
      api.get('/students').then((res) => {
        setStudents(res.data.students);
        if (res.data.students.length > 0) {
          setCreateForm((prev) => ({ ...prev, studentId: res.data.students[0]._id }));
        }
      });
    }
  }, [isAdmin]);

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await api.post('/fees', {
        ...createForm,
        amount: Number(createForm.amount),
      });
      setShowCreate(false);
      setCreateForm((prev) => ({ ...prev, title: '', amount: '' }));
      await loadFees();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create invoice');
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setPayError('');
    try {
      await api.post(`/fees/${payInvoice._id}/pay`, {
        amount: Number(payAmount),
        method: payMethod,
      });
      setPayInvoice(null);
      setPayAmount('');
      await loadFees();
    } catch (err) {
      setPayError(err.response?.data?.message || 'Payment failed');
    }
  };

  const studentOptions = students.map((s) => ({
    value: s._id,
    label: s.fullName,
    meta: `${s.studentCode} · Gr ${s.grade}${s.section}`,
  }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Finance & Reconciliation
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Fee Ledger
          </h1>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0"
          >
            <Plus className="h-4 w-4" />
            Issue Invoice
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-nowrap overflow-x-auto pb-1 lg:flex-wrap gap-2">
        {STATUS_CHIPS.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? 'bg-brand-accent text-white'
                  : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark'
              }`}
            >
              {st}
            </button>
          );
        })}
      </div>

      {/* Invoices List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading fee ledger...
          </div>
        ) : invoices.length === 0 ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/60">
            No invoices found.
          </div>
        ) : (
          invoices.map((inv) => {
            const remaining = Math.max(0, inv.amount - inv.paidAmount);
            return (
              <div
                key={inv._id}
                className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-brand-accent">
                      {inv.invoiceCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800'
                          : inv.status === 'OVERDUE'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {inv.status}
                    </span>
                    <span className="text-[11px] font-mono text-brand-dark/50">
                      Due {inv.dueDate}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-brand-dark">{inv.title}</h3>
                  <div className="mt-0.5 text-xs text-brand-dark/65">
                    {inv.studentId?.fullName} ({inv.studentId?.studentCode}) · Grade{' '}
                    {inv.studentId?.grade}
                    {inv.studentId?.section}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="sm:text-right">
                    <div className="text-base font-bold font-mono text-brand-dark">
                      ₹{inv.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] font-mono text-brand-dark/55">
                      {remaining === 0
                        ? 'Settled in full'
                        : `Balance: ₹${remaining.toLocaleString('en-IN')}`}
                    </div>
                  </div>

                  {canPay && remaining > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPayInvoice(inv);
                        setPayAmount(String(remaining));
                        setPayError('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white hover:bg-blue-rich"
                    >
                      <IndianRupee className="h-3.5 w-3.5" />
                      Pay Now
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                      Paid
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Invoice Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] bg-surface-card p-6 border border-brand-dark/10">
            <div className="flex items-center justify-between pb-3 border-b border-brand-dark/10">
              <h2 className="text-lg font-bold text-brand-dark">Issue Fee Invoice</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {formError && (
              <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                {formError}
              </div>
            )}
            <form onSubmit={handleCreateInvoice} className="mt-4 space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Student
                </label>
                <MinimalSelect
                  label="Select Student"
                  value={createForm.studentId}
                  onChange={(v) => setCreateForm({ ...createForm, studentId: v })}
                  options={studentOptions}
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Invoice Title
                </label>
                <input
                  type="text"
                  required
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  placeholder="Term 3 Tuition & Lab Fee"
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={createForm.amount}
                    onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })}
                    className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={createForm.dueDate}
                    onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                    className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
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
                  Create Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Invoice Modal */}
      {payInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] bg-surface-card p-6 border border-brand-dark/10">
            <div className="flex items-center justify-between pb-3 border-b border-brand-dark/10">
              <div>
                <div className="text-[10px] font-mono uppercase text-brand-accent">
                  {payInvoice.invoiceCode}
                </div>
                <h2 className="text-lg font-bold text-brand-dark">Record Fee Payment</h2>
              </div>
              <button
                type="button"
                onClick={() => setPayInvoice(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {payError && (
              <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                {payError}
              </div>
            )}
            <form onSubmit={handleRecordPayment} className="mt-4 space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Amount to Pay (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  max={payInvoice.amount - payInvoice.paidAmount}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                  Payment Method
                </label>
                <MinimalSelect
                  label="Payment Method"
                  value={payMethod}
                  onChange={setPayMethod}
                  options={PAYMENT_METHODS}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayInvoice(null)}
                  className="rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
