import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, IndianRupee, Receipt, Printer, Download, X, CheckCircle2 } from 'lucide-react';
import api from '../../lib/api';
import MinimalSelect from '../../components/MinimalSelect';

const PAYMENT_METHODS = [
  { value: 'UPI', label: 'UPI', meta: 'Instant QR / VPA' },
  { value: 'CASH', label: 'Cash', meta: 'Campus Counter' },
  { value: 'CARD', label: 'Card', meta: 'POS / Gateway' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer', meta: 'NEFT / IMPS' },
];

export default function StaffFeeCounterPage() {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payRef, setPayRef] = useState('');
  const [payError, setPayError] = useState('');
  const [paying, setPaying] = useState(false);

  const [receiptModal, setReceiptModal] = useState(null);

  const loadFees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/fees');
      setInvoices(data.invoices || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Fee Counter | SchoolOS';
    loadFees();
  }, [loadFees]);

  const summary = useMemo(() => {
    const collected = invoices.reduce((s, inv) => s + inv.paidAmount, 0);
    const paidCount = invoices.filter((inv) => inv.status === 'PAID').length;
    const pendingCount = invoices.filter((inv) => inv.status !== 'PAID').length;
    const outstanding = invoices.reduce(
      (s, inv) => s + Math.max(0, inv.amount - inv.paidAmount),
      0
    );
    return { collected, paidCount, pendingCount, outstanding };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.invoiceCode.toLowerCase().includes(q) ||
        inv.title.toLowerCase().includes(q) ||
        (inv.studentId?.fullName || '').toLowerCase().includes(q) ||
        (inv.studentId?.studentCode || '').toLowerCase().includes(q)
    );
  }, [invoices, search]);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (paying || !payModal) return;
    setPayError('');
    setPaying(true);
    try {
      const { data } = await api.post(`/fees/${payModal._id}/pay`, {
        amount: Number(payAmount),
        method: payMethod,
        referenceId: payRef.trim() || undefined,
      });
      setPayModal(null);
      setPayAmount('');
      setPayRef('');
      await loadFees();
      setReceiptModal(data.invoice);
    } catch (err) {
      setPayError(err.response?.data?.message || 'Payment failed.');
    } finally {
      setPaying(false);
    }
  };

  const handleDownloadReceipt = (inv) => {
    const lastTx = inv.paymentHistory?.[inv.paymentHistory.length - 1];
    const text = [
      'SCHOOLOS OFFICIAL PAYMENT RECEIPT',
      'Campus: Main Campus',
      `Invoice: ${inv.invoiceCode}`,
      `Student: ${inv.studentId?.fullName || ''} (${inv.studentId?.studentCode || ''})`,
      `Title: ${inv.title}`,
      `Total Amount: INR ${inv.amount}`,
      `Amount Paid: INR ${inv.paidAmount}`,
      `Status: ${inv.status}`,
      lastTx ? `Latest Reference: ${lastTx.referenceId} (${lastTx.method})` : '',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceCode}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
          CAMPUS OPERATIONS · FINANCE SUPPORT
        </div>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
          Fee Counter
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-brand-dark/65">
          Access student fee information, assist with payment collection, and generate verified
          receipts.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[1.5rem] bg-surface-obsidian p-5 text-white border border-white/15">
          <div className="text-[10px] font-mono uppercase text-accent-dark-ui">Total Collected</div>
          <div className="mt-2 text-2xl font-bold font-mono">
            ₹{summary.collected.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase text-brand-dark/50">
            Settled Invoices
          </div>
          <div className="mt-2 text-2xl font-bold text-brand-dark">{summary.paidCount}</div>
        </div>
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase text-brand-dark/50">
            Pending / Partial
          </div>
          <div className="mt-2 text-2xl font-bold text-brand-dark">{summary.pendingCount}</div>
        </div>
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="text-[10px] font-mono uppercase text-brand-dark/50">
            Outstanding Balance
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-amber-700">
            ₹{summary.outstanding.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Student Fee Search */}
      <div className="relative max-w-lg">
        <Search className="h-4 w-4 text-brand-dark/40 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Student Name, Student ID (SOS-...), or Invoice Code..."
          className="w-full rounded-2xl border border-brand-dark/10 bg-surface-card pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
        />
      </div>

      {/* Invoices List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading fee accounts...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/60">
            No matching fee accounts found.
          </div>
        ) : (
          filtered.map((inv) => {
            const remaining = Math.max(0, inv.amount - inv.paidAmount);
            return (
              <div
                key={inv._id}
                className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-brand-accent">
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
                  </div>
                  <div className="text-base font-bold text-brand-dark">{inv.title}</div>
                  <div className="text-xs text-brand-dark/65">
                    {inv.studentId?.fullName} ({inv.studentId?.studentCode}) · Grade{' '}
                    {inv.studentId?.grade}
                    {inv.studentId?.section}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="md:text-right font-mono mr-2">
                    <div className="text-sm font-bold text-brand-dark">
                      ₹{inv.paidAmount.toLocaleString('en-IN')} / ₹{inv.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-brand-dark/55">
                      {remaining === 0
                        ? 'Settled'
                        : `Due: ₹${remaining.toLocaleString('en-IN')}`}
                    </div>
                  </div>

                  {inv.paidAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => setReceiptModal(inv)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/15 px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-accent"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      View Receipt
                    </button>
                  )}

                  {remaining > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPayModal(inv);
                        setPayAmount(String(remaining));
                        setPayRef('');
                        setPayError('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white hover:bg-blue-rich"
                    >
                      <IndianRupee className="h-3.5 w-3.5" />
                      Collect Payment
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Collect Counter Payment Modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] bg-surface-card p-6 border border-brand-dark/10">
            <div className="flex items-center justify-between pb-3 border-b border-brand-dark/10">
              <div>
                <div className="text-[10px] font-mono uppercase text-brand-accent">
                  {payModal.invoiceCode}
                </div>
                <h2 className="text-lg font-bold text-brand-dark">Record Counter Payment</h2>
              </div>
              <button
                type="button"
                onClick={() => setPayModal(null)}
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
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  max={payModal.amount - payModal.paidAmount}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Payment Method
                </label>
                <MinimalSelect
                  label="Payment Method"
                  value={payMethod}
                  onChange={setPayMethod}
                  options={PAYMENT_METHODS}
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-brand-dark/55 mb-1">
                  Transaction Reference (Optional)
                </label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Auto-generated if blank"
                  className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-brand-accent"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayModal(null)}
                  className="rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="rounded-full bg-brand-accent px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
                >
                  {paying ? 'Recording...' : 'Confirm & Issue Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Receipt Modal */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[1.75rem] bg-surface-card p-6 sm:p-7 border border-brand-dark/10 space-y-5">
            <div className="flex items-start justify-between pb-3 border-b border-brand-dark/10">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <div>
                  <div className="text-[10px] font-mono uppercase text-brand-accent">
                    SchoolOS Official Receipt
                  </div>
                  <h2 className="text-lg font-bold text-brand-dark">{receiptModal.invoiceCode}</h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10 print:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Student</span>
                <span className="font-bold text-brand-dark">
                  {receiptModal.studentId?.fullName} ({receiptModal.studentId?.studentCode})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Fee Category</span>
                <span className="font-semibold text-brand-dark">{receiptModal.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Total Billed</span>
                <span className="font-mono">₹{receiptModal.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Total Paid</span>
                <span className="font-mono font-bold text-emerald-700">
                  ₹{receiptModal.paidAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Status</span>
                <span className="font-mono font-bold text-brand-accent">{receiptModal.status}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-brand-dark/10 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => handleDownloadReceipt(receiptModal)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
