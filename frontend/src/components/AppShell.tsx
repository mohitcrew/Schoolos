"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BookOpen,
  Bus,
  CheckSquare,
  CreditCard,
  Home,
  LogOut,
  Search,
  ShieldAlert,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { apiFetch, clearSession, getOfflineQueue, getSession, saveSession, SessionState } from "@/lib/api";

const NAV_ITEMS = [
  { href: "/leadership/today", label: "Today", icon: Activity },
  { href: "/teacher/attendance", label: "Attendance", icon: CheckSquare },
  { href: "/students", label: "Students", icon: Users },
  { href: "/admissions", label: "Admissions", icon: UserPlus },
  { href: "/finance", label: "Finance", icon: CreditCard },
  { href: "/academics", label: "Academics", icon: BookOpen },
  { href: "/operations", label: "Ops & Bus", icon: Bus },
  { href: "/parent", label: "Parent View", icon: Home },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [offlineCount, setOfflineCount] = useState(0);
  const [online, setOnline] = useState(true);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  useEffect(() => {
    setSession(getSession());
    setOfflineCount(getOfflineQueue().length);
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pathname]);

  const handleRoleSwitch = async (newRole: string) => {
    if (!session) return;
    try {
      const data = await apiFetch<{ token: string; activeRole: string; activeCampusId: string }>(
        "/auth/switch-role",
        { method: "POST", body: JSON.stringify({ role: newRole }) }
      );
      const updated = { ...session, token: data.token, activeRole: data.activeRole };
      saveSession(updated);
      setSession(updated);
      window.location.reload();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleLogout = () => {
    clearSession();
    router.push("/login");
  };

  const filteredNav = NAV_ITEMS.filter((i) =>
    i.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Rail */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-card border-r border-hairline">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-hairline">
          <div className="w-8 h-8 rounded-md bg-pine text-canvas flex items-center justify-center font-mono text-xs font-bold">
            SOS
          </div>
          <div>
            <div className="font-display font-semibold text-sm leading-tight">School OS</div>
            <div className="text-[11px] font-mono text-muted">
              {session?.tenantCode || "Not Signed In"}
            </div>
          </div>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="w-full h-9 px-3 rounded-md border border-hairline bg-subtle/60 text-xs text-muted flex items-center justify-between hover:bg-subtle"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" /> Quick Jump
            </span>
            <kbd className="font-mono text-[10px] bg-card px-1.5 py-0.5 rounded border border-hairline">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-pine-soft text-pine font-semibold"
                    : "text-ink hover:bg-subtle"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-hairline space-y-2">
          {session?.roles && session.roles.length > 1 && (
            <select
              aria-label="Switch Role"
              value={session.activeRole}
              onChange={(e) => handleRoleSwitch(e.target.value)}
              className="w-full h-9 px-2.5 rounded-md border border-hairline bg-canvas text-xs font-mono"
            >
              {session.roles.map((r) => (
                <option key={r} value={r}>
                  Role: {r}
                </option>
              ))}
            </select>
          )}
          <div className="flex items-center justify-between text-xs text-muted px-1">
            <span className="font-mono truncate">{session?.activeRole || "GUEST"}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-ochre hover:underline"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-20 lg:pb-8">
        {/* Top Context Bar */}
        <header className="no-print sticky top-0 z-30 h-14 bg-canvas/95 backdrop-blur border-b border-hairline px-4 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="w-7 h-7 rounded bg-pine text-canvas flex items-center justify-center font-mono text-[11px] font-bold">
              SOS
            </span>
            <span className="font-display font-semibold text-sm">
              {session?.tenantCode || "School OS"}
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-xs text-muted">
            <ShieldAlert className="w-3.5 h-3.5 text-pine" />
            <span>Active Role:</span>
            <span className="font-mono font-semibold text-pine bg-pine-soft px-2 py-0.5 rounded-full">
              {session?.activeRole || "GUEST"}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono ${
                online ? "bg-pine-soft text-pine" : "bg-ochre-soft text-ochre"
              }`}
            >
              {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {online ? "Online" : "Offline"}
              {offlineCount > 0 && ` (${offlineCount} queued)`}
            </span>
            {!session && (
              <Link
                href="/login"
                className="h-8 px-3 rounded-md bg-pine text-canvas text-xs font-semibold inline-flex items-center"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Nav (<= 5 tabs per PRD) */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-card border-t border-hairline grid grid-cols-5">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium min-h-[44px] ${
                active ? "text-pine font-semibold" : "text-muted"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Cmd+K Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 flex items-start justify-center pt-24 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-card border border-hairline rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-hairline flex items-center gap-2">
              <Search className="w-4 h-4 text-muted" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to workspace..."
                className="w-full text-sm bg-transparent outline-none"
              />
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {filteredNav.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setCmdOpen(false);
                    router.push(item.href);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-subtle flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-muted">{item.href}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
