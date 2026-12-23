import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import AttendanceMotivation from './components/AttendanceMotivation';

function formatDayName(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

function StatusBadge({ status }) {
  const styles =
    status === 'PRESENT'
      ? 'bg-emerald-100 text-emerald-800'
      : status === 'ABSENT'
      ? 'bg-red-100 text-red-700'
      : status === 'LATE'
      ? 'bg-amber-100 text-amber-800'
      : 'bg-accent-soft text-brand-accent';

  return (
    <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-mono font-bold ${styles}`}>
      {status}
    </span>
  );
}

export default function StudentAttendancePage() {
  const prefersReduced = useReducedMotion();
  const todayISO = new Date().toISOString().slice(0, 10);

  const [records, setRecords] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedRange, setAppliedRange] = useState({ from: '', to: '' });
  const [filterError, setFilterError] = useState('');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const fetchAttendance = useCallback(async (from, to) => {
    setLoading(true);
    setApiError('');
    try {
      const params = {};
      if (from) params.fromDate = from;
      if (to) params.toDate = to;
      const { data } = await api.get('/attendance', { params });
      setRecords(data.records || []);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Could not load your attendance records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'My Attendance | SchoolOS';
    fetchAttendance('', '');
  }, [fetchAttendance]);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    setFilterError('');
    if (fromDate && toDate && fromDate > toDate) {
      setFilterError('From Date cannot be later than To Date.');
      return;
    }
    if ((fromDate && fromDate > todayISO) || (toDate && toDate > todayISO)) {
      setFilterError('Cannot select future dates.');
      return;
    }
    setAppliedRange({ from: fromDate, to: toDate });
    fetchAttendance(fromDate, toDate);
  };

  const handleClearFilters = () => {
    setFromDate('');
    setToDate('');
    setFilterError('');
    setAppliedRange({ from: '', to: '' });
    fetchAttendance('', '');
  };

  const summary = useMemo(() => {
    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const excused = records.filter((r) => r.status === 'EXCUSED').length;
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 100;
    return { total, present, absent, late, excused, pct };
  }, [records]);

  const studentInfo = records[0]?.studentId;

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="space-y-6"
    >
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-accent">
            DAILY ATTENDANCE &amp; ACADEMIC RECORD
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
            My Attendance
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-brand-dark/65">
            Track your attendance history, review daily records, and monitor your attendance
            progress.
          </p>
        </div>
        {studentInfo && (
          <div className="rounded-2xl bg-surface-tint px-4 py-2.5 text-xs">
            <div className="font-bold text-brand-dark">{studentInfo.fullName}</div>
            <div className="font-mono text-[11px] text-brand-dark/60">
              {studentInfo.studentCode} · Grade {studentInfo.grade}
              {studentInfo.section}
              {studentInfo.stream && studentInfo.stream !== 'NONE' ? ` · ${studentInfo.stream}` : ''}
            </div>
          </div>
        )}
      </div>

      {/* 2. Four Personalized Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[1.5rem] bg-surface-obsidian p-5 text-white border border-white/15">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
              Attendance Percentage
            </span>
            <CalendarCheck className="h-4 w-4 text-accent-dark-ui" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight">{summary.pct}%</div>
          <div className="mt-1 text-xs text-white/70">{summary.total} recorded day(s)</div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Present
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {summary.present}
          </div>
          <div className="mt-1 text-xs text-brand-dark/60">Total present days</div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Absent
            </span>
            <XCircle className="h-4 w-4 text-red-600" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {summary.absent}
          </div>
          <div className="mt-1 text-xs text-brand-dark/60">Total absent days</div>
        </div>

        <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Late / Excused
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
            {summary.late} / {summary.excused}
          </div>
          <div className="mt-1 text-xs text-brand-dark/60">Late · Excused days</div>
        </div>
      </div>

      {/* 3. Date Range Filters (No Filter Grade) */}
      <form
        onSubmit={handleApplyFilter}
        className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label
              htmlFor="fromDate"
              className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1"
            >
              From Date
            </label>
            <input
              id="fromDate"
              type="date"
              max={todayISO}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-xl border border-brand-dark/12 bg-surface-card px-4 py-2.5 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div>
            <label
              htmlFor="toDate"
              className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1"
            >
              To Date
            </label>
            <input
              id="toDate"
              type="date"
              max={todayISO}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-xl border border-brand-dark/12 bg-surface-card px-4 py-2.5 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich"
            >
              <Filter className="h-3.5 w-3.5" />
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/12 px-5 py-2.5 text-xs font-bold text-brand-dark hover:bg-surface-tint"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          </div>
        </div>

        {filterError && <p className="text-xs font-medium text-red-600">{filterError}</p>}

        {(appliedRange.from || appliedRange.to) && (
          <div className="text-[11px] font-mono text-brand-accent">
            Showing records from {appliedRange.from || 'Start'} to {appliedRange.to || todayISO}
          </div>
        )}
      </form>

      {/* Interactive Attendance Motivation System */}
      {!loading && !apiError && (
        <AttendanceMotivation records={records} summary={summary} />
      )}

      {/* 4. Attendance History */}
      <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-brand-dark/8 flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-dark">Attendance History</h2>
          <span className="text-[11px] font-mono text-brand-dark/50">
            {records.length} record(s)
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-surface-tint" />
            ))}
          </div>
        ) : apiError ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-red-600">{apiError}</p>
            <button
              type="button"
              onClick={() => fetchAttendance(appliedRange.from, appliedRange.to)}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-dark/60">
            {appliedRange.from || appliedRange.to
              ? 'No attendance records found for the selected date range.'
              : 'No attendance records have been logged yet.'}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-tint text-[10px] font-mono uppercase tracking-wider text-brand-dark/60">
                  <tr>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Day</th>
                    <th className="px-6 py-3.5">Session</th>
                    <th className="px-6 py-3.5">Attendance Status</th>
                    <th className="px-6 py-3.5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-dark/8">
                  {records.map((rec) => (
                    <tr key={rec._id} className="hover:bg-surface-tint/50">
                      <td className="px-6 py-4 font-mono font-semibold text-brand-dark">
                        {rec.date}
                      </td>
                      <td className="px-6 py-4 text-brand-dark/70">{formatDayName(rec.date)}</td>
                      <td className="px-6 py-4 text-brand-dark/70">Daily Roll Call</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={rec.status} />
                      </td>
                      <td className="px-6 py-4 text-brand-dark/70">
                        {rec.remarks || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-brand-dark/8">
              {records.map((rec) => (
                <div key={rec._id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-bold text-brand-dark">
                      {rec.date} · {formatDayName(rec.date)}
                    </div>
                    <div className="text-[11px] text-brand-dark/60 mt-0.5">
                      {rec.remarks || 'Daily Roll Call'}
                    </div>
                  </div>
                  <StatusBadge status={rec.status} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
