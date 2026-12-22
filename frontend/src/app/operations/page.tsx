"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getSession } from "@/lib/api";

interface IncidentRow {
  id: string;
  severity: string;
  title: string;
  parentNoticeApproved: boolean;
  status: string;
}

interface RouteRow {
  id: string;
  routeCode: string;
  name: string;
  delayMinutes: number;
  delayReason: string;
}

export default function OperationsPage() {
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [routes, setRoutes] = useState<RouteRow[]>([]);
  const [incTitle, setIncTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [inc, tr] = await Promise.all([
        apiFetch<IncidentRow[]>("/incidents"),
        apiFetch<{ routes: RouteRow[] }>("/operations/routes"),
      ]);
      setIncidents(inc);
      setRoutes(tr.routes || []);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const reportIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    const meta = getSession()?.bootstrapMeta;
    await apiFetch("/incidents", {
      method: "POST",
      body: JSON.stringify({
        campusId: meta?.campusId,
        studentId: meta?.sampleStudentId,
        category: "MEDICAL",
        severity: "CRITICAL",
        title: incTitle || "Playground Fall — Nurse Check",
        description: "Logged from Operations & Safety console.",
      }),
    });
    setIncTitle("");
    setMsg("CRITICAL incident logged -> 2h Principal task created; parent notice held for approval.");
    load();
  };

  const approveParentNotice = async (id: string) => {
    await apiFetch(`/incidents/${id}/approve-parent-notice`, { method: "POST" });
    setMsg("Parent notice approved and dispatched!");
    load();
  };

  const reportDelay = async (routeId: string) => {
    await apiFetch(`/operations/routes/${routeId}/delay`, {
      method: "POST",
      body: JSON.stringify({ delayMinutes: 20, reason: "Heavy rain traffic" }),
    });
    setMsg("Route delay logged -> Targeted ETA alert sent to guardians on this route + 4h Ops task.");
    load();
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Campus Safety, Incidents &amp; Transport</h1>
          <p className="text-sm text-muted">
            Safeguarding incident gating (no unapproved parent alerts) &amp; route-scoped bus delay notifications.
          </p>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
        {msg && <div className="p-3 rounded-lg bg-pine-soft text-pine text-sm">{msg}</div>}

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-card border border-hairline rounded-xl p-5 space-y-4">
            <h2 className="font-display font-semibold text-base">Safeguarding Incidents</h2>
            <form onSubmit={reportIncident} className="flex gap-2">
              <input
                required
                value={incTitle}
                onChange={(e) => setIncTitle(e.target.value)}
                placeholder="Incident summary..."
                className="flex-1 h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm"
              />
              <button type="submit" className="h-10 px-4 rounded-lg bg-red-700 text-white text-xs font-semibold">
                Log CRITICAL
              </button>
            </form>
            <div className="space-y-2">
              {incidents.map((inc) => (
                <div key={inc.id} className="p-3 rounded-lg bg-canvas border border-hairline flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono font-bold text-red-700">{inc.severity}</div>
                    <div className="text-sm font-medium">{inc.title}</div>
                  </div>
                  {!inc.parentNoticeApproved ? (
                    <button
                      type="button"
                      onClick={() => approveParentNotice(inc.id)}
                      className="h-8 px-3 rounded bg-pine text-canvas text-xs font-semibold shrink-0"
                    >
                      Approve Parent Notice
                    </button>
                  ) : (
                    <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-pine-soft text-pine">
                      Parent Notified
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-hairline rounded-xl p-5 space-y-4">
            <h2 className="font-display font-semibold text-base">Transport Routes</h2>
            <div className="space-y-2">
              {routes.map((r) => (
                <div key={r.id} className="p-3 rounded-lg bg-canvas border border-hairline flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm">
                      {r.routeCode} — {r.name}
                    </div>
                    <div className="text-xs text-muted">
                      {r.delayMinutes > 0 ? `Delayed ${r.delayMinutes} min (${r.delayReason})` : "On schedule"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => reportDelay(r.id)}
                    className="h-8 px-3 rounded border border-ochre text-ochre text-xs font-semibold shrink-0 hover:bg-ochre-soft"
                  >
                    Report 20m Delay
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
