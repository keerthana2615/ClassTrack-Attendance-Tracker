import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { AttendanceStatus, Subject, SubjectStats } from '../types/attendance';
import { getTodayISO } from '../utils/attendanceMath';

interface SubjectsViewProps {
  subjectStats: SubjectStats[];
  onAddSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onQuickMark: (subjectId: string, status: AttendanceStatus, date?: string) => void;
  onOpenLogModal: (subjectId: string) => void;
}

type SubjectFilter = 'all' | 'below' | 'ontrack';

export function SubjectsView({
  subjectStats,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onQuickMark,
  onOpenLogModal,
}: SubjectsViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<SubjectFilter>('all');

  const filtered = subjectStats.filter((item) => {
    const matchesSearch =
      item.subject.name.toLowerCase().includes(search.toLowerCase()) ||
      item.subject.code.toLowerCase().includes(search.toLowerCase()) ||
      item.subject.instructor.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'below') return item.isBelowTarget;
    if (filter === 'ontrack') return !item.isBelowTarget;
    return true;
  });

  const belowCount = subjectStats.filter((s) => s.isBelowTarget).length;
  const onTrackCount = subjectStats.length - belowCount;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Enrolled Subjects
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage courses, baseline counts, and minimum required attendance thresholds.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddSubject}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code, subject, or instructor..."
            aria-label="Search subjects"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter subjects by attendance status"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            All ({subjectStats.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'below'}
            onClick={() => setFilter('below')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === 'below'
                ? 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Below Target ({belowCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'ontrack'}
            onClick={() => setFilter('ontrack')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === 'ontrack'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            On Track ({onTrackCount})
          </button>
        </div>
      </div>

      {/* Subject Cards Grid */}
      {subjectStats.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-700" />
          <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No subjects added yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add your academic subjects to start tracking classes and percentages.
          </p>
          <button
            type="button"
            onClick={onAddSubject}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Subject</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No subjects match your current search or filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="mt-3 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const { subject } = item;
            const pctClamped = Math.max(0, Math.min(100, item.percentage));

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  {/* Metadata Line & Edit/Delete */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                          {subject.code}
                        </span>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                        <span className="tabular-nums">{subject.credits} Credits</span>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                        <span>{subject.instructor}</span>
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {subject.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditSubject(subject)}
                        aria-label={`Edit ${subject.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject)}
                        aria-label={`Delete ${subject.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Percentage & Progress Bar */}
                  <div className="mt-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`font-display text-3xl font-bold tabular-nums ${
                          item.isBelowTarget
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.conducted > 0 ? `${item.percentage.toFixed(1)}%` : '—'}
                      </span>
                      <span className="text-xs font-medium inline-flex items-center gap-1">
                        {item.isBelowTarget ? (
                          <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Below {subject.targetPercentage}%
                          </span>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Target {subject.targetPercentage}% met
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="relative mt-2.5 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          item.isBelowTarget ? 'bg-rose-600' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${item.conducted > 0 ? pctClamped : 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Attended</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {item.attended}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Conducted</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {item.conducted}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Missed</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {item.missed}
                      </p>
                    </div>
                  </div>

                  {/* Advisory Message */}
                  <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {item.conducted === 0 ? (
                      'No classes conducted yet.'
                    ) : item.isBelowTarget ? (
                      <>
                        Attend the next{' '}
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          {Number.isFinite(item.classesNeeded) ? item.classesNeeded : '—'}
                        </span>{' '}
                        {item.classesNeeded === 1 ? 'class' : 'classes'} in a row to reach{' '}
                        {subject.targetPercentage}%.
                      </>
                    ) : (
                      <>
                        Safe margin:{' '}
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {Number.isFinite(item.safeAbsences) ? item.safeAbsences : '∞'}
                        </span>{' '}
                        {item.safeAbsences === 1 ? 'absence' : 'absences'} available while staying at{' '}
                        {subject.targetPercentage}%+.
                      </>
                    )}
                  </p>
                </div>

                {/* Quick Mark Actions */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onQuickMark(subject.id, 'present', getTodayISO())}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-lg border border-emerald-200 dark:border-emerald-900/80 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>+ Present</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickMark(subject.id, 'absent', getTodayISO())}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-lg border border-rose-200 dark:border-rose-900/80 bg-rose-50/70 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors whitespace-nowrap"
                  >
                    <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>+ Absent</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLogModal(subject.id)}
                    aria-label={`Log session with topic for ${subject.name}`}
                    title="Log with date & topic"
                    className="inline-flex items-center justify-center h-[38px] w-[38px] shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <CalendarPlus className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
