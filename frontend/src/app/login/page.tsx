"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck } from "lucide-react";
import { apiFetch, getSession, saveSession } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const existing = typeof window !== "undefined" ? getSession() : null;
  const [tenantCode, setTenantCode] = useState(existing?.tenantCode || "");
  const [identifier, setIdentifier] = useState("+919000000001");
  const [otpCode, setOtpCode] = useState("123456");
  const [role, setRole] = useState("PRINCIPAL");
  const [otpSent, setOtpSent] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await apiFetch<{ devOtp?: string }>("/auth/otp/request", {
        method: "POST",
        body: JSON.stringify({ tenantCode, identifier }),
      });
      setOtpSent(true);
      setMsg(res.devOtp ? `OTP sent (Dev OTP: ${res.devOtp})` : "OTP sent to your registered phone/email.");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const data = await apiFetch<{
        token: string;
        tenantId: string;
        tenantCode: string;
        userId: string;
        activeRole: string;
        activeCampusId: string;
        roles: string[];
      }>("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ tenantCode, identifier, otpCode, role }),
      });
      saveSession({
        ...data,
        bootstrapMeta: existing?.bootstrapMeta,
      });
      if (data.activeRole === "PARENT") router.push("/parent");
      else if (data.activeRole === "TEACHER") router.push("/teacher/attendance");
      else if (data.activeRole === "ACCOUNTANT") router.push("/finance");
      else if (data.activeRole === "ADMISSIONS_COUNSELOR") router.push("/admissions");
      else router.push("/leadership/today");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-hairline rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-pine text-canvas flex items-center justify-center font-mono text-sm font-bold">
            SOS
          </div>
          <div>
            <h1 className="font-display font-bold text-lg">Passwordless Sign-In</h1>
            <p className="text-xs text-muted">Enter your school code and mobile/email</p>
          </div>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs">{error}</div>}
        {msg && <div className="p-3 rounded-lg bg-pine-soft text-pine text-xs font-medium">{msg}</div>}

        <form onSubmit={otpSent ? verifyOtp : requestOtp} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-muted mb-1">School Tenant Code</label>
            <input
              required
              value={tenantCode}
              onChange={(e) => setTenantCode(e.target.value)}
              placeholder="e.g. OAKRIDGE-XXXXXX"
              className="w-full h-11 px-3 rounded-lg border border-hairline bg-canvas text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Phone or Email</label>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-hairline bg-canvas text-sm"
            />
          </div>
          {otpSent && (
            <>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">OTP Code</label>
                <input
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-hairline bg-canvas text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Workspace Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-hairline bg-canvas text-sm font-mono"
                >
                  <option value="PRINCIPAL">PRINCIPAL</option>
                  <option value="TEACHER">TEACHER</option>
                  <option value="PARENT">PARENT</option>
                  <option value="ACCOUNTANT">ACCOUNTANT</option>
                  <option value="ADMISSIONS_COUNSELOR">ADMISSIONS_COUNSELOR</option>
                  <option value="OPERATIONS">OPERATIONS</option>
                </select>
              </div>
            </>
          )}
          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-pine text-canvas font-semibold text-sm hover:bg-pine-hover inline-flex items-center justify-center gap-2"
          >
            {otpSent ? <ShieldCheck className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
            {otpSent ? "Verify & Enter Workspace" : "Request OTP"}
          </button>
        </form>

        <div className="pt-3 border-t border-hairline text-xs text-muted space-y-1">
          <div className="font-semibold text-ink">Demo Quick Accounts (OTP: 123456)</div>
          <div>Principal: <code>+919000000001</code> · Teacher: <code>+919000000002</code></div>
          <div>Accountant: <code>+919000000003</code> · Parent: <code>+919000000006</code></div>
        </div>
      </div>
    </div>
  );
}
