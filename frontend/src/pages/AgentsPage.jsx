import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Check, X, ShieldCheck } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const STATUS_TABS = ['ALL', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'];

export default function AgentsPage() {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});
  const [error, setError] = useState('');

  const loadDrafts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/agents/drafts', { params: { status: statusFilter } });
      setDrafts(data.drafts);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadDrafts();
  }, [loadDrafts]);

  const handleDecision = async (draftId, decision) => {
    setError('');
    try {
      await api.post(`/agents/drafts/${draftId}/decide`, {
        decision,
        decisionNote: notes[draftId] || '',
      });
      await loadDrafts();
    } catch (err) {
      setError(err.response?.data?.message || 'Action not permitted');
    }
  };

  const handleBriefing = async () => {
    setError('');
    try {
      await api.post('/agents/briefing');
      await loadDrafts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate briefing');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Policy-Gated Human-in-the-Loop (HITL)
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            Agentic Operations Desk
          </h1>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            type="button"
            onClick={handleBriefing}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            Run Executive Briefing Agent
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-nowrap overflow-x-auto pb-1 lg:flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? 'bg-brand-accent text-white'
                  : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading agent drafts...
          </div>
        ) : drafts.length === 0 ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/60">
            No agent drafts in this queue.
          </div>
        ) : (
          drafts.map((d) => {
            const isPending = d.status === 'PENDING_APPROVAL';
            return (
              <div
                key={d._id}
                className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-5 sm:p-7 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                      {d.agentName}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                        d.severity === 'HIGH'
                          ? 'bg-red-100 text-red-700'
                          : d.severity === 'MEDIUM'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-surface-tint text-brand-dark/70'
                      }`}
                    >
                      {d.severity}
                    </span>
                    <span className="text-[11px] font-mono text-brand-dark/45">
                      {d.triggerEvent}
                    </span>
                  </div>

                  <span
                    className={`self-start sm:self-auto rounded-full px-3 py-1 text-[10px] font-mono font-bold ${
                      d.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : d.status === 'REJECTED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-brand-dark">
                    {d.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-brand-dark/70">{d.summary}</p>
                </div>

                {/* Dark Obsidian Draft / Provenance Block (AtoZenius Section 5E) */}
                <div className="rounded-2xl bg-surface-obsidian p-4 sm:p-5 text-white border border-white/15">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui mb-2">
                    Proposed Action / Draft Output
                  </div>
                  <pre className="overflow-x-auto whitespace-pre sm:whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/90">
                    {d.draftContent}
                  </pre>
                  {d.citations?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/15 flex flex-wrap gap-2">
                      {d.citations.map((c, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-mono text-accent-dark-ui"
                        >
                          {c.sourceType}: {c.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* HITL Approval Controls */}
                {isPending ? (
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={notes[d._id] || ''}
                      onChange={(e) => setNotes({ ...notes, [d._id]: e.target.value })}
                      placeholder="Optional approval/rejection audit note..."
                      className="w-full sm:flex-1 min-w-0 rounded-full border border-brand-dark/12 bg-brand-cream px-4 py-2 text-xs text-brand-dark focus:outline-none focus:border-brand-accent"
                    />
                    <div className="grid grid-cols-2 sm:flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDecision(d._id, 'APPROVED')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecision(d._id, 'REJECTED')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-600/25 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-brand-dark/60 pt-1">
                    <ShieldCheck className="h-4 w-4 text-brand-accent shrink-0" />
                    <span>
                      Decided by <strong>{d.approvedBy?.name || 'Admin'}</strong>
                      {d.decisionNote ? ` · "${d.decisionNote}"` : ''}
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
