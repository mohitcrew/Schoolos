"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getSession } from "@/lib/api";
import { AlertTriangle, CheckCircle2, UserPlus } from "lucide-react";

interface LeadRow {
  id: string;
  parentName: string;
  studentName: string;
  phone: string;
  gradeInterest: string;
  source: string;
  status: string;
  leadScore: number;
  escalated: boolean;
}

export default function AdmissionsPage() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [form, setForm] = useState({
    parentName: "",
    studentName: "",
    phone: "",
    gradeInterest: "Grade 8",
    source: "WALK_IN",
  });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLeads(await apiFetch<LeadRow[]>("/admissions/leads"));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      const res = await apiFetch<{ duplicate: boolean }>("/admissions/leads", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMsg(res.duplicate ? "Duplicate lead detected for phone + grade." : "Lead created with 48h SLA task.");
      setForm({ parentName: "", studentName: "", phone: "", gradeInterest: "Grade 8", source: "WALK_IN" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const convertLead = async (leadId: string) => {
    setError("");
    setMsg("");
    const meta = getSession()?.bootstrapMeta;
    if (!meta) {
      setError("Missing bootstrap academic structure metadata.");
      return;
    }
    try {
      await apiFetch(`/admissions/leads/${leadId}/convert`, {
        method: "POST",
        body: JSON.stringify({
          academicYearId: meta.academicYearId,
          gradeId: meta.gradeId,
          sectionId: meta.sectionId,
          feePlanId: meta.feePlanId,
        }),
      });
      setMsg("Converted lead -> Student 360 + Guardian + Enrollment + Initial Invoice + Ledger Debit!");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Admissions CRM &amp; 1-Click Conversion</h1>
          <p className="text-sm text-muted">
            Deduplicates leads, tracks 48h follow-up SLA, and atomically provisions Student 360 + Invoice.
          </p>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
        {msg && (
          <div className="p-3 rounded-lg bg-pine-soft text-pine text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {msg}
          </div>
        )}

        <form onSubmit={createLead} className="bg-card border border-hairline rounded-xl p-5 grid md:grid-cols-5 gap-3">
          <input
            required
            placeholder="Parent Name"
            value={form.parentName}
            onChange={(e) => setForm({ ...form, parentName: e.target.value })}
            className="h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm"
          />
          <input
            required
            placeholder="Student Name"
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            className="h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm"
          />
          <input
            required
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm"
          />
          <input
            required
            placeholder="Grade"
            value={form.gradeInterest}
            onChange={(e) => setForm({ ...form, gradeInterest: e.target.value })}
            className="h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-pine text-canvas text-sm font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" /> Add Lead
          </button>
        </form>

        <div className="bg-card border border-hairline rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-subtle text-xs font-display">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Parent / Phone</th>
                <th className="p-3">Grade</th>
                <th className="p-3">Score</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 font-medium">{l.studentName}</td>
                  <td className="p-3 text-muted">{l.parentName} · {l.phone}</td>
                  <td className="p-3">{l.gradeInterest}</td>
                  <td className="p-3 font-mono tabular-nums">{l.leadScore}</td>
                  <td className="p-3">
                    <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-pine-soft text-pine">
                      {l.status}
                    </span>
                    {l.escalated && (
                      <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-ochre font-mono">
                        <AlertTriangle className="w-3 h-3" /> 48h SLA
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    {l.status !== "ENROLLED" && (
                      <button
                        type="button"
                        onClick={() => convertLead(l.id)}
                        className="h-8 px-3 rounded bg-pine text-canvas text-xs font-semibold"
                      >
                        1-Click Enroll
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-muted">No leads yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
