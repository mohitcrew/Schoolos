"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { Lock, Upload } from "lucide-react";

interface StudentRow {
  id: string;
  admissionNo: string;
  fullName: string;
  status: string;
  houseName: string;
  healthNotesRestricted: string;
  healthMasked: boolean;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [csvText, setCsvText] = useState("fullName,admissionNo,phone\nDiya Reddy,ADM-2026-099,+919876543210");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setStudents(await apiFetch<StudentRow[]>("/students"));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const importCsv = async () => {
    setError("");
    try {
      const res = await apiFetch<{ imported: number }>("/students/import-csv", {
        method: "POST",
        body: JSON.stringify({ csv: csvText }),
      });
      setMsg(`Imported ${res.imported} student(s) cleanly.`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Canonical Student 360 Directory</h1>
          <p className="text-sm text-muted">
            Health &amp; special-needs fields automatically redact for non-privileged roles.
          </p>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
        {msg && <div className="p-3 rounded-lg bg-pine-soft text-pine text-sm">{msg}</div>}

        <div className="bg-card border border-hairline rounded-xl p-4 space-y-2">
          <div className="text-xs font-mono font-semibold text-muted">Bulk CSV Student Import</div>
          <textarea
            rows={3}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-2.5 rounded-lg border border-hairline bg-canvas font-mono text-xs"
          />
          <button
            type="button"
            onClick={importCsv}
            className="h-9 px-4 rounded-lg bg-pine text-canvas text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" /> Import CSV
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {students.map((s) => (
            <div key={s.id} className="bg-card border border-hairline rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{s.fullName}</div>
                  <div className="text-xs font-mono text-muted">
                    {s.admissionNo} · {s.houseName || "No House"}
                  </div>
                </div>
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-pine-soft text-pine">
                  {s.status}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-canvas border border-hairline text-xs flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-ochre shrink-0" />
                <span>
                  <strong>Health Notes:</strong> {s.healthNotesRestricted || "None"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
