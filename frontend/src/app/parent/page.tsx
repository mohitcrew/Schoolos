"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

interface NotificationItem {
  id: string;
  bucket: string;
  channel: string;
  title: string;
  body: string;
  createdAt: string;
}

interface ReportCard {
  id: string;
  termName: string;
  totalPercentage: number;
  narrativeDraft: string;
  status: string;
}

export default function ParentPortalPage() {
  const [buckets, setBuckets] = useState<{
    actionRequired: NotificationItem[];
    informational: NotificationItem[];
    completed: NotificationItem[];
  }>({ actionRequired: [], informational: [], completed: [] });
  const [reportCards, setReportCards] = useState<ReportCard[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [notifs, rcs] = await Promise.all([
          apiFetch<{
            actionRequired: NotificationItem[];
            informational: NotificationItem[];
            completed: NotificationItem[];
          }>("/communication/notifications"),
          apiFetch<ReportCard[]>("/academics/report-cards"),
        ]);
        setBuckets(notifs);
        setReportCards(rcs);
      } catch (err) {
        setError((err as Error).message);
      }
    };
    load();
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Parent Command Center (3-Bucket Triage)</h1>
          <p className="text-sm text-muted">
            Actionable items separated from informational updates and completed receipts.
          </p>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

        <div className="grid lg:grid-cols-3 gap-5">
          <div className="bg-card border border-hairline rounded-xl p-4 space-y-3">
            <h2 className="font-display font-semibold text-sm flex items-center gap-2 text-ochre">
              <AlertCircle className="w-4 h-4" /> Action Required ({buckets.actionRequired.length})
            </h2>
            {buckets.actionRequired.map((n) => (
              <div key={n.id} className="p-3 rounded-lg bg-ochre-soft/50 border border-ochre/20 text-xs space-y-1">
                <div className="font-semibold text-ink">{n.title}</div>
                <div className="text-muted">{n.body}</div>
              </div>
            ))}
            {buckets.actionRequired.length === 0 && <p className="text-xs text-muted">All caught up!</p>}
          </div>

          <div className="bg-card border border-hairline rounded-xl p-4 space-y-3">
            <h2 className="font-display font-semibold text-sm flex items-center gap-2 text-pine">
              <Info className="w-4 h-4" /> Informational ({buckets.informational.length})
            </h2>
            {buckets.informational.map((n) => (
              <div key={n.id} className="p-3 rounded-lg bg-canvas border border-hairline text-xs space-y-1">
                <div className="font-semibold text-ink">{n.title}</div>
                <div className="text-muted">{n.body}</div>
              </div>
            ))}
            {buckets.informational.length === 0 && <p className="text-xs text-muted">No updates yet.</p>}
          </div>

          <div className="bg-card border border-hairline rounded-xl p-4 space-y-3">
            <h2 className="font-display font-semibold text-sm flex items-center gap-2 text-pine">
              <CheckCircle2 className="w-4 h-4" /> Completed ({buckets.completed.length})
            </h2>
            {buckets.completed.map((n) => (
              <div key={n.id} className="p-3 rounded-lg bg-pine-soft/60 border border-pine/20 text-xs space-y-1">
                <div className="font-semibold text-ink">{n.title}</div>
                <div className="text-muted">{n.body}</div>
              </div>
            ))}
            {buckets.completed.length === 0 && <p className="text-xs text-muted">No completed receipts.</p>}
          </div>
        </div>

        <div className="bg-card border border-hairline rounded-xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-base">Published Report Cards</h2>
          {reportCards.length === 0 ? (
            <p className="text-sm text-muted">No published report cards yet (drafts remain hidden until Principal approval).</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {reportCards.map((rc) => (
                <div key={rc.id} className="p-4 rounded-lg border border-hairline bg-canvas space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">{rc.termName}</span>
                    <span className="font-mono text-sm font-bold text-pine tabular-nums">{rc.totalPercentage}%</span>
                  </div>
                  <p className="text-xs text-muted">{rc.narrativeDraft}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
