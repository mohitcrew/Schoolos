import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Search, Download, Eye, X, RefreshCw } from 'lucide-react';
import api from '../lib/api';
import MinimalSelect from '../components/MinimalSelect';

const ROLE_OPTIONS = [
  { value: 'ALL', label: 'All Roles' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'TEACHER', label: 'Teacher' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'PARENT', label: 'Parent' },
  { value: 'STUDENT', label: 'Student' },
];

const MODULE_OPTIONS = [
  { value: 'ALL', label: 'All Modules' },
  { value: 'User', label: 'Account / Profile' },
  { value: 'FeeInvoice', label: 'Fees & Finance' },
  { value: 'CmsConfig', label: 'Website CMS' },
  { value: 'AgentDraft', label: 'Agent Approvals' },
  { value: 'Assignment', label: 'Assignments' },
  { value: 'Attendance', label: 'Attendance' },
];

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (roleFilter !== 'ALL') params.role = roleFilter;
      if (moduleFilter !== 'ALL') params.resourceType = moduleFilter;
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/audit', { params });
      setLogs(res.data.logs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load audit trail');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, moduleFilter, search]);

  useEffect(() => {
    document.title = 'Audit Logs | Principal / Admin | SchoolOS';
    loadLogs();
  }, [loadLogs]);

  const summary = useMemo(() => {
    return {
      total: logs.length,
      finance: logs.filter((l) => l.resourceType === 'FeeInvoice').length,
      cms: logs.filter((l) => l.resourceType === 'CmsConfig').length,
      agents: logs.filter((l) => l.resourceType === 'AgentDraft').length,
    };
  }, [logs]);

  const exportCsv = () => {
    if (!logs.length) return;
    const headers = ['Timestamp', 'ActorEmail', 'Role', 'Action', 'Module', 'ResourceID', 'Details'];
    const rows = logs.map((l) => [
      new Date(l.createdAt).toISOString(),
      l.actorEmail,
      l.actorRole,
      l.action,
      l.resourceType,
      l.resourceId || '',
      l.details || '',
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'schoolos-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className="space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            Read-Only Governance Trail
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            Audit &amp; Activity Logs
          </h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Review sensitive campus activities, financial updates, CMS changes, and agent approvals.
          </p>
        </div>

        <button
          type="button"
          disabled={!logs.length}
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50 self-start"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-dark/55">
            Recorded Activities
          </p>
          <p className="text-xl font-bold text-brand-dark mt-1">{summary.total}</p>
        </div>
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-dark/55">
            Financial Events
          </p>
          <p className="text-xl font-bold text-brand-dark mt-1">{summary.finance}</p>
        </div>
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-dark/55">
            CMS Updates
          </p>
          <p className="text-xl font-bold text-brand-dark mt-1">{summary.cms}</p>
        </div>
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-dark/55">
            Agent Decisions
          </p>
          <p className="text-xl font-bold text-brand-dark mt-1">{summary.agents}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4 grid sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-brand-dark/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, actor, details..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-xs text-brand-dark"
          />
        </div>
        <MinimalSelect value={roleFilter} onChange={setRoleFilter} options={ROLE_OPTIONS} />
        <MinimalSelect value={moduleFilter} onChange={setModuleFilter} options={MODULE_OPTIONS} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card divide-y divide-brand-dark/8">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-brand-dark/50">
            Loading audit trail...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-dark/60">
            No audit events match your filters.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log._id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-brand-dark">{log.action}</span>
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-mono text-brand-accent">
                      {log.actorRole}
                    </span>
                    <span className="text-[11px] text-brand-dark/55">{log.resourceType}</span>
                  </div>
                  <div className="text-xs text-brand-dark/70 mt-0.5">
                    {log.actorEmail} {log.details ? `— ${log.details}` : ''}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[11px] font-mono text-brand-dark/45">
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedLog(log)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand-dark/15 text-[11px] font-semibold text-brand-dark hover:bg-brand-cream"
                >
                  <Eye className="w-3 h-3" /> Inspect
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-accent">
                  AUDIT EVENT DETAIL (READ-ONLY)
                </p>
                <h3 className="text-lg font-bold text-brand-dark mt-0.5">{selectedLog.action}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg hover:bg-brand-cream text-brand-dark"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <dl className="bg-brand-cream/60 rounded-2xl p-4 text-xs space-y-2">
              <div className="flex justify-between">
                <dt className="text-brand-dark/60">Event ID</dt>
                <dd className="font-mono text-brand-dark">{selectedLog._id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brand-dark/60">Actor</dt>
                <dd className="font-semibold text-brand-dark">
                  {selectedLog.actorEmail} ({selectedLog.actorRole})
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brand-dark/60">Module / Resource</dt>
                <dd className="text-brand-dark">
                  {selectedLog.resourceType} {selectedLog.resourceId ? `(${selectedLog.resourceId})` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brand-dark/60">Timestamp</dt>
                <dd className="text-brand-dark">
                  {new Date(selectedLog.createdAt).toLocaleString('en-IN')}
                </dd>
              </div>
              {selectedLog.details && (
                <div className="pt-2 border-t border-brand-dark/10">
                  <dt className="text-brand-dark/60 mb-1">Details</dt>
                  <dd className="text-brand-dark">{selectedLog.details}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </motion.div>
  );
}
