import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, CalendarCheck, IndianRupee, Sparkles, AlertTriangle, ArrowUpRight } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage({ onNavigate }) {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [briefingMsg, setBriefingMsg] = useState('');

  const loadSummary = async () => {
    try {
      const { data } = await api.get('/dashboard/summary');
      setSummary(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const handleGenerateBriefing = async () => {
    setBriefingLoading(true);
    setBriefingMsg('');
    try {
      await api.post('/agents/briefing');
      setBriefingMsg('Executive Briefing draft generated and queued in Agent Desk.');
      await loadSummary();
    } catch (err) {
      setBriefingMsg(err.response?.data?.message || 'Failed to generate briefing');
    } finally {
      setBriefingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-xs font-mono uppercase tracking-wider text-brand-dark/50">
        Loading campus telemetry...
      </div>
    );
  }

  const stages = [
    { key: 'PRIMARY', label: 'Primary (Classes 1–5)', count: summary?.stageCounts?.PRIMARY || 0, color: 'bg-blue-sky' },
    { key: 'MIDDLE', label: 'Middle (Classes 6–8)', count: summary?.stageCounts?.MIDDLE || 0, color: 'bg-blue-cerulean' },
    { key: 'HIGH', label: 'High School (Classes 9–10)', count: summary?.stageCounts?.HIGH || 0, color: 'bg-blue-rich' },
    { key: 'INTERMEDIATE', label: 'Intermediate (Classes 11–12)', count: summary?.stageCounts?.INTERMEDIATE || 0, color: 'bg-brand-accent' },
  ];

  const total = Math.max(1, summary?.totalStudents || 1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Today · {summary?.date} · {user?.campus}
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            {user?.role === 'PARENT' ? 'Family Overview' : 'Campus Command Desk'}
          </h1>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            type="button"
            disabled={briefingLoading}
            onClick={handleGenerateBriefing}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-blue-rich disabled:opacity-60 shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {briefingLoading ? 'Synthesizing...' : 'Generate Executive Briefing'}
          </button>
        )}
      </div>

      {briefingMsg && (
        <div className="rounded-2xl border border-brand-accent/20 bg-accent-soft px-4 py-3 text-xs font-medium text-brand-accent flex items-center justify-between gap-3">
          <span>{briefingMsg}</span>
          <button
            type="button"
            onClick={() => onNavigate('agents')}
            className="font-bold underline shrink-0"
          >
            Open Agent Desk
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              {user?.role === 'PARENT' ? 'Linked Children' : 'Enrolled Students'}
            </span>
            <Users className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {summary?.totalStudents ?? 0}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-brand-dark/60">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>{summary?.atRiskCount ?? 0} flagged AT_RISK</span>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Today’s Attendance
            </span>
            <CalendarCheck className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {summary?.attendance?.rate !== null ? `${summary.attendance.rate}%` : '—'}
          </div>
          <div className="mt-1 text-xs text-brand-dark/60">
            {summary?.attendance?.presentToday ?? 0} of {summary?.attendance?.markedToday ?? 0} marked
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Fee Collection
            </span>
            <IndianRupee className="h-4 w-4 text-brand-accent" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {summary?.finance?.collectionRate ?? 100}%
          </div>
          <div className="mt-1 text-xs text-brand-dark/60">
            ₹{(summary?.finance?.overdueAmount ?? 0).toLocaleString('en-IN')} open balance
          </div>
        </div>

        <div className="rounded-[1.5rem] bg-surface-obsidian p-5 text-white border border-white/15">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
              HITL Agent Queue
            </span>
            <Sparkles className="h-4 w-4 text-accent-dark-ui" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight">
            {user?.role === 'PARENT' ? 'Active' : summary?.pendingDraftsCount ?? 0}
          </div>
          <button
            type="button"
            onClick={() => onNavigate(user?.role === 'PARENT' ? 'fees' : 'agents')}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent-dark-ui hover:underline"
          >
            {user?.role === 'PARENT' ? 'View Fee Invoices' : 'Review Pending Drafts'}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Class 1-12 Stage Distribution */}
      <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Canonical Academic Graph
            </div>
            <h2 className="text-xl font-bold tracking-tight text-brand-dark">
              Enrollment by Stage (Primary to Intermediate)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="self-start sm:self-auto rounded-full border border-brand-dark/12 px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent"
          >
            Open Student 360
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stages.map((st) => {
            const pct = Math.round((st.count / total) * 100);
            return (
              <div key={st.key} className="rounded-2xl bg-surface-tint p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-brand-dark">
                  <span>{st.label}</span>
                  <span className="font-mono text-brand-accent">
                    {st.count} ({pct}%)
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full rounded-full bg-white overflow-hidden">
                  <div
                    className={`h-full rounded-full ${st.color} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
