"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { apiFetch, saveSession } from "@/lib/api";

export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enqMsg, setEnqMsg] = useState("");
  const [enqForm, setEnqForm] = useState({
    tenantCode: "",
    parentName: "",
    studentName: "",
    phone: "",
    gradeInterest: "Grade 8",
  });

  const handleBootstrap = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{
        tenantId: string;
        tenantCode: string;
        schoolId: string;
        campusId: string;
        academicYearId: string;
        gradeId: string;
        sectionId: string;
        subjectId: string;
        feePlanId: string;
        sampleStudentId: string;
        sampleStaffId: string;
        sampleRouteId: string;
        principalToken: string;
        accounts: Record<string, string>;
      }>("/auth/bootstrap", { method: "POST", body: JSON.stringify({}) });

      saveSession({
        token: data.principalToken,
        tenantId: data.tenantId,
        tenantCode: data.tenantCode,
        userId: "bootstrap-principal",
        activeRole: "PRINCIPAL",
        activeCampusId: data.campusId,
        roles: ["PRINCIPAL", "OWNER", "IT_ADMIN", "ACADEMIC_COORDINATOR"],
        bootstrapMeta: {
          schoolId: data.schoolId,
          campusId: data.campusId,
          academicYearId: data.academicYearId,
          gradeId: data.gradeId,
          sectionId: data.sectionId,
          subjectId: data.subjectId,
          feePlanId: data.feePlanId,
          sampleStudentId: data.sampleStudentId,
          sampleStaffId: data.sampleStaffId,
          sampleRouteId: data.sampleRouteId,
          accounts: data.accounts,
        },
      });
      setEnqForm((f) => ({ ...f, tenantCode: data.tenantCode }));
      router.push("/leadership/today");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublicEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqMsg("");
    try {
      const res = await apiFetch<{ duplicate: boolean; lead: { id: string } }>("/admissions/public/enquiry", {
        method: "POST",
        body: JSON.stringify(enqForm),
      });
      setEnqMsg(
        res.duplicate
          ? "Duplicate enquiry detected for this phone & grade — linked to existing lead."
          : `Enquiry captured! Lead ID: ${res.lead.id.slice(0, 8)}`
      );
    } catch (err) {
      setEnqMsg((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-hairline bg-card/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-md bg-pine text-canvas flex items-center justify-center font-mono text-xs font-bold">
              SOS
            </span>
            <span className="font-display font-semibold text-base">School Operating System</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-pine hover:underline">
              OTP Sign-In
            </Link>
            <button
              type="button"
              onClick={handleBootstrap}
              disabled={loading}
              className="h-9 px-4 rounded-lg bg-pine text-canvas text-sm font-semibold hover:bg-pine-hover disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? "Provisioning..." : "Launch Demo School"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-12 space-y-12">
        <section className="bg-card border border-hairline rounded-2xl p-8 lg:p-10 grid lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pine-soft text-pine font-mono text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Event-Driven K-12 School OS
            </span>
            <h1 className="font-display text-3xl lg:text-4xl font-bold tracking-tight leading-tight">
              One Student, One Record &rarr; One Event, Many Coordinated Outcomes.
            </h1>
            <p className="text-muted text-base">
              Built for Indian K-12 schools: &lt;60s offline-first roll call, instant parent WhatsApp/Push triage,
              append-only fee ledger with Maker-Checker refunds, 48h admissions SLA, and &lt;30s Leadership Today view.
            </p>
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                {error}
              </div>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleBootstrap}
                disabled={loading}
                className="h-11 px-5 rounded-lg bg-pine text-canvas font-semibold text-sm hover:bg-pine-hover inline-flex items-center gap-2"
              >
                {loading ? "Creating Tenant..." : "1-Click Demo Bootstrap"}
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                href="/login"
                className="h-11 px-5 rounded-lg border border-hairline bg-canvas font-semibold text-sm inline-flex items-center hover:bg-subtle"
              >
                Sign In with School Code
              </Link>
            </div>
          </div>

          <div className="bg-subtle/60 border border-hairline rounded-xl p-6 space-y-3">
            <h2 className="font-display font-semibold text-lg">Public Admissions Enquiry</h2>
            <p className="text-xs text-muted">
              Test public lead capture &amp; duplicate detection against any active tenant code.
            </p>
            <form onSubmit={handlePublicEnquiry} className="space-y-3">
              <input
                required
                placeholder="Tenant Code (e.g. OAKRIDGE-...)"
                value={enqForm.tenantCode}
                onChange={(e) => setEnqForm({ ...enqForm, tenantCode: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-hairline bg-card text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Parent Name"
                  value={enqForm.parentName}
                  onChange={(e) => setEnqForm({ ...enqForm, parentName: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-hairline bg-card text-sm"
                />
                <input
                  required
                  placeholder="Student Name"
                  value={enqForm.studentName}
                  onChange={(e) => setEnqForm({ ...enqForm, studentName: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-hairline bg-card text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Phone (+91...)"
                  value={enqForm.phone}
                  onChange={(e) => setEnqForm({ ...enqForm, phone: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-hairline bg-card text-sm"
                />
                <input
                  required
                  placeholder="Grade Interest"
                  value={enqForm.gradeInterest}
                  onChange={(e) => setEnqForm({ ...enqForm, gradeInterest: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-hairline bg-card text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-lg bg-pine text-canvas text-sm font-semibold hover:bg-pine-hover"
              >
                Submit Public Enquiry
              </button>
              {enqMsg && (
                <div className="p-2.5 rounded-lg bg-pine-soft text-pine text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{enqMsg}</span>
                </div>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
