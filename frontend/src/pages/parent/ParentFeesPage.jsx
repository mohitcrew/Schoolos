import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CreditCard,
  CheckCircle2,
  Receipt,
  Printer,
  Download,
  ShieldCheck,
  X,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useParentChild } from '../../context/ParentChildContext';
import ParentChildSwitcher from '../../components/ParentChildSwitcher';
import MinimalSelect from '../../components/MinimalSelect';

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

const PAYMENT_METHOD_OPTIONS = [
  { value: 'UPI', label: 'UPI (Demo Gateway)' },
  { value: 'CARD', label: 'Debit / Credit Card (Demo Gateway)' },
  { value: 'BANK_TRANSFER', label: 'Net Banking / NEFT (Demo Gateway)' },
];

export default function ParentFeesPage() {
  const { user } = useAuth();
  const { selectedChild, selectedChildId } = useParentChild();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Payment modal state
  const [payInvoice, setPayInvoice] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [paySuccess, setPaySuccess] = useState('');

  // Receipt modal state
  const [receiptData, setReceiptData] = useState(null);

  const fetchInvoices = useCallback(async () => {
    if (!selectedChildId) {
      setInvoices([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/fees', { params: { studentId: selectedChildId } });
      setInvoices(data.invoices || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load fee records');
    } finally {
      setLoading(false);
    }
  }, [selectedChildId]);

  useEffect(() => {
    document.title = 'Fees & Payments | Parent Portal | SchoolOS';
    fetchInvoices();
  }, [fetchInvoices]);

  const summary = useMemo(() => {
    const total = invoices.reduce((s, inv) => s + inv.amount, 0);
    const paid = invoices.reduce((s, inv) => s + inv.paidAmount, 0);
    const outstanding = Math.max(0, total - paid);
    const nextDue =
      invoices
        .filter((inv) => inv.status !== 'PAID')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]?.dueDate || null;
    return { total, paid, outstanding, nextDue };
  }, [invoices]);

  const paymentHistory = useMemo(() => {
    const rows = [];
    invoices.forEach((inv) => {
      (inv.paymentHistory || []).forEach((tx, idx) => {
        rows.push({
          id: `${inv._id}-${idx}`,
          invoiceCode: inv.invoiceCode,
          title: inv.title,
          referenceId: tx.referenceId || `TXN-${inv.invoiceCode}-${idx + 1}`,
          paidAt: tx.paidAt ? new Date(tx.paidAt).toLocaleDateString('en-IN') : '—',
          amount: tx.amount,
          method: tx.method || 'UPI',
          studentName: inv.studentId?.fullName || selectedChild?.fullName,
          studentCode: inv.studentId?.studentCode || selectedChild?.studentCode,
        });
      });
    });
    return rows.reverse();
  }, [invoices, selectedChild]);

  const openPayModal = (inv) => {
    const remaining = Math.max(0, inv.amount - inv.paidAmount);
    setPayInvoice(inv);
    setPayAmount(String(remaining));
    setPayMethod('UPI');
    setPayError('');
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!payInvoice || paying) return;
    setPayError('');

    const numericAmount = Number(payAmount);
    const remaining = Math.max(0, payInvoice.amount - payInvoice.paidAmount);
    if (!numericAmount || numericAmount <= 0) {
      setPayError('Enter a valid payment amount greater than 0.');
      return;
    }
    if (numericAmount > remaining) {
      setPayError(`Amount cannot exceed remaining balance of ${formatINR(remaining)}.`);
      return;
    }

    setPaying(true);
    try {
      const refId = `DEMO-${payMethod}-${Date.now().toString(36).toUpperCase()}`;
      const { data } = await api.post(`/fees/${payInvoice._id}/pay`, {
        amount: numericAmount,
        method: payMethod,
        referenceId: refId,
      });

      const updatedInv = data.invoice;
      setInvoices((prev) => prev.map((i) => (i._id === updatedInv._id ? updatedInv : i)));
      setPayInvoice(null);
      setPaySuccess(`Payment of ${formatINR(numericAmount)} verified for ${updatedInv.invoiceCode}.`);
      setReceiptData({
        invoiceCode: updatedInv.invoiceCode,
        title: updatedInv.title,
        referenceId: refId,
        paidAt: new Date().toLocaleDateString('en-IN'),
        amount: numericAmount,
        method: payMethod,
        studentName: updatedInv.studentId?.fullName || selectedChild?.fullName,
        studentCode: updatedInv.studentId?.studentCode || selectedChild?.studentCode,
      });
    } catch (err) {
      setPayError(err.response?.data?.message || 'Payment verification failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  const handleDownloadReceipt = (rec) => {
    const content = [
      'SCHOOLOS OFFICIAL PAYMENT RECEIPT (DEMO)',
      '========================================',
      `Transaction ID : ${rec.referenceId}`,
      `Date           : ${rec.paidAt}`,
      `Parent         : ${user?.name || 'Parent'} (${user?.email || ''})`,
      `Student        : ${rec.studentName} (${rec.studentCode})`,
      `Fee Category   : ${rec.title} (${rec.invoiceCode})`,
      `Payment Method : ${rec.method}`,
      `Amount Paid    : INR ${Number(rec.amount).toLocaleString('en-IN')}`,
      'Status         : CONFIRMED',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${rec.referenceId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            FAMILY FEE LEDGER · DEMO PAYMENT GATEWAY
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Fees &amp; Payments</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Review fee breakdowns, pay pending installments in demo mode, and download verified receipts.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-brand-dark/65 bg-surface-card border border-brand-dark/10 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-brand-accent" />
          Demo payments are simulated safely
        </div>
      </div>

      <ParentChildSwitcher label="Select Child Fee Ledger" />

      {paySuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4" />
            {paySuccess}
          </span>
          <button
            type="button"
            onClick={() => setPaySuccess('')}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchInvoices}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Fee Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark/55">Total Fee</p>
          <p className="text-2xl font-bold text-brand-dark mt-2">{formatINR(summary.total)}</p>
          <p className="text-xs text-brand-dark/55 mt-1">AY 2026–27</p>
        </div>
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark/55">Amount Paid</p>
          <p className="text-2xl font-bold text-emerald-700 mt-2">{formatINR(summary.paid)}</p>
          <p className="text-xs text-brand-dark/55 mt-1">Verified receipts</p>
        </div>
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark/55">Outstanding</p>
          <p className="text-2xl font-bold text-brand-dark mt-2">{formatINR(summary.outstanding)}</p>
          <p className="text-xs text-brand-dark/55 mt-1">Balance payable</p>
        </div>
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark/55">Next Due Date</p>
          <p className="text-xl font-bold text-brand-dark mt-2">{summary.nextDue || 'All Paid'}</p>
          <p className="text-xs text-brand-dark/55 mt-1">
            {selectedChild ? `${selectedChild.studentCode} · Gr ${selectedChild.grade}` : ''}
          </p>
        </div>
      </div>

      {/* Fee Breakdown */}
      <section className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-brand-accent" />
          Fee Breakdown &amp; Installments
        </h2>

        {loading ? (
          <div className="h-32 bg-brand-cream/60 rounded-xl animate-pulse" />
        ) : invoices.length === 0 ? (
          <div className="py-8 text-center text-sm text-brand-dark/60">
            No fee invoices configured for this child.
          </div>
        ) : (
          <div className="space-y-3">
            {invoices.map((inv) => {
              const balance = Math.max(0, inv.amount - inv.paidAmount);
              return (
                <div
                  key={inv._id}
                  className="p-4 rounded-2xl bg-brand-cream/50 border border-brand-dark/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-brand-accent">{inv.invoiceCode}</span>
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          inv.status === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : inv.status === 'OVERDUE'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-brand-dark mt-1">{inv.title}</h3>
                    <p className="text-xs text-brand-dark/60 mt-0.5">
                      Due: {inv.dueDate} · Total: {formatINR(inv.amount)} · Paid: {formatINR(inv.paidAmount)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-brand-dark/55">Balance</p>
                      <p className="text-base font-bold text-brand-dark">{formatINR(balance)}</p>
                    </div>
                    {balance > 0 && (
                      <button
                        type="button"
                        onClick={() => openPayModal(inv)}
                        className="px-4 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95"
                      >
                        Pay Now
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Payment History */}
      <section className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
          <Receipt className="w-4 h-4 text-brand-accent" />
          Payment History &amp; Receipts
        </h2>

        {paymentHistory.length === 0 ? (
          <div className="py-8 text-center text-sm text-brand-dark/60">
            No completed payments recorded yet for this child.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-dark/10 text-brand-dark/55 uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Transaction ID</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Fee Category</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5 pr-3">Method</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-dark/10">
                {paymentHistory.map((tx) => (
                  <tr key={tx.id} className="hover:bg-brand-cream/40">
                    <td className="py-3 pr-3 font-mono font-semibold text-brand-dark">{tx.referenceId}</td>
                    <td className="py-3 pr-3 text-brand-dark/70">{tx.paidAt}</td>
                    <td className="py-3 pr-3 text-brand-dark">{tx.title}</td>
                    <td className="py-3 pr-3 font-bold text-brand-dark">{formatINR(tx.amount)}</td>
                    <td className="py-3 pr-3 text-brand-dark/70">{tx.method}</td>
                    <td className="py-3 pr-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                        Confirmed
                      </span>
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => setReceiptData(tx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-accent hover:underline"
                      >
                        <Receipt className="w-3.5 h-3.5" /> View Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Authorized Demo Payment Modal */}
      {payInvoice && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
                  AUTHORIZED DEMO PAYMENT
                </p>
                <h3 className="text-lg font-bold text-brand-dark mt-0.5">{payInvoice.title}</h3>
                <p className="text-xs text-brand-dark/60">
                  {payInvoice.invoiceCode} · Remaining: {formatINR(payInvoice.amount - payInvoice.paidAmount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayInvoice(null)}
                className="p-1.5 rounded-lg hover:bg-brand-cream text-brand-dark"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">
                  Payment Amount (INR)
                </label>
                <input
                  type="number"
                  min="1"
                  max={payInvoice.amount - payInvoice.paidAmount}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark mb-1">
                  Payment Method
                </label>
                <MinimalSelect
                  value={payMethod}
                  onChange={setPayMethod}
                  options={PAYMENT_METHOD_OPTIONS}
                />
              </div>

              <div className="bg-accent-soft/70 border border-brand-dark/10 rounded-xl p-3 text-[11px] text-brand-dark/75">
                Demo Mode: This simulates gateway verification on the backend and issues a demo receipt without charging any real payment instrument.
              </div>

              {payError && (
                <p className="text-xs text-red-600 font-medium">{payError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayInvoice(null)}
                  className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="px-5 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
                >
                  {paying ? 'Verifying Payment...' : 'Confirm & Pay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  PAYMENT CONFIRMED
                </p>
                <h3 className="text-lg font-bold text-brand-dark mt-0.5">Official Receipt</h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptData(null)}
                className="p-1.5 rounded-lg hover:bg-brand-cream text-brand-dark print:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-brand-cream/60 border border-brand-dark/10 rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Transaction ID</span>
                <span className="font-mono font-bold text-brand-dark">{receiptData.referenceId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Student</span>
                <span className="font-semibold text-brand-dark">
                  {receiptData.studentName} ({receiptData.studentCode})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Fee Category</span>
                <span className="font-semibold text-brand-dark">{receiptData.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Payment Date</span>
                <span className="text-brand-dark">{receiptData.paidAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-dark/60">Method</span>
                <span className="text-brand-dark">{receiptData.method}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-brand-dark/10 text-sm">
                <span className="font-bold text-brand-dark">Amount Paid</span>
                <span className="font-bold text-emerald-700">{formatINR(receiptData.amount)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
              <button
                type="button"
                onClick={() => handleDownloadReceipt(receiptData)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
