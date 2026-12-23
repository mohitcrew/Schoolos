import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import api from '../lib/api';

const STATUS_TABS = ['ALL', 'NEW', 'COUNSELING', 'ENROLLED'];

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leads', { params: { status: statusFilter } });
      setLeads(data.leads);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const handleStatusChange = async (id, status) => {
    await api.patch(`/leads/${id}`, { status });
    await loadLeads();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-5">
      <div>
        <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
          Public Website Inquiries
        </div>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
          Admissions Leads
        </h1>
      </div>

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
              {tab}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading admissions inquiries...
          </div>
        ) : leads.length === 0 ? (
          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/60">
            No admissions inquiries in this stage.
          </div>
        ) : (
          leads.map((lead) => (
            <div
              key={lead._id}
              className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-bold text-brand-dark">{lead.studentName}</span>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-mono text-brand-accent">
                    Grade {lead.targetGrade}
                    {lead.stream && lead.stream !== 'NONE' ? ` · ${lead.stream}` : ''}
                  </span>
                </div>
                <div className="text-xs text-brand-dark/70">
                  Guardian: <strong>{lead.guardianName}</strong> · {lead.phone} ·{' '}
                  <span className="break-all">{lead.email}</span>
                </div>
                {lead.message && (
                  <div className="text-xs text-brand-dark/60 italic">“{lead.message}”</div>
                )}
              </div>

              <div className="grid grid-cols-3 sm:flex gap-2 shrink-0">
                {['NEW', 'COUNSELING', 'ENROLLED'].map((st) => {
                  const active = lead.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(lead._id, st)}
                      className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-colors ${
                        active
                          ? 'bg-brand-accent text-white'
                          : 'border border-brand-dark/12 text-brand-dark/70 hover:bg-surface-tint'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
