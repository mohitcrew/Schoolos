import { useState, useEffect, useCallback, useMemo } from 'react';
import { BarChart3, Download, RefreshCw } from 'lucide-react';
import api from '../../lib/api';
import MinimalSelect from '../../components/MinimalSelect';

const REPORT_TYPES = [
  { value: 'ENROLLMENT', label: 'Enrollment Report (Students)' },
  { value: 'ADMISSIONS', label: 'Admissions Pipeline Report' },
  { value: 'ATTENDANCE', label: 'Daily Attendance Report' },
  { value: 'FEES', label: 'Fee Collection & Outstanding Report' },
];

const GRADE_FILTERS = [
  { value: 'ALL', label: 'All Grades (1–12)' },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: `Grade ${i + 1}`,
  })),
];

export default function AdminReportsPage() {
  const [reportType, setReportType] = useState('ENROLLMENT');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (reportType === 'ENROLLMENT') {
        const { data } = await api.get('/students');
        setRows(data.students || []);
      } else if (reportType === 'ADMISSIONS') {
        const { data } = await api.get('/leads');
        setRows(data.leads || []);
      } else if (reportType === 'ATTENDANCE') {
        const { data } = await api.get('/attendance');
        setRows(data.records || []);
      } else if (reportType === 'FEES') {
        const { data } = await api.get('/fees');
        setRows(data.invoices || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to generate report');
    } finally {
      setLoading(false);
    }
  }, [reportType]);

  useEffect(() => {
    document.title = 'Reports & Analytics | Principal / Admin | SchoolOS';
    loadReport();
  }, [loadReport]);

  const filteredRows = useMemo(() => {
    if (gradeFilter === 'ALL') return rows;
    return rows.filter((r) => {
      const g = r.grade ?? r.targetGrade ?? r.studentId?.grade;
      return String(g) === gradeFilter;
    });
  }, [rows, gradeFilter]);

  const exportCsv = () => {
    if (!filteredRows.length) return;
    let headers = [];
    let csvRows = [];

    if (reportType === 'ENROLLMENT') {
      headers = ['StudentCode', 'FullName', 'Grade', 'Section', 'Stream', 'Status'];
      csvRows = filteredRows.map((r) => [
        r.studentCode,
        r.fullName,
        r.grade,
        r.section,
        r.stream || 'NONE',
        r.status,
      ]);
    } else if (reportType === 'ADMISSIONS') {
      headers = ['StudentName', 'Guardian', 'TargetGrade', 'Stream', 'Status', 'CreatedAt'];
      csvRows = filteredRows.map((r) => [
        r.studentName,
        r.guardianName,
        r.targetGrade,
        r.stream || 'NONE',
        r.status,
        r.createdAt?.slice(0, 10) || '',
      ]);
    } else if (reportType === 'ATTENDANCE') {
      headers = ['Date', 'Student', 'Grade', 'Section', 'Status', 'Remarks'];
      csvRows = filteredRows.map((r) => [
        r.date,
        r.studentId?.fullName || '',
        r.grade,
        r.section,
        r.status,
        r.remarks || '',
      ]);
    } else {
      headers = ['InvoiceCode', 'Student', 'Title', 'Amount', 'PaidAmount', 'Status', 'DueDate'];
      csvRows = filteredRows.map((r) => [
        r.invoiceCode,
        r.studentId?.fullName || '',
        r.title,
        r.amount,
        r.paidAmount,
        r.status,
        r.dueDate,
      ]);
    }

    const csv = [headers, ...csvRows]
      .map((line) => line.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schoolos-${reportType.toLowerCase()}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            CAMPUS ANALYTICS &amp; EXPORTS
          </p>
          <h1 className="text-2xl font-bold text-brand-dark mt-1">Reports &amp; Analytics</h1>
          <p className="text-sm text-brand-dark/65 mt-1">
            Preview and export verified campus-level reports from live MongoDB records.
          </p>
        </div>

        <button
          type="button"
          disabled={!filteredRows.length}
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-obsidian text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50 self-start"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV ({filteredRows.length})
        </button>
      </div>

      {/* Filters */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4 grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-dark/60 mb-1">
            Report Category
          </label>
          <MinimalSelect
            value={reportType}
            onChange={setReportType}
            options={REPORT_TYPES}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-dark/60 mb-1">
            Grade Filter
          </label>
          <MinimalSelect
            value={gradeFilter}
            onChange={setGradeFilter}
            options={GRADE_FILTERS}
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center justify-between text-sm">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Preview Table */}
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-brand-dark flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-accent" />
            Report Preview ({filteredRows.length} rows)
          </h2>
        </div>

        {loading ? (
          <div className="h-40 bg-brand-cream/60 rounded-xl animate-pulse" />
        ) : filteredRows.length === 0 ? (
          <p className="py-8 text-center text-sm text-brand-dark/60">
            No records available for the selected report criteria.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-dark/10 text-brand-dark/55 uppercase tracking-wider">
                  {reportType === 'ENROLLMENT' && (
                    <>
                      <th className="py-2.5 pr-3">ID</th>
                      <th className="py-2.5 pr-3">Name</th>
                      <th className="py-2.5 pr-3">Grade</th>
                      <th className="py-2.5 pr-3">Stream</th>
                      <th className="py-2.5">Status</th>
                    </>
                  )}
                  {reportType === 'ADMISSIONS' && (
                    <>
                      <th className="py-2.5 pr-3">Applicant</th>
                      <th className="py-2.5 pr-3">Guardian</th>
                      <th className="py-2.5 pr-3">Grade</th>
                      <th className="py-2.5">Status</th>
                    </>
                  )}
                  {reportType === 'ATTENDANCE' && (
                    <>
                      <th className="py-2.5 pr-3">Date</th>
                      <th className="py-2.5 pr-3">Student</th>
                      <th className="py-2.5 pr-3">Class</th>
                      <th className="py-2.5">Status</th>
                    </>
                  )}
                  {reportType === 'FEES' && (
                    <>
                      <th className="py-2.5 pr-3">Invoice</th>
                      <th className="py-2.5 pr-3">Student</th>
                      <th className="py-2.5 pr-3">Amount</th>
                      <th className="py-2.5 pr-3">Paid</th>
                      <th className="py-2.5">Status</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-dark/10">
                {filteredRows.slice(0, 50).map((r) => (
                  <tr key={r._id} className="hover:bg-brand-cream/40">
                    {reportType === 'ENROLLMENT' && (
                      <>
                        <td className="py-2.5 pr-3 font-mono">{r.studentCode}</td>
                        <td className="py-2.5 pr-3 font-semibold">{r.fullName}</td>
                        <td className="py-2.5 pr-3">
                          Gr {r.grade}
                          {r.section}
                        </td>
                        <td className="py-2.5 pr-3">{r.stream || 'NONE'}</td>
                        <td className="py-2.5">{r.status}</td>
                      </>
                    )}
                    {reportType === 'ADMISSIONS' && (
                      <>
                        <td className="py-2.5 pr-3 font-semibold">{r.studentName}</td>
                        <td className="py-2.5 pr-3">{r.guardianName}</td>
                        <td className="py-2.5 pr-3">Grade {r.targetGrade}</td>
                        <td className="py-2.5">{r.status}</td>
                      </>
                    )}
                    {reportType === 'ATTENDANCE' && (
                      <>
                        <td className="py-2.5 pr-3">{r.date}</td>
                        <td className="py-2.5 pr-3 font-semibold">{r.studentId?.fullName || '—'}</td>
                        <td className="py-2.5 pr-3">
                          Gr {r.grade}
                          {r.section}
                        </td>
                        <td className="py-2.5">{r.status}</td>
                      </>
                    )}
                    {reportType === 'FEES' && (
                      <>
                        <td className="py-2.5 pr-3 font-mono">{r.invoiceCode}</td>
                        <td className="py-2.5 pr-3 font-semibold">{r.studentId?.fullName || '—'}</td>
                        <td className="py-2.5 pr-3">₹{Number(r.amount).toLocaleString('en-IN')}</td>
                        <td className="py-2.5 pr-3">₹{Number(r.paidAmount).toLocaleString('en-IN')}</td>
                        <td className="py-2.5">{r.status}</td>
                      </>
                    )}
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
