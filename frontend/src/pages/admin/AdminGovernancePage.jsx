import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  GraduationCap,
  ShieldCheck,
  Search,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import MinimalSelect from '../../components/MinimalSelect';

const ROLE_OPTIONS = [
  { value: 'ALL', label: 'All Campus Roles' },
  { value: 'TEACHER', label: 'Faculty / Teachers' },
  { value: 'STAFF', label: 'Operations Staff' },
  { value: 'ADMIN', label: 'Campus Admins' },
  { value: 'PARENT', label: 'Parents / Guardians' },
  { value: 'STUDENT', label: 'Student Accounts' },
];

export default function AdminGovernancePage() {
  const [overview, setOverview] = useState(null);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGovernance = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/dashboard/admin-overview');
      setOverview(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load Campus Governance data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Campus Governance | Principal / Admin | SchoolOS';
    loadGovernance();
  }, [loadGovernance]);

  const filteredUsers = useMemo(() => {
    const list = overview?.users || [];
    const q = search.trim().toLowerCase();
    return list.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (q) {
        const hit =
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.staffId?.toLowerCase().includes(q) ||
          u.department?.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [overview, roleFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            CAMPUS-LEVEL ADMINISTRATION
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">
            Campus Governance &amp; Directory
          </h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Review campus configuration, faculty and staff assignments, and institutional role boundaries.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-brand-dark/65 bg-surface-card border border-brand-dark/10 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-brand-accent" />
          Campus Admin Scope · Super Admin RBAC Separated
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadGovernance}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Campus Identity Summary */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/55 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Campus</span>
            <Building2 className="w-4 h-4 text-brand-accent" />
          </div>
          <p className="text-lg font-bold text-brand-dark">{overview?.campus || 'Main Campus'}</p>
          <p className="text-xs text-brand-dark/60 mt-0.5">
            Code: {overview?.campusId || 'MAIN_CAMPUS'} · Active
          </p>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/55 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Academic Year</span>
            <GraduationCap className="w-4 h-4 text-brand-accent" />
          </div>
          <p className="text-lg font-bold text-brand-dark">2026–27</p>
          <p className="text-xs text-brand-dark/60 mt-0.5">
            {overview?.academic?.activeClasses ?? '—'} active class sections
          </p>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/55 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Enrolled Students</span>
            <Users className="w-4 h-4 text-brand-accent" />
          </div>
          <p className="text-lg font-bold text-brand-dark">
            {overview?.institutional?.totalStudents ?? '—'}
          </p>
          <Link
            to="/portal/admin/students"
            className="text-xs font-semibold text-brand-accent hover:underline inline-flex items-center gap-1 mt-1"
          >
            Student Directory <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/55 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Faculty &amp; Staff</span>
            <Users className="w-4 h-4 text-brand-accent" />
          </div>
          <p className="text-lg font-bold text-brand-dark">
            {(overview?.institutional?.totalTeachers || 0) +
              (overview?.institutional?.totalStaff || 0)}
          </p>
          <p className="text-xs text-brand-dark/60 mt-0.5">
            {overview?.institutional?.totalTeachers || 0} teachers ·{' '}
            {overview?.institutional?.totalStaff || 0} ops staff
          </p>
        </div>
      </div>

      {/* Faculty, Staff & Campus Accounts Directory */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-brand-dark">
              Faculty, Staff &amp; Campus Directory
            </h2>
            <p className="text-xs text-brand-dark/60">
              Read-only governance view of authorized accounts within {overview?.campus || 'Main Campus'}.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-brand-dark/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, ID..."
                className="pl-9 pr-3.5 py-2 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-xs text-brand-dark w-full sm:w-56"
              />
            </div>
            <div className="w-full sm:w-48">
              <MinimalSelect
                value={roleFilter}
                onChange={setRoleFilter}
                options={ROLE_OPTIONS}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="h-40 bg-brand-cream/60 rounded-xl animate-pulse" />
        ) : filteredUsers.length === 0 ? (
          <p className="py-8 text-center text-sm text-brand-dark/60">
            No campus accounts match the selected filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-dark/10 text-brand-dark/55 uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Name</th>
                  <th className="py-2.5 pr-3">Role</th>
                  <th className="py-2.5 pr-3">Staff ID / Designation</th>
                  <th className="py-2.5 pr-3">Scope / Grades</th>
                  <th className="py-2.5">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-dark/10">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-brand-cream/40">
                    <td className="py-3 pr-3 font-semibold text-brand-dark">{u.name}</td>
                    <td className="py-3 pr-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-tint text-brand-dark font-semibold text-[10px]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-brand-dark/75">
                      {u.staffId ? `${u.staffId} · ` : ''}
                      {u.designation || u.department || '—'}
                    </td>
                    <td className="py-3 pr-3 text-brand-dark/70">
                      {u.assignedGrades?.length ? `Grades ${u.assignedGrades.join(', ')}` : u.campus}
                    </td>
                    <td className="py-3 font-mono text-brand-dark/70">{u.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
