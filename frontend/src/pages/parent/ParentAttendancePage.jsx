import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useParentChild } from '../../context/ParentChildContext';
import ParentChildSwitcher from '../../components/ParentChildSwitcher';

const STATUS_BADGE = {
  PRESENT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ABSENT: 'bg-red-50 text-red-700 border-red-200',
  LATE: 'bg-amber-50 text-amber-700 border-amber-200',
  EXCUSED: 'bg-sky-50 text-sky-700 border-sky-200',
};

const CALENDAR_DOT = {
  PRESENT: 'bg-emerald-600 text-white',
  ABSENT: 'bg-red-600 text-white',
  LATE: 'bg-amber-500 text-white',
  EXCUSED: 'bg-sky-600 text-white',
};

export default function ParentAttendancePage() {
  const { selectedChild, selectedChildId } = useParentChild();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [appliedRange, setAppliedRange] = useState({ fromDate: '', toDate: '' });
  const [rangeError, setRangeError] = useState('');

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const fetchAttendance = useCallback(async () => {
    if (!selectedChildId) {
      setRecords([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const params = { studentId: selectedChildId };
      if (appliedRange.fromDate) params.fromDate = appliedRange.fromDate;
      if (appliedRange.toDate) params.toDate = appliedRange.toDate;
      const { data } = await api.get('/attendance', { params });
      setRecords(data.records || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load attendance records');
    } finally {
      setLoading(false);
    }
  }, [selectedChildId, appliedRange]);

  useEffect(() => {
    document.title = 'Attendance | Parent Portal | SchoolOS';
    fetchAttendance();
  }, [fetchAttendance]);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    setRangeError('');
    if (fromDate && toDate && fromDate > toDate) {
      setRangeError('From Date cannot be later than To Date.');
      return;
    }
    setAppliedRange({ fromDate, toDate });
  };

  const handleClearFilter = () => {
    setFromDate('');
    setToDate('');
    setRangeError('');
    setAppliedRange({ fromDate: '', toDate: '' });
  };

  const stats = useMemo(() => {
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const excused = records.filter((r) => r.status === 'EXCUSED').length;
    const total = records.length;
    const pct = total ? Math.round(((present + late + excused) / total) * 100) : null;
    return { present, absent, late, excused, total, pct };
  }, [records]);

  // Build monthly calendar cells
  const calendarData = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const byDate = {};
    records.forEach((r) => {
      byDate[r.date] = r.status;
    });

    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayOfWeek = new Date(year, month, d).getDay();
      cells.push({
        day: d,
        iso,
        status: byDate[iso] || null,
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      });
    }
    return {
      label: calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      cells,
    };
  }, [calendarMonth, records]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            DAILY ATTENDANCE MONITORING
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Children&apos;s Attendance</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Review daily attendance history, excused leaves, and monthly consistency for your linked children.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-brand-dark/65 bg-surface-card border border-brand-dark/10 px-3.5 py-2 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-brand-accent" />
          Read-only family attendance record
        </div>
      </div>

      <ParentChildSwitcher label="Select Child Attendance" />

      {/* Date Filters */}
      <form
        onSubmit={handleApplyFilter}
        className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-end gap-3"
      >
        <div className="flex-1 grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="parent-from-date" className="block text-[11px] font-semibold uppercase tracking-wider text-brand-dark/60 mb-1">
              From Date
            </label>
            <input
              id="parent-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
            />
          </div>
          <div>
            <label htmlFor="parent-to-date" className="block text-[11px] font-semibold uppercase tracking-wider text-brand-dark/60 mb-1">
              To Date
            </label>
            <input
              id="parent-to-date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95"
          >
            <Filter className="w-3.5 h-3.5" /> Apply Filter
          </button>
          <button
            type="button"
            onClick={handleClearFilter}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </form>

      {rangeError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-2.5 text-xs font-medium">
          {rangeError}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchAttendance}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/60 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Attendance %</span>
            <CalendarCheck className="w-4 h-4 text-brand-accent" />
          </div>
          <p className="text-2xl font-bold text-brand-dark">
            {stats.pct !== null ? `${stats.pct}%` : '—'}
          </p>
          <p className="text-xs text-brand-dark/55 mt-1">{stats.total} recorded days</p>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/60 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Present Days</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700">{stats.present}</p>
          <p className="text-xs text-brand-dark/55 mt-1">On-time attendance</p>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/60 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Absent Days</span>
            <XCircle className="w-4 h-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
          <p className="text-xs text-brand-dark/55 mt-1">Unexcused / absent</p>
        </div>

        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-dark/60 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Late / Excused</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-brand-dark">
            {stats.late} <span className="text-sm font-medium text-brand-dark/50">/ {stats.excused}</span>
          </p>
          <p className="text-xs text-brand-dark/55 mt-1">Late · Approved leave</p>
        </div>
      </div>

      {/* Monthly Calendar + History */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-brand-dark">{calendarData.label}</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() =>
                  setCalendarMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
                }
                className="p-1.5 rounded-lg hover:bg-brand-cream text-brand-dark"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() =>
                  setCalendarMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
                }
                className="p-1.5 rounded-lg hover:bg-brand-cream text-brand-dark"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-brand-dark/50 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarData.cells.map((cell, idx) =>
              !cell ? (
                <div key={`empty-${idx}`} className="h-8" />
              ) : (
                <div
                  key={cell.iso}
                  title={cell.status ? `${cell.iso}: ${cell.status}` : cell.iso}
                  className={`h-8 rounded-lg flex items-center justify-center text-xs font-semibold ${
                    cell.status
                      ? CALENDAR_DOT[cell.status]
                      : cell.isWeekend
                      ? 'bg-brand-cream/70 text-brand-dark/35'
                      : 'bg-brand-cream/30 text-brand-dark/70'
                  }`}
                >
                  {cell.day}
                </div>
              )
            )}
          </div>

          <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-brand-dark/10 text-[11px] text-brand-dark/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Present
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Absent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Late
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-600" /> Excused
            </span>
          </div>
        </div>

        {/* Attendance History Table */}
        <div className="lg:col-span-2 bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-brand-dark">Attendance History</h2>
              <p className="text-xs text-brand-dark/55">
                {selectedChild
                  ? `${selectedChild.fullName} · ${selectedChild.studentCode} · Grade ${selectedChild.grade}${selectedChild.section}`
                  : 'Select a child'}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 bg-brand-cream/60 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : records.length === 0 ? (
            <div className="py-10 text-center text-sm text-brand-dark/60">
              No attendance records found for the selected child and date range.
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-brand-dark/10 text-brand-dark/55 uppercase tracking-wider">
                      <th className="py-2.5 pr-3">Date</th>
                      <th className="py-2.5 pr-3">Day</th>
                      <th className="py-2.5 pr-3">Student</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5">Teacher Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-dark/10">
                    {records.map((rec) => {
                      const dayName = new Date(`${rec.date}T00:00:00`).toLocaleDateString('en-IN', {
                        weekday: 'short',
                      });
                      return (
                        <tr key={rec._id} className="hover:bg-brand-cream/40">
                          <td className="py-3 pr-3 font-medium text-brand-dark">{rec.date}</td>
                          <td className="py-3 pr-3 text-brand-dark/65">{dayName}</td>
                          <td className="py-3 pr-3 text-brand-dark">
                            {rec.studentId?.fullName || selectedChild?.fullName} (Gr {rec.grade}
                            {rec.section})
                          </td>
                          <td className="py-3 pr-3">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                STATUS_BADGE[rec.status] || 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-3 text-brand-dark/70">{rec.remarks || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-2.5">
                {records.map((rec) => {
                  const dayName = new Date(`${rec.date}T00:00:00`).toLocaleDateString('en-IN', {
                    weekday: 'short',
                  });
                  return (
                    <div
                      key={rec._id}
                      className="p-3.5 rounded-xl bg-brand-cream/50 border border-brand-dark/10 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-brand-dark">
                          {rec.date} · {dayName}
                        </p>
                        <p className="text-[11px] text-brand-dark/60 mt-0.5">
                          {rec.remarks || 'No remarks'}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                          STATUS_BADGE[rec.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
