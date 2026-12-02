import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Subject } from '../types/attendance';

interface SubjectFormModalProps {
  open: boolean;
  editingSubject: Subject | null;
  defaultThreshold: number;
  onClose: () => void;
  onSave: (data: {
    code: string;
    name: string;
    instructor: string;
    credits: number;
    targetPercentage: number;
    initialConducted: number;
    initialAttended: number;
    accentColor: string;
  }) => void;
}

const ACCENT_SWATCHES = [
  { label: 'Indigo', value: '#4F46E5' },
  { label: 'Blue', value: '#2563EB' },
  { label: 'Violet', value: '#7C3AED' },
  { label: 'Royal Blue', value: '#3B82F6' },
  { label: 'Periwinkle', value: '#6366F1' },
  { label: 'Purple', value: '#8B5CF6' },
];

export function SubjectFormModal({
  open,
  editingSubject,
  defaultThreshold,
  onClose,
  onSave,
}: SubjectFormModalProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [credits, setCredits] = useState('4');
  const [targetPercentage, setTargetPercentage] = useState(String(defaultThreshold));
  const [initialConducted, setInitialConducted] = useState('0');
  const [initialAttended, setInitialAttended] = useState('0');
  const [accentColor, setAccentColor] = useState(ACCENT_SWATCHES[0].value);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      if (editingSubject) {
        setCode(editingSubject.code);
        setName(editingSubject.name);
        setInstructor(editingSubject.instructor);
        setCredits(String(editingSubject.credits));
        setTargetPercentage(String(editingSubject.targetPercentage));
        setInitialConducted(String(editingSubject.initialConducted));
        setInitialAttended(String(editingSubject.initialAttended));
        setAccentColor(editingSubject.accentColor);
      } else {
        setCode('');
        setName('');
        setInstructor('');
        setCredits('4');
        setTargetPercentage(String(defaultThreshold));
        setInitialConducted('0');
        setInitialAttended('0');
        setAccentColor(ACCENT_SWATCHES[0].value);
      }
      setError('');
    }
  }, [open, editingSubject, defaultThreshold]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();
    const numCredits = Math.max(1, Math.min(10, Number(credits) || 3));
    const numTarget = Math.max(1, Math.min(100, Number(targetPercentage) || 75));
    const numConducted = Math.max(0, Math.floor(Number(initialConducted) || 0));
    const numAttended = Math.max(0, Math.floor(Number(initialAttended) || 0));

    if (!trimmedCode || !trimmedName) {
      setError('Subject code and subject name are required.');
      return;
    }

    if (numAttended > numConducted) {
      setError('Initial attended classes cannot exceed initial conducted classes.');
      return;
    }

    onSave({
      code: trimmedCode,
      name: trimmedName,
      instructor: instructor.trim() || 'Faculty Assigned',
      credits: numCredits,
      targetPercentage: numTarget,
      initialConducted: numConducted,
      initialAttended: numAttended,
      accentColor,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2
              id="subject-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {editingSubject ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Configure course details and minimum required attendance percentage.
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="sub-code"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Course Code
              </label>
              <input
                id="sub-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. AI301"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono uppercase focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="sub-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Subject Name
              </label>
              <input
                id="sub-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Machine Learning"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="sub-instructor"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Instructor Name
              </label>
              <input
                id="sub-instructor"
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="e.g. Dr. Kavitha Rao"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="sub-credits"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Credits
              </label>
              <input
                id="sub-credits"
                type="number"
                min="1"
                max="10"
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="sub-target"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Required %
              </label>
              <input
                id="sub-target"
                type="number"
                min="1"
                max="100"
                value={targetPercentage}
                onChange={(e) => setTargetPercentage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="sub-init-conducted"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Baseline Conducted
              </label>
              <input
                id="sub-init-conducted"
                type="number"
                min="0"
                value={initialConducted}
                onChange={(e) => setInitialConducted(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="sub-init-attended"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Baseline Attended
              </label>
              <input
                id="sub-init-attended"
                type="number"
                min="0"
                value={initialAttended}
                onChange={(e) => setInitialAttended(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Chart Color Accent
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => setAccentColor(swatch.value)}
                  aria-label={`Select ${swatch.label} accent`}
                  className={`h-8 w-8 rounded-lg transition-transform ${
                    accentColor === swatch.value
                      ? 'ring-2 ring-offset-2 ring-indigo-600 dark:ring-offset-slate-900 scale-105'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: swatch.value }}
                />
              ))}
            </div>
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
              {editingSubject ? 'Save Changes' : 'Add Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
