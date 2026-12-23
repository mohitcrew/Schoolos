import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Save,
  History,
  AlertCircle,
  X,
  RefreshCw,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import MinimalSelect from '../../components/MinimalSelect';

const STATUSES = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];

export default function TeacherAttendancePage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const todayIso = new Date().toISOString().slice(0, 10);

  const [tab, setTab] = useState('ROLL_CALL'); // ROLL_CALL | HISTORY
  const [students, setStudents] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(searchParams.get('grade') || '');
  const [selectedSection, setSelectedSection] = useState(searchParams.get('section') || 'ALL');
  const [attendanceDate, setAttendanceDate] = useState(todayIso);

  const [entries, setEntries] = useState({}); // studentId -> { status, remarks }
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveSummary, setSaveSummary] = useState(null);
  const [error, setError] = useState('');

  // History state
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyStatus, setHistoryStatus] = useState('ALL');

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/students');
      const list = data.students || [];
      setStudents(list);
      if (!selectedGrade && list.length > 0) {
        const grades = [...new Set(list.map((s) => s.grade))].sort((a, b) => a - b);
        setSelectedGrade(String(grades[0]));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load assigned students');
    } finally {
      setLoading(false);
    }
  }, [selectedGrade]);

  useEffect(() => {
    document.title = 'Daily Roll Call | Teacher Portal | SchoolOS';
    loadStudents();
  }, [loadStudents]);

  const classStudents = useMemo(() => {
    return students.filter((s) => {
      if (selectedGrade && String(s.grade) !== selectedGrade) return false;
      if (selectedSection !== 'ALL' && s.section !== selectedSection) return false;
      return true;
    });
  }, [students, selectedGrade, selectedSection]);

  // Load existing attendance for selected date + grade
  const loadExistingForDate = useCallback(async () => {
    if (!attendanceDate || !selectedGrade) return;
    try {
      const { data } = await api.get('/attendance', {
        params: {
          date: attendanceDate,
          grade: selectedGrade,
          section: selectedSection,
        },
      });
      const map = {};
      (data.records || []).forEach((r) => {
        const sid = r.studentId?._id || r.studentId;
        map[sid] = { status: r.status, remarks: r.remarks || '' };
      });
      setEntries(map);
      setDirty(false);
    } catch {
      // ignore
    }
  }, [attendanceDate, selectedGrade, selectedSection]);

  useEffect(() => {
    loadExistingForDate();
  }, [loadExistingForDate]);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const { data } = await api.get('/attendance');
      setHistoryRecords(data.records || []);
    } catch {
      // ignore
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'HISTORY') loadHistory();
  }, [tab, loadHistory]);

  const gradeOptions = useMemo(() => {
    const grades = user?.assignedGrades?.length
      ? [...user.assignedGrades].sort((a, b) => a - b)
      : [...new Set(students.map((s) => s.grade))].sort((a, b) => a - b);
    return grades.map((g) => ({ value: String(g), label: `Grade ${g}` }));
  }, [user, students]);

  const sectionOptions = [
    { value: 'ALL', label: 'All Sections' },
    { value: 'A', label: 'Section A' },
    { value: 'B', label: 'Section B' },
    { value: 'C', label: 'Section C' },
  ];

  const setStudentStatus = (studentId, status) => {
    setEntries((prev) => ({
      ...prev,
      [studentId]: { status, remarks: prev[studentId]?.remarks || '' },
    }));
    setDirty(true);
  };

  const setStudentRemark = (studentId, remarks) => {
    setEntries((prev) => ({
      ...prev,
      [studentId]: { status: prev[studentId]?.status || 'PRESENT', remarks },
    }));
    setDirty(true);
  };

  const markAllPresent = () => {
    const next = { ...entries };
    classStudents.forEach((s) => {
      next[s._id] = { status: 'PRESENT', remarks: next[s._id]?.remarks || '' };
    });
    setEntries(next);
    setDirty(true);
  };

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;
    classStudents.forEach((s) => {
      const st = entries[s._id]?.status || 'PRESENT';
      if (st === 'PRESENT') present += 1;
      else if (st === 'ABSENT') absent += 1;
      else if (st === 'LATE') late += 1;
      else if (st === 'EXCUSED') excused += 1;
    });
    const total = classStudents.length;
    const pct = total ? Math.round(((present + late + excused) / total) * 100) : 0;
    return { present, absent, late, excused, total, pct };
  }, [classStudents, entries]);

  const handleSubmitRollCall = async () => {
    if (submitting || classStudents.length === 0) return;
    setError('');
    if (!attendanceDate || attendanceDate > todayIso) {
      setError('Attendance date cannot be in the future.');
      setConfirmOpen(false);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        date: attendanceDate,
        entries: classStudents.map((s) => ({
          studentId: s._id,
          status: entries[s._id]?.status || 'PRESENT',
          remarks: entries[s._id]?.remarks || '',
        })),
      };
      const { data } = await api.post('/attendance/bulk', payload);
      setDirty(false);
      setConfirmOpen(false);
      setSaveSummary({
        ...counts,
        date: attendanceDate,
        message: data.message,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save attendance');
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredHistory = useMemo(() => {
    if (historyStatus === 'ALL') return historyRecords;
    return historyRecords.filter((r) => r.status === historyStatus);
  }, [historyRecords, historyStatus]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            CLASSROOM ATTENDANCE MANAGEMENT
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Daily Roll Call</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Record and review daily attendance for your assigned grades and sections.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('ROLL_CALL')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${
              tab === 'ROLL_CALL'
                ? 'bg-surface-obsidian text-white'
                : 'bg-surface-card border border-brand-dark/10 text-brand-dark'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" /> Take Roll Call
          </button>
          <button
            type="button"
            onClick={() => setTab('HISTORY')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${
              tab === 'HISTORY'
                ? 'bg-surface-obsidian text-white'
                : 'bg-surface-card border border-brand-dark/10 text-brand-dark'
            }`}
          >
            <History className="w-3.5 h-3.5" /> History
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadStudents}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {saveSummary && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>Submitted ({saveSummary.date}):</strong> {saveSummary.present} Present ·{' '}
              {saveSummary.absent} Absent · {saveSummary.late} Late · {saveSummary.excused} Excused ({saveSummary.pct}%)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSaveSummary(null)}
            className="text-emerald-700 hover:text-emerald-950 self-end sm:self-auto"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {tab === 'ROLL_CALL' ? (
        <>
          {/* Class Selection */}
          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-dark/60 mb-1">
                Grade
              </label>
              <MinimalSelect
                value={selectedGrade}
                onChange={setSelectedGrade}
                options={gradeOptions}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-dark/60 mb-1">
                Section
              </label>
              <MinimalSelect
                value={selectedSection}
                onChange={setSelectedSection}
                options={sectionOptions}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-dark/60 mb-1">
                Attendance Date
              </label>
              <input
                type="date"
                max={todayIso}
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-dark/15 bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={markAllPresent}
                className="flex-1 px-3 py-2.5 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark hover:bg-brand-cream"
              >
                Mark All Present
              </button>
              <button
                type="button"
                disabled={classStudents.length === 0}
                onClick={() => setConfirmOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" /> Submit
              </button>
            </div>
          </div>

          {dirty && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-2.5 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              You have unsaved roll call changes. Click Submit to finalize and audit-log attendance.
            </div>
          )}

          {/* Live Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">Students</p>
              <p className="text-xl font-bold text-brand-dark mt-1">{counts.total}</p>
            </div>
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">Present</p>
              <p className="text-xl font-bold text-emerald-700 mt-1">{counts.present}</p>
            </div>
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">Absent</p>
              <p className="text-xl font-bold text-red-600 mt-1">{counts.absent}</p>
            </div>
            <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-brand-dark/55 font-semibold">Late / Excused</p>
              <p className="text-xl font-bold text-brand-dark mt-1">
                {counts.late} / {counts.excused}
              </p>
            </div>
          </div>

          {/* Roll Call Table */}
          <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
            {loading ? (
              <div className="h-40 bg-brand-cream/60 rounded-xl animate-pulse" />
            ) : classStudents.length === 0 ? (
              <div className="py-10 text-center text-sm text-brand-dark/60">
                No students in this Grade/Section selection.
              </div>
            ) : (
              <div className="space-y-3">
                {classStudents.map((s) => {
                  const st = entries[s._id]?.status || 'PRESENT';
                  const rem = entries[s._id]?.remarks || '';
                  return (
                    <div
                      key={s._id}
                      className="p-3.5 rounded-2xl bg-brand-cream/50 border border-brand-dark/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-brand-dark">{s.fullName}</p>
                        <p className="text-xs text-brand-dark/60">
                          {s.studentCode} · Grade {s.grade}
                          {s.section}
                          {s.stream && s.stream !== 'NONE' ? ` · ${s.stream}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {STATUSES.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setStudentStatus(s._id, opt)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                              st === opt
                                ? opt === 'PRESENT'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : opt === 'ABSENT'
                                  ? 'bg-red-600 text-white border-red-600'
                                  : opt === 'LATE'
                                  ? 'bg-amber-500 text-white border-amber-500'
                                  : 'bg-sky-600 text-white border-sky-600'
                                : 'bg-white text-brand-dark/75 border-brand-dark/15 hover:bg-surface-tint'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                        <input
                          type="text"
                          value={rem}
                          onChange={(e) => setStudentRemark(s._id, e.target.value)}
                          placeholder="Remarks (optional)"
                          className="px-3 py-1.5 rounded-lg border border-brand-dark/15 bg-white text-xs text-brand-dark w-44 focus:outline-none focus:border-brand-accent"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Attendance History Tab */
        <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-brand-dark">Submitted Attendance History</h2>
            <div className="w-48">
              <MinimalSelect
                value={historyStatus}
                onChange={setHistoryStatus}
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'PRESENT', label: 'Present' },
                  { value: 'ABSENT', label: 'Absent' },
                  { value: 'LATE', label: 'Late' },
                  { value: 'EXCUSED', label: 'Excused' },
                ]}
              />
            </div>
          </div>

          {historyLoading ? (
            <div className="h-32 bg-brand-cream/60 rounded-xl animate-pulse" />
          ) : filteredHistory.length === 0 ? (
            <p className="py-8 text-center text-sm text-brand-dark/60">No attendance history found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-brand-dark/10 text-brand-dark/55 uppercase tracking-wider">
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 pr-3">Student</th>
                    <th className="py-2.5 pr-3">Class</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-dark/10">
                  {filteredHistory.slice(0, 50).map((r) => (
                    <tr key={r._id} className="hover:bg-brand-cream/40">
                      <td className="py-2.5 pr-3 font-medium text-brand-dark">{r.date}</td>
                      <td className="py-2.5 pr-3 text-brand-dark">
                        {r.studentId?.fullName || 'Student'} ({r.studentId?.studentCode || ''})
                      </td>
                      <td className="py-2.5 pr-3 text-brand-dark">
                        Gr {r.grade}
                        {r.section}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-brand-dark">{r.status}</td>
                      <td className="py-2.5 text-brand-dark/65">{r.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-surface-card border border-brand-dark/10 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-brand-dark">Confirm Roll Call Submission</h3>
            <p className="text-xs text-brand-dark/70">
              You are submitting attendance for <strong>{counts.total} students</strong> on{' '}
              <strong>{attendanceDate}</strong>:
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs bg-brand-cream/60 p-3.5 rounded-xl">
              <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Present: {counts.present}
              </span>
              <span className="flex items-center gap-1.5 text-red-600 font-semibold">
                <XCircle className="w-3.5 h-3.5" /> Absent: {counts.absent}
              </span>
              <span className="flex items-center gap-1.5 text-amber-700 font-semibold">
                <Clock className="w-3.5 h-3.5" /> Late: {counts.late}
              </span>
              <span className="font-semibold text-brand-dark">Excused: {counts.excused}</span>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-brand-dark/15 text-xs font-semibold text-brand-dark"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitRollCall}
                className="px-5 py-2 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
