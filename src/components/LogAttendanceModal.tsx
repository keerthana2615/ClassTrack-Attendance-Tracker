import { useEffect, useState } from 'react';
import { Ban, CheckCircle2, X, XCircle } from 'lucide-react';
import type { AttendanceStatus, Subject } from '../types/attendance';
import { getTodayISO } from '../utils/attendanceMath';

interface LogAttendanceModalProps {
  open: boolean;
  subjects: Subject[];
  defaultSubjectId?: string;
  onClose: () => void;
  onSave: (payload: {
    subjectId: string;
    date: string;
    status: AttendanceStatus;
    topic: string;
  }) => void;
}

export function LogAttendanceModal({
  open,
  subjects,
  defaultSubjectId,
  onClose,
  onSave,
}: LogAttendanceModalProps) {
  const [subjectId, setSubjectId] = useState(defaultSubjectId || subjects[0]?.id || '');
  const [date, setDate] = useState(getTodayISO());
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [topic, setTopic] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setSubjectId(defaultSubjectId || subjects[0]?.id || '');
      setDate(getTodayISO());
      setStatus('present');
      setTopic('');
      setError('');
    }
  }, [open, defaultSubjectId, subjects]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) {
      setError('Please add and select a subject first.');
      return;
    }
    if (!date) {
      setError('Please choose a valid class date.');
      return;
    }
    onSave({
      subjectId,
      date,
      status,
      topic: topic.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-attendance-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2
              id="log-attendance-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Log Class Attendance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Manually record a lecture or lab session for any date.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {subjects.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              You have no subjects yet. Add a subject first before logging attendance.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 px-4 py-2 min-h-[40px] rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="log-subject"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Subject
              </label>
              <select
                id="log-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} — {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="log-date"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Class Date
              </label>
              <input
                id="log-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Attendance Status
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('present')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 min-h-[42px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                    status === 'present'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Present</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('absent')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 min-h-[42px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                    status === 'absent'
                      ? 'border-rose-600 bg-rose-50 text-rose-700 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Absent</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('cancelled')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 min-h-[42px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                    status === 'cancelled'
                      ? 'border-slate-500 bg-slate-100 text-slate-900 dark:border-slate-400 dark:bg-slate-800 dark:text-slate-100'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Cancelled</span>
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Cancelled classes are saved in history without affecting your percentage.
              </p>
            </div>

            <div>
              <label
                htmlFor="log-topic"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Lecture Topic or Note (Optional)
              </label>
              <input
                id="log-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Backpropagation & Gradient Descent"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 min-h-[40px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
              >
                Save Record
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
