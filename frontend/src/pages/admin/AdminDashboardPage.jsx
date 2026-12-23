import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  GraduationCap,
  CreditCard,
  Bot,
  ShieldCheck,
  Globe,
  BarChart3,
  UserPlus,
  RefreshCw,
  ArrowRight,
  Clock,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/dashboard/admin-overview');
      setOverview(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load Campus Command Desk');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Campus Command Desk | Principal / Admin | SchoolOS';
    loadOverview();
  }, [loadOverview]);

  const initials = (user?.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const quickActions = [
    { label: 'Student 360', icon: GraduationCap, path: '/portal/admin/students' },
    { label: 'Campus Governance', icon: Building2, path: '/portal/admin/governance' },
    { label: 'Admissions Pipeline', icon: UserPlus, path: '/portal/admin/admissions' },
    { label: 'Website CMS', icon: Globe, path: '/portal/admin/cms' },
    { label: 'Fees & Finance', icon: CreditCard, path: '/portal/admin/fees' },
    { label: 'Agent Approvals', icon: Bot, path: '/portal/admin/agents' },
    { label: 'Audit Logs', icon: ShieldCheck, path: '/portal/admin/audit' },
    { label: 'Reports', icon: BarChart3, path: '/portal/admin/reports' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-surface-obsidian text-white rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-dark-ui">
            CAMPUS GOVERNANCE · PRINCIPAL / ADMIN
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Campus Command Desk</h1>
          <p className="text-sm text-white/75">
            Monitor institutional operations, academic administration, financial performance, and campus activities from one centralized workspace.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-2xl p-4 shrink-0">
          <div className="w-12 h-12 rounded-full bg-accent-dark-ui text-brand-dark font-bold flex items-center justify-center text-sm shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold truncate">{user?.name || 'Principal'}</p>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200">
                Active
              </span>
            </div>
            <p className="text-xs text-white/80 truncate">
              {user?.designation || 'Principal & Academic Director'}
            </p>
            <p className="text-[11px] text-white/65 mt-0.5 truncate">
              {user?.campus || 'Main Campus'} ({user?.campusId || 'MAIN_CAMPUS'}) · {todayFormatted}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {quickActions.map((qa) => {
          const Icon = qa.icon;
          return (
            <button
              key={qa.path}
              type="button"
              onClick={() => navigate(qa.path)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-card border border-brand-dark/12 text-xs font-semibold text-brand-dark hover:bg-surface-tint transition-colors"
            >
              <Icon className="w-3.5 h-3.5 text-brand-accent" />
              {qa.label}
            </button>
          );
        })}
      </div>

      {/* Overview Groups */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-36 bg-surface-card border border-brand-dark/10 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        overview && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Institutional */}
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                  Institutional Overview
                </span>
                <Users className="w-4 h-4 text-brand-accent" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Students</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.institutional.totalStudents}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Teachers</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.institutional.totalTeachers}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Parents</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.institutional.totalParents}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Ops Staff</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.institutional.totalStaff}</p>
                </div>
              </div>
            </div>

            {/* Academic */}
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                  Academic Overview
                </span>
                <GraduationCap className="w-4 h-4 text-brand-accent" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Active Classes</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.academic.activeClasses}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Published Work</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.academic.assignmentsPublished}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5 col-span-2">
                  <p className="text-brand-dark/55">Today&apos;s Attendance Completion</p>
                  <p className="text-lg font-bold text-brand-dark">
                    {overview.academic.attendanceMarkedToday} marked{' '}
                    {overview.academic.attendanceRate !== null
                      ? `(${overview.academic.attendanceRate}% present)`
                      : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Admissions */}
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                  Admissions Overview
                </span>
                <UserPlus className="w-4 h-4 text-brand-accent" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Total Leads</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.admissions.totalLeads}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">New Enquiries</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.admissions.newEnquiries}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">In Progress</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.admissions.inProgress}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Enrolled</p>
                  <p className="text-lg font-bold text-emerald-700">{overview.admissions.completed}</p>
                </div>
              </div>
            </div>

            {/* Financial */}
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                  Financial Oversight
                </span>
                <CreditCard className="w-4 h-4 text-brand-accent" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-brand-cream/70 rounded-xl p-3">
                  <p className="text-brand-dark/55">Expected</p>
                  <p className="text-base font-bold text-brand-dark mt-0.5">
                    {formatINR(overview.financial.totalBilled)}
                  </p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-3">
                  <p className="text-brand-dark/55">Collected ({overview.financial.collectionRate}%)</p>
                  <p className="text-base font-bold text-emerald-700 mt-0.5">
                    {formatINR(overview.financial.totalCollected)}
                  </p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-3">
                  <p className="text-brand-dark/55">Outstanding</p>
                  <p className="text-base font-bold text-brand-dark mt-0.5">
                    {formatINR(overview.financial.outstandingBalance)}
                  </p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-3">
                  <p className="text-brand-dark/55">Open Invoices</p>
                  <p className="text-base font-bold text-amber-700 mt-0.5">
                    {overview.financial.pendingInvoices}
                  </p>
                </div>
              </div>
            </div>

            {/* Agent Review */}
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                  Agent HITL Queue
                </span>
                <Bot className="w-4 h-4 text-brand-accent" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Pending Review</p>
                  <p className="text-lg font-bold text-amber-700">{overview.agents.pendingApproval}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Total Drafts</p>
                  <p className="text-lg font-bold text-brand-dark">{overview.agents.totalDrafts}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Approved</p>
                  <p className="text-lg font-bold text-emerald-700">{overview.agents.approved}</p>
                </div>
                <div className="bg-brand-cream/70 rounded-xl p-2.5">
                  <p className="text-brand-dark/55">Rejected</p>
                  <p className="text-lg font-bold text-red-600">{overview.agents.rejected}</p>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* Recent Campus Activity */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-accent" />
            Recent Campus Activity
          </h2>
          <button
            type="button"
            onClick={() => navigate('/portal/admin/audit')}
            className="text-xs font-semibold text-brand-accent hover:underline inline-flex items-center gap-1"
          >
            Full Audit Trail <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {!overview?.recentActivity?.length ? (
          <p className="text-xs text-brand-dark/60 py-4">No audited activity recorded yet.</p>
        ) : (
          <div className="divide-y divide-brand-dark/10 text-xs">
            {overview.recentActivity.map((log) => (
              <div key={log._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-brand-dark">{log.action}</span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-tint text-[10px] font-semibold text-brand-dark">
                      {log.actorRole}
                    </span>
                    <span className="text-brand-dark/60">{log.resourceType}</span>
                  </div>
                  <p className="text-brand-dark/70 mt-0.5">
                    {log.actorEmail} {log.details ? `— ${log.details}` : ''}
                  </p>
                </div>
                <span className="text-brand-dark/50 shrink-0">
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
