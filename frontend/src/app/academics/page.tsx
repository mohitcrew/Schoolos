"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch, getSession } from "@/lib/api";

interface AssignmentRow {
  id: string;
  title: string;
  dueAt: string;
  maxMarks: number;
}

interface ReportCardRow {
  id: string;
  termName: string;
  totalPercentage: number;
  narrativeDraft: string;
  status: string;
}

export default function AcademicsPage() {
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [reportCards, setReportCards] = useState<ReportCardRow[]>([]);
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [a, rc] = await Promise.all([
        apiFetch<AssignmentRow[]>("/academics/assignments"),
        apiFetch<ReportCardRow[]>("/academics/report-cards"),
      ]);
      setAssignments(a);
      setReportCards(rc);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const meta = getSession()?.bootstrapMeta;
    if (!meta) return;
    await apiFetch("/academics/assignments", {
      method: "POST",
      body: JSON.stringify({
        sectionId: meta.sectionId,
        subjectId: meta.subjectId,
        title,
        maxMarks: 20,
      }),
    });
    setTitle("");
    setMsg("Homework assigned to section.");
    load();
  };

  const createReportCardDraft = async () => {
    const meta = getSession()?.bootstrapMeta;
    if (!meta) return;
    await apiFetch("/academics/report-cards", {
      method: "POST",
      body: JSON.stringify({
        studentId: meta.sampleStudentId,
        academicYearId: meta.academicYearId,
        termName: "Term 1",
        totalPercentage: 92.5,
        narrativeDraft: "Consistent analytical growth across Mathematics and Science.",
        aiAssisted: false,
      }),
    });
    setMsg("Report card draft created (hidden from parents until Principal publishes).");
    load();
  };

  const publishReportCard = async (id: string) => {
    try {
      await apiFetch(`/academics/report-cards/${id}/publish`, { method: "POST" });
      setMsg("Report card published to Parent & Student portals!");
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Academics, Homework &amp; Report Cards</h1>
          <p className="text-sm text-muted">
            Assign homework, track late submissions, and gate report-card publication on Principal sign-off.
          </p>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
        {msg && <div className="p-3 rounded-lg bg-pine-soft text-pine text-sm">{msg}</div>}

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-card border border-hairline rounded-xl p-5 space-y-4">
            <h2 className="font-display font-semibold text-base">Homework Assignments</h2>
            <form onSubmit={createAssignment} className="flex gap-2">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="New homework title..."
                className="flex-1 h-10 px-3 rounded-lg border border-hairline bg-canvas text-sm"
              />
              <button type="submit" className="h-10 px-4 rounded-lg bg-pine text-canvas text-xs font-semibold">
                Assign
              </button>
            </form>
            <div className="space-y-2">
              {assignments.map((a) => (
                <div key={a.id} className="p-3 rounded-lg bg-canvas border border-hairline flex justify-between text-sm">
                  <span className="font-medium">{a.title}</span>
                  <span className="font-mono text-xs text-muted">{a.maxMarks} marks</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-hairline rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base">Report Cards</h2>
              <button
                type="button"
                onClick={createReportCardDraft}
                className="h-8 px-3 rounded-lg border border-hairline text-xs font-semibold hover:bg-subtle"
              >
                + Generate Draft
              </button>
            </div>
            <div className="space-y-2">
              {reportCards.map((rc) => (
                <div key={rc.id} className="p-3 rounded-lg bg-canvas border border-hairline flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm">
                      {rc.termName} · <span className="font-mono text-pine">{rc.totalPercentage}%</span>
                    </div>
                    <div className="text-xs text-muted">{rc.narrativeDraft}</div>
                  </div>
                  {rc.status === "DRAFT" ? (
                    <button
                      type="button"
                      onClick={() => publishReportCard(rc.id)}
                      className="h-8 px-3 rounded bg-pine text-canvas text-xs font-semibold shrink-0"
                    >
                      Publish
                    </button>
                  ) : (
                    <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-pine-soft text-pine">
                      PUBLISHED
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
