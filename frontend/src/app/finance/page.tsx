"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getSession } from "@/lib/api";
import { CreditCard, Printer, RefreshCw } from "lucide-react";

interface InvoiceRow {
  id: string;
  invoiceNo: string;
  studentId: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: string;
  escalationStage: number;
}

interface LedgerRow {
  id: string;
  entryType: string;
  amount: number;
  description: string;
  createdAt: string;
}

export default function FinancePage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [inv, led] = await Promise.all([
        apiFetch<InvoiceRow[]>("/finance/invoices"),
        apiFetch<LedgerRow[]>("/finance/ledger"),
      ]);
      setInvoices(inv);
      setLedger(led);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const generateSampleInvoice = async () => {
    const meta = getSession()?.bootstrapMeta;
    if (!meta) return;
    setError("");
    try {
      await apiFetch("/finance/invoices", {
        method: "POST",
        body: JSON.stringify({ studentId: meta.sampleStudentId, feePlanId: meta.feePlanId }),
      });
      setMsg("Invoice generated & INVOICE_DEBIT appended to ledger.");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const payCounter = async (inv: InvoiceRow) => {
    const balance = Math.max(0, Number(inv.amount) - Number(inv.paidAmount));
    if (balance <= 0) return;
    setError("");
    try {
      await apiFetch("/finance/payments/counter", {
        method: "POST",
        body: JSON.stringify({
          invoiceId: inv.id,
          amount: balance,
          method: "UPI",
          idempotencyKey: `ui-pay-${inv.id}-${Date.now()}`,
        }),
      });
      setMsg(`Payment of INR ${balance} recorded! Receipt issued & PAYMENT_CREDIT appended.`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const runOverdueSweep = async () => {
    const res = await apiFetch<{ escalatedInvoices: number }>("/finance/sweep-overdue", { method: "POST" });
    setMsg(`Overdue sweep complete: ${res.escalatedInvoices} invoice(s) escalated.`);
    load();
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Finance &amp; Append-Only Ledger</h1>
            <p className="text-sm text-muted">
              Server-side fee pricing, idempotent UPI/Counter receipts, and Maker-Checker refund controls.
            </p>
          </div>
          <div className="no-print flex gap-2">
            <button
              type="button"
              onClick={generateSampleInvoice}
              className="h-9 px-3.5 rounded-lg bg-pine text-canvas text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CreditCard className="w-4 h-4" /> Issue Term Invoice
            </button>
            <button
              type="button"
              onClick={runOverdueSweep}
              className="h-9 px-3.5 rounded-lg border border-hairline bg-card text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Run Overdue Sweep
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-3.5 rounded-lg border border-hairline bg-card text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print Ledger
            </button>
          </div>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
        {msg && <div className="p-3 rounded-lg bg-pine-soft text-pine text-sm">{msg}</div>}

        <div className="bg-card border border-hairline rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-subtle text-xs font-display">
              <tr>
                <th className="p-3">Invoice #</th>
                <th className="p-3">Amount (INR)</th>
                <th className="p-3">Paid (INR)</th>
                <th className="p-3">Due Date</th>
                <th className="p-3">Status</th>
                <th className="no-print p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline tabular-nums">
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="p-3 font-mono font-semibold">{inv.invoiceNo}</td>
                  <td className="p-3">₹{Number(inv.amount).toLocaleString("en-IN")}</td>
                  <td className="p-3">₹{Number(inv.paidAmount).toLocaleString("en-IN")}</td>
                  <td className="p-3 font-mono text-xs">{inv.dueDate}</td>
                  <td className="p-3">
                    <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-pine-soft text-pine">
                      {inv.status}
                    </span>
                  </td>
                  <td className="no-print p-3 text-right">
                    {inv.status !== "PAID" && (
                      <button
                        type="button"
                        onClick={() => payCounter(inv)}
                        className="h-8 px-3 rounded bg-pine text-canvas text-xs font-semibold"
                      >
                        Collect UPI
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-muted">No invoices yet. Click Issue Term Invoice.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-card border border-hairline rounded-xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-base">Immutable Fee Ledger</h2>
          <div className="space-y-2">
            {ledger.map((l) => (
              <div key={l.id} className="p-3 rounded-lg bg-canvas border border-hairline flex justify-between text-xs">
                <div>
                  <span className="font-mono font-semibold text-pine">{l.entryType}</span>
                  <span className="text-muted ml-2">{l.description}</span>
                </div>
                <span className="font-mono font-bold tabular-nums">₹{Number(l.amount).toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
