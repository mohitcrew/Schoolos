"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getSession } from "@/lib/api";
import { AlertTriangle, CheckCircle2, Cpu, ShieldAlert, Sparkles } from "lucide-react";

interface TodayData {
  healthScore: number;
  date: string;
  totalStudents: number;
  absentToday: number;
  criticalIncidents: number;
  overdueInvoices: number;
  highRiskStudents: number;
  escalatedLeads: number;
  openTasks: Array<{
    id: string;
    taskType: string;
    title: string;
    assignedRole: string;
    priority: string;
    status: string;
  }>;
}

interface AiJob {
  id: string;
  jobType: string;
  inputSummary: string;
  outputDraft: string;
  status: string;
}

export default function LeadershipTodayPage() {
  const [data, setData] = useState<TodayData | null>(null);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiJobs, setAiJobs] = useState<AiJob[]>([]);
  const [error, setError] = useState("");
  const [draftPrompt, setDraftPrompt] = useState("");

  const load = async () => {
    setError("");
    try {
      const [today, schools, jobs] = await Promise.all([
        apiFetch<TodayData>("/leadership/today"),
        apiFetch<Array<{ id: string; aiEnabled: boolean }>>("/tenancy/schools"),
        apiFetch<AiJob[]>("/leadership/ai-jobs"),
      ]);
      setData(today);
      if (schools.length > 0) setAiEnabled(schools[0].aiEnabled);
      setAiJobs(jobs);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleAi = async () => {
    try {
      const schools = await apiFetch<Array<{ id: string; aiEnabled: boolean }>>("/tenancy/schools");
      if (schools.length === 0) return;
      const updated = await apiFetch<{ aiEnabled: boolean }>(`/tenancy/schools/${schools[0].id}/ai`, {
        method: "PATCH",
        body: JSON.stringify({ aiEnabled: !aiEnabled }),
      });
      setAiEnabled(updated.aiEnabled);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const createAiDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/leadership/ai-jobs", {
        method: "POST",
        body: JSON.stringify({
          jobType: "REPORT_CARD_NARRATIVE",
          inputSummary: draftPrompt || "Term 1 progress summary for Aarav Kulkarni",
        }),
      });
      setDraftPrompt("");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const decideAiJob = async (id: string, decision: string) => {
    await apiFetch(`/leadership/ai-jobs/${id}/decide`, {
      method: "POST",
      body: JSON.stringify({ decision }),
    });
    load();
  };

  const completeTask = async (id: string) => {
    await apiFetch(`/workflows/tasks/${id}/complete`, { method: "POST" });
    load();
  };

  const session = typeof window !== "undefined" ? getSession() : null;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Today — School in One Screen</h1>
            <p className="text-sm text-muted">
              Exception-first leadership command center ({session?.tenantCode || "Demo"})
            </p>
          </div>
          <button
            type="button"
            onClick={toggleAi}
            className={`h-10 px-4 rounded-lg border text-xs font-mono font-semibold inline-flex items-center gap-2 ${
              aiEnabled
                ? "bg-pine text-canvas border-pine"
                : "bg-card text-muted border-hairline hover:bg-subtle"
            }`}
          >
            <Cpu className="w-4 h-4" />
            AI Kill-Switch: {aiEnabled ? "ENABLED" : "DISABLED"}
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
            {error}
          </div>
        )}

        {data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="col-span-2 bg-pine text-canvas rounded-xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono uppercase opacity-80">Daily Health Score</div>
                  <div className="text-4xl font-display font-bold tabular-nums mt-1">
                    {data.healthScore}
                    <span className="text-lg font-normal opacity-80">/100</span>
                  </div>
                </div>
                <CheckCircle2 className="w-10 h-10 opacity-80" />
              </div>

              <div className="bg-card border border-hairline rounded-xl p-4">
                <div className="text-xs text-muted">Absent Today</div>
                <div className="text-2xl font-bold tabular-nums mt-1">
                  {data.absentToday} <span className="text-xs font-normal text-muted">/ {data.totalStudents}</span>
                </div>
              </div>

              <div className="bg-card border border-hairline rounded-xl p-4">
                <div className="text-xs text-muted">Critical Incidents</div>
                <div className="text-2xl font-bold tabular-nums mt-1 text-red-700">{data.criticalIncidents}</div>
              </div>

              <div className="bg-card border border-hairline rounded-xl p-4">
                <div className="text-xs text-muted">Overdue Invoices</div>
                <div className="text-2xl font-bold tabular-nums mt-1 text-ochre">{data.overdueInvoices}</div>
              </div>

              <div className="bg-card border border-hairline rounded-xl p-4">
                <div className="text-xs text-muted">High-Risk / SLA</div>
                <div className="text-2xl font-bold tabular-nums mt-1">
                  {data.highRiskStudents} / {data.escalatedLeads}
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Open SLA Tasks */}
              <div className="bg-card border border-hairline rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-semibold text-base flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-ochre" /> Active SLA Tasks
                  </h2>
                  <span className="text-xs font-mono text-muted">{data.openTasks.length} open</span>
                </div>
                {data.openTasks.length === 0 ? (
                  <p className="text-sm text-muted py-4">No open SLA exceptions.</p>
                ) : (
                  <div className="space-y-2">
                    {data.openTasks.map((t) => (
                      <div key={t.id} className="p-3 rounded-lg border border-hairline bg-canvas flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-mono text-pine font-semibold">
                            {t.priority} · {t.assignedRole}
                          </div>
                          <div className="text-sm font-medium">{t.title}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => completeTask(t.id)}
                          className="h-8 px-3 rounded-md bg-pine text-canvas text-xs font-semibold shrink-0"
                        >
                          Resolve
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Guardrailed AI Drafts */}
              <div className="bg-card border border-hairline rounded-xl p-5 space-y-3">
                <h2 className="font-display font-semibold text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pine" /> Guardrailed AI Drafts (Human Gate)
                </h2>
                <form onSubmit={createAiDraft} className="flex gap-2">
                  <input
                    value={draftPrompt}
                    onChange={(e) => setDraftPrompt(e.target.value)}
                    placeholder="Draft narrative summary..."
                    className="flex-1 h-9 px-3 rounded-lg border border-hairline bg-canvas text-sm"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-lg bg-pine text-canvas text-xs font-semibold"
                  >
                    Generate Draft
                  </button>
                </form>
                <div className="space-y-2">
                  {aiJobs.map((j) => (
                    <div key={j.id} className="p-3 rounded-lg border border-hairline bg-canvas space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="bg-ochre-soft text-ochre px-2 py-0.5 rounded-full">
                          AI-Assisted · {j.status}
                        </span>
                      </div>
                      <p className="text-sm">{j.outputDraft}</p>
                      {j.status === "PENDING_APPROVAL" && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => decideAiJob(j.id, "APPROVED")}
                            className="h-8 px-3 rounded bg-pine text-canvas text-xs font-semibold"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => decideAiJob(j.id, "REJECTED")}
                            className="h-8 px-3 rounded border border-hairline text-xs font-semibold"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  {aiJobs.length === 0 && (
                    <p className="text-xs text-muted flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> Enable AI Kill-Switch above to test draft creation.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
