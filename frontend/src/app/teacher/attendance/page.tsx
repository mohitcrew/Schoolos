"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import {
  apiFetch,
  clearOfflineQueue,
  enqueueOfflineAttendance,
  getOfflineQueue,
  getSession,
  OfflineAttendanceEvent,
} from "@/lib/api";
import { CheckCircle2, CloudOff, RefreshCw, ShieldAlert } from "lucide-react";

interface StudentRow {
  id: string;
  fullName: string;
  admissionNo: string;
  enrollments: Array<{ sectionId: string }>;
}

interface ConflictRow {
  id: string;
  resolution: string;
  details: string;
  createdAt: string;
}

export default function TeacherAttendancePage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [queue, setQueue] = useState<OfflineAttendanceEvent[]>([]);
  const [conflicts, setConflicts] = useState<ConflictRow[]>([]);
  const [syncState, setSyncState] = useState<"IDLE" | "SAVED_OFFLINE" | "SYNCING" | "SYNCED">("IDLE");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [st, cf] = await Promise.all([
        apiFetch<StudentRow[]>("/students"),
        apiFetch<ConflictRow[]>("/attendance/conflicts"),
      ]);
      setStudents(st);
      setConflicts(cf);
      setQueue(getOfflineQueue());
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markStatus = (st: StudentRow, status: string) => {
    const session = getSession();
    const sectionId = st.enrollments?.[0]?.sectionId || session?.bootstrapMeta?.sectionId || "";
    const event: OfflineAttendanceEvent = {
      studentId: st.id,
      studentName: st.fullName,
      sectionId,
      attendanceDate: date,
      sessionType: "MORNING",
      status,
      clientEventId: `att-${st.id}-${date}-${Date.now()}`,
      clientUpdatedAt: new Date().toISOString(),
    };
    const next = enqueueOfflineAttendance(event);
    setQueue([...next]);
    setSyncState("SAVED_OFFLINE");
  };

  const syncBatch = async () => {
    if (queue.length === 0) return;
    setSyncState("SYNCING");
    setError("");
    try {
      await apiFetch("/attendance/sync-batch", {
        method: "POST",
        body: JSON.stringify({ events: queue }),
      });
      clearOfflineQueue();
      setQueue([]);
      setSyncState("SYNCED");
      load();
    } catch (err) {
      setError((err as Error).message);
      setSyncState("SAVED_OFFLINE");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Fast Roll Call (Offline-First)</h1>
            <p className="text-sm text-muted">
              1-tap attendance queued locally in <code>sos_offline_attendance_queue</code> and synced idempotently.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 px-3 rounded-lg border border-hairline bg-card text-sm font-mono"
            />
            <button
              type="button"
              onClick={syncBatch}
              disabled={queue.length === 0}
              className="h-10 px-4 rounded-lg bg-pine text-canvas text-sm font-semibold disabled:opacity-50 inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Sync Queue ({queue.length})
            </button>
          </div>
        </div>

        {/* Explicit Offline Sync UX Banner */}
        {syncState !== "IDLE" && (
          <div
            className={`p-3 rounded-lg border text-sm flex items-center gap-2 ${
              syncState === "SYNCED"
                ? "bg-pine-soft border-pine/30 text-pine"
                : "bg-ochre-soft border-ochre/30 text-ochre"
            }`}
          >
            {syncState === "SYNCED" ? <CheckCircle2 className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
            <span>
              {syncState === "SAVED_OFFLINE" && `Saved on device (${queue.length} pending). Click Sync Queue when ready.`}
              {syncState === "SYNCING" && "Syncing batch to server..."}
              {syncState === "SYNCED" && "All marks synced! Parent alerts & 10-day risk scores updated."}
            </span>
          </div>
        )}

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

        <div className="bg-card border border-hairline rounded-xl divide-y divide-hairline">
          {students.map((st) => {
            const queued = queue.find((q) => q.studentId === st.id);
            return (
              <div key={st.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm">{st.fullName}</div>
                  <div className="text-xs font-mono text-muted">{st.admissionNo}</div>
                </div>
                <div className="flex items-center gap-2">
                  {["PRESENT", "ABSENT", "LATE"].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => markStatus(st, status)}
                      className={`min-h-[44px] px-4 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                        queued?.status === status
                          ? status === "ABSENT"
                            ? "bg-red-700 text-white border-red-700"
                            : "bg-pine text-canvas border-pine"
                          : "bg-canvas border-hairline hover:bg-subtle"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sync Conflict Audit */}
        <div className="bg-card border border-hairline rounded-xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-ochre" /> Attendance Sync Conflict Audit
          </h2>
          {conflicts.length === 0 ? (
            <p className="text-sm text-muted">No sync conflicts recorded.</p>
          ) : (
            <div className="space-y-2">
              {conflicts.map((c) => (
                <div key={c.id} className="p-3 rounded-lg bg-canvas border border-hairline text-xs">
                  <div className="font-mono font-semibold text-ochre">{c.resolution}</div>
                  <div className="text-muted mt-0.5">{c.details}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
