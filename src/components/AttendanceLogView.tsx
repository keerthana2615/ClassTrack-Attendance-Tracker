import { useState } from 'react';
import {
  Ban,
  CalendarCheck2,
  CheckCircle2,
  Download,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { AttendanceRecord, AttendanceStatus, Subject } from '../types/attendance';
import { buildAttendanceCSV, formatDisplayDate, getTodayISO } from '../utils/attendanceMath';

interface AttendanceLogViewProps {
  subjects: Subject[];
  records: AttendanceRecord[];
  onQuickMark: (subjectId: string, status: AttendanceStatus, date: string) => void;
  onUpdateStatus: (recordId: string, status: AttendanceStatus) => void;
  onDeleteRecord: (recordId: string) => void;
  onOpenLogModal: (subjectId?: string) => void;
}

type StatusFilter = 'all' | AttendanceStatus;

export function AttendanceLogView({
  subjects,
  records,
  onQuickMark,
  onUpdateStatus,
  onDeleteRecord,
  onOpenLogModal,
}: AttendanceLogViewProps) {
  const [batchDate, setBatchDate] = useState(getTodayISO());
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const filteredRecords = [...records]
    .sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) return dateCmp;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .filter((rec) => {
      if (subjectFilter !== 'all' && rec.subjectId !== subjectFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (search.trim()) {
        const sub = subjectMap.get(rec.subjectId);
        const q = search.toLowerCase();
        const matchesTopic = rec.topic.toLowerCase().includes(q);
        const matchesSub =
          sub?.name.toLowerCase().includes(q) || sub?.code.toLowerCase().includes(q);
        if (!matchesTopic && !matchesSub) return false;
      }
      return true;
    });

  const handleExportCSV = () => {
    const csv = buildAttendanceCSV(subjects, records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `classtrack-attendance-${getTodayISO()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Daily Attendance Log
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Record classes quickly by date or review and edit your complete attendance history.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={records.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLogModal()}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Detailed Entry</span>
          </button>
        </div>
      </div>

      {/* Quick Daily Recorder */}
      {subjects.length > 0 && (
        <section
          aria-label="Quick daily attendance marker"
          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Quick Mark for Date
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap Present, Absent, or Cancelled to record a session on the selected date.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <label
                htmlFor="batch-date"
                className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap"
              >
                Class Date:
              </label>
              <input
                id="batch-date"
                type="date"
                value={batchDate}
                onChange={(e) => setBatchDate(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {subjects.map((sub) => {
              const todayCount = records.filter(
                (r) => r.subjectId === sub.id && r.date === batchDate
              ).length;
              return (
                <div
                  key={sub.id}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                        {sub.code}
                      </span>
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {sub.name}
                      </span>
                      {todayCount > 0 && (
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums shrink-0">
                          · {todayCount} logged
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onQuickMark(sub.id, 'present', batchDate)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Present</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickMark(sub.id, 'absent', batchDate)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors whitespace-nowrap"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Absent</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickMark(sub.id, 'cancelled', batchDate)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Cancelled</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* History Filter Bar & Table */}
      <section
        aria-label="Attendance history"
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subject or topic..."
                aria-label="Search attendance records"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div
            role="tablist"
            aria-label="Filter by attendance status"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 self-start"
          >
            {(['all', 'present', 'absent', 'cancelled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarCheck2 className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-700" />
            <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
              {records.length === 0
                ? 'No attendance records logged yet'
                : 'No records match your active filters'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {records.length === 0
                ? 'Use Quick Mark above or click Detailed Entry to add your first session.'
                : 'Try clearing the search query or switching status filters.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                  <th className="py-3 px-5 whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 whitespace-nowrap">Subject</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4">Lecture Topic / Note</th>
                  <th className="py-3 px-5 text-right whitespace-nowrap">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredRecords.map((rec) => {
                  const sub = subjectMap.get(rec.subjectId);
                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-5 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {formatDisplayDate(rec.date)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 mr-2">
                          {sub?.code ?? 'N/A'}
                        </span>
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {sub?.name ?? 'Removed Subject'}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Change status for ${sub?.name ?? 'record'}`}
                          value={rec.status}
                          onChange={(e) =>
                            onUpdateStatus(rec.id, e.target.value as AttendanceStatus)
                          }
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium focus:outline-none ${
                            rec.status === 'present'
                              ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                              : rec.status === 'absent'
                              ? 'border-rose-200 dark:border-rose-900 bg-rose-50/80 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 max-w-md truncate">
                        {rec.topic || '—'}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label="Delete attendance record"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
