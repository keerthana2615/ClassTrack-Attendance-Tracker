import { useRef, useState } from 'react';
import {
  Check,
  Download,
  Info,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AttendanceRecord,
  StudentProfile,
  Subject,
  ThemeMode,
} from '../types/attendance';
import { buildAttendanceCSV, getTodayISO } from '../utils/attendanceMath';

interface SettingsViewProps {
  profile: StudentProfile;
  theme: ThemeMode;
  subjects: Subject[];
  records: AttendanceRecord[];
  onSaveProfile: (profile: StudentProfile) => void;
  onToggleTheme: (mode: ThemeMode) => void;
  onImportBackup: (data: {
    profile?: StudentProfile;
    subjects: Subject[];
    records: AttendanceRecord[];
  }) => void;
  onRequestResetSample: () => void;
  onRequestClearAll: () => void;
}

export function SettingsView({
  profile,
  theme,
  subjects,
  records,
  onSaveProfile,
  onToggleTheme,
  onImportBackup,
  onRequestResetSample,
  onRequestClearAll,
}: SettingsViewProps) {
  const [name, setName] = useState(profile.name);
  const [rollNumber, setRollNumber] = useState(profile.rollNumber);
  const [program, setProgram] = useState(profile.program);
  const [semester, setSemester] = useState(profile.semester);
  const [defaultThreshold, setDefaultThreshold] = useState(String(profile.defaultThreshold));
  const [savedNotice, setSavedNotice] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numThreshold = Math.max(1, Math.min(100, Number(defaultThreshold) || 75));
    onSaveProfile({
      name: name.trim() || 'Student',
      rollNumber: rollNumber.trim(),
      program: program.trim() || 'B.Tech AI & ML',
      semester: semester.trim() || 'Current Semester',
      defaultThreshold: numThreshold,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleExportJSON = () => {
    const payload = {
      app: 'ClassTrack',
      exportedAt: new Date().toISOString(),
      profile,
      subjects,
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `classtrack-backup-${getTodayISO()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const csv = buildAttendanceCSV(subjects, records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `classtrack-report-${getTodayISO()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportSuccess('');

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.records)) {
          setImportError('Invalid backup file: expected subjects and records arrays.');
          return;
        }
        onImportBackup({
          profile: parsed.profile,
          subjects: parsed.subjects,
          records: parsed.records,
        });
        setImportSuccess(
          `Imported ${parsed.subjects.length} subjects and ${parsed.records.length} records.`
        );
      } catch {
        setImportError('Unable to parse JSON file. Please choose a valid ClassTrack backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Settings & Data
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your academic profile, appearance preferences, and local browser backups.
        </p>
      </div>

      {/* Student Profile Form */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Academic Profile & Target
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Used to personalize your dashboard and set the default minimum attendance threshold.
        </p>

        <form onSubmit={handleProfileSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Student Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="prof-roll"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Roll / Registration ID
              </label>
              <input
                id="prof-roll"
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="prof-program"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Degree / Program
              </label>
              <input
                id="prof-program"
                type="text"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="prof-semester"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Semester
              </label>
              <input
                id="prof-semester"
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="max-w-xs">
            <label
              htmlFor="prof-threshold"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Default Required Attendance (%)
            </label>
            <input
              id="prof-threshold"
              type="number"
              min={1}
              max={100}
              value={defaultThreshold}
              onChange={(e) => setDefaultThreshold(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-mono tabular-nums focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2 min-h-[40px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
            >
              Save Profile
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="h-4 w-4" aria-hidden="true" />
                Saved to local storage
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Theme Appearance */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Appearance Theme
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Switch between crisp daylight mode and low-glare dark mode.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 self-start">
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-slate-800 text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </section>

      {/* Data Backup & Reset */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Data Backup & Management
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Export your attendance records or restore from a saved JSON backup.
          </p>
        </div>

        {importError && (
          <div className="rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
            {importError}
          </div>
        )}
        {importSuccess && (
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {importSuccess}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV Report</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Import JSON Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRequestResetSample}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-indigo-200 dark:border-indigo-900 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Load Sample B.Tech Data</span>
          </button>

          <button
            type="button"
            onClick={onRequestClearAll}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear All Data</span>
          </button>
        </div>
      </section>

      {/* Standalone Notice */}
      <section className="rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          ClassTrack is a standalone academic attendance management tool. All subjects, records, and preferences are entered manually by the student and persisted locally in browser storage (<span className="font-mono">localStorage</span>) without external university LMS integration.
        </p>
      </section>
    </div>
  );
}
