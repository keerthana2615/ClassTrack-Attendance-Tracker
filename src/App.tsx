import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { AttendanceLogView } from './components/AttendanceLogView';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { LogAttendanceModal } from './components/LogAttendanceModal';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SubjectFormModal } from './components/SubjectFormModal';
import { SubjectsView } from './components/SubjectsView';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_PROFILE,
  SAMPLE_RECORDS,
  SAMPLE_SUBJECTS,
} from './data/sampleData';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  AttendanceRecord,
  AttendanceStatus,
  NavTab,
  StudentProfile,
  Subject,
  ThemeMode,
} from './types/attendance';
import { computeOverallStats, getTodayISO } from './utils/attendanceMath';

type ConfirmState =
  | { type: 'delete-subject'; subject: Subject }
  | { type: 'delete-record'; recordId: string }
  | { type: 'reset-sample' }
  | { type: 'clear-all' }
  | null;

export default function App() {
  const [subjects, setSubjects] = useLocalStorage<Subject[]>(
    'classtrack_subjects_v1',
    SAMPLE_SUBJECTS
  );
  const [records, setRecords] = useLocalStorage<AttendanceRecord[]>(
    'classtrack_records_v1',
    SAMPLE_RECORDS
  );
  const [profile, setProfile] = useLocalStorage<StudentProfile>(
    'classtrack_profile_v1',
    DEFAULT_PROFILE
  );
  const [theme, setTheme] = useLocalStorage<ThemeMode>(
    'classtrack_theme_v1',
    'light'
  );

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logDefaultSubjectId, setLogDefaultSubjectId] = useState<string | undefined>(
    undefined
  );

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const { subjectStats, overall } = useMemo(
    () => computeOverallStats(subjects, records),
    [subjects, records]
  );

  const handleOpenLogModal = (subjectId?: string) => {
    setLogDefaultSubjectId(subjectId);
    setLogModalOpen(true);
  };

  const handleQuickMark = (
    subjectId: string,
    status: AttendanceStatus,
    date: string = getTodayISO()
  ) => {
    const sub = subjects.find((s) => s.id === subjectId);
    const newRecord: AttendanceRecord = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      subjectId,
      date,
      status,
      topic: '',
      createdAt: new Date().toISOString(),
    };
    setRecords((prev) => [newRecord, ...prev]);
    showToast(
      `Marked ${status} for ${sub ? sub.code : 'subject'}`
    );
  };

  const handleSaveLogRecord = (payload: {
    subjectId: string;
    date: string;
    status: AttendanceStatus;
    topic: string;
  }) => {
    const sub = subjects.find((s) => s.id === payload.subjectId);
    const newRecord: AttendanceRecord = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      subjectId: payload.subjectId,
      date: payload.date,
      status: payload.status,
      topic: payload.topic,
      createdAt: new Date().toISOString(),
    };
    setRecords((prev) => [newRecord, ...prev]);
    showToast(`Saved ${payload.status} entry for ${sub ? sub.code : 'subject'}`);
  };

  const handleUpdateRecordStatus = (recordId: string, status: AttendanceStatus) => {
    setRecords((prev) =>
      prev.map((rec) => (rec.id === recordId ? { ...rec, status } : rec))
    );
    showToast(`Updated record status to ${status}`);
  };

  const handleSaveSubject = (data: {
    code: string;
    name: string;
    instructor: string;
    credits: number;
    targetPercentage: number;
    initialConducted: number;
    initialAttended: number;
    accentColor: string;
  }) => {
    if (editingSubject) {
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === editingSubject.id ? { ...s, ...data } : s
        )
      );
      showToast(`Updated ${data.code}`);
      setEditingSubject(null);
    } else {
      const newSub: Subject = {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...data,
        createdAt: new Date().toISOString(),
      };
      setSubjects((prev) => [...prev, newSub]);
      showToast(`Added ${data.code} — ${data.name}`);
    }
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;

    if (confirmState.type === 'delete-subject') {
      const targetId = confirmState.subject.id;
      const code = confirmState.subject.code;
      setSubjects((prev) => prev.filter((s) => s.id !== targetId));
      setRecords((prev) => prev.filter((r) => r.subjectId !== targetId));
      showToast(`Removed ${code} and its attendance records`);
    } else if (confirmState.type === 'delete-record') {
      const recId = confirmState.recordId;
      setRecords((prev) => prev.filter((r) => r.id !== recId));
      showToast('Deleted attendance record');
    } else if (confirmState.type === 'reset-sample') {
      setSubjects(SAMPLE_SUBJECTS);
      setRecords(SAMPLE_RECORDS);
      setProfile(DEFAULT_PROFILE);
      showToast('Loaded sample B.Tech AI & ML semester data');
    } else if (confirmState.type === 'clear-all') {
      setSubjects([]);
      setRecords([]);
      showToast('Cleared all subjects and attendance records');
    }

    setConfirmState(null);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={profile}
        atRiskCount={overall.atRiskCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeTab={activeTab}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenLogModal={() => handleOpenLogModal()}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              overall={overall}
              subjectStats={subjectStats}
              subjects={subjects}
              records={records}
              theme={theme}
              onNavigate={setActiveTab}
              onQuickMark={handleQuickMark}
              onDeleteRecord={(recordId) =>
                setConfirmState({ type: 'delete-record', recordId })
              }
              onOpenLogModal={handleOpenLogModal}
              onOpenAddSubject={() => {
                setEditingSubject(null);
                setSubjectModalOpen(true);
              }}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              subjectStats={subjectStats}
              onAddSubject={() => {
                setEditingSubject(null);
                setSubjectModalOpen(true);
              }}
              onEditSubject={(sub) => {
                setEditingSubject(sub);
                setSubjectModalOpen(true);
              }}
              onDeleteSubject={(sub) =>
                setConfirmState({ type: 'delete-subject', subject: sub })
              }
              onQuickMark={handleQuickMark}
              onOpenLogModal={handleOpenLogModal}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceLogView
              subjects={subjects}
              records={records}
              onQuickMark={handleQuickMark}
              onUpdateStatus={handleUpdateRecordStatus}
              onDeleteRecord={(recordId) =>
                setConfirmState({ type: 'delete-record', recordId })
              }
              onOpenLogModal={handleOpenLogModal}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              profile={profile}
              overall={overall}
              subjectStats={subjectStats}
              records={records}
              theme={theme}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              theme={theme}
              subjects={subjects}
              records={records}
              onSaveProfile={(updated) => {
                setProfile(updated);
                showToast('Saved academic profile');
              }}
              onToggleTheme={setTheme}
              onImportBackup={(data) => {
                if (data.profile) setProfile(data.profile);
                setSubjects(data.subjects);
                setRecords(data.records);
                showToast('Backup restored successfully');
              }}
              onRequestResetSample={() => setConfirmState({ type: 'reset-sample' })}
              onRequestClearAll={() => setConfirmState({ type: 'clear-all' })}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <LogAttendanceModal
        open={logModalOpen}
        subjects={subjects}
        defaultSubjectId={logDefaultSubjectId}
        onClose={() => setLogModalOpen(false)}
        onSave={handleSaveLogRecord}
      />

      <SubjectFormModal
        open={subjectModalOpen}
        editingSubject={editingSubject}
        defaultThreshold={profile.defaultThreshold}
        onClose={() => {
          setSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
      />

      <ConfirmModal
        open={confirmState !== null}
        title={
          confirmState?.type === 'delete-subject'
            ? `Delete ${confirmState.subject.code}?`
            : confirmState?.type === 'delete-record'
            ? 'Delete Attendance Record?'
            : confirmState?.type === 'reset-sample'
            ? 'Load Sample Semester Data?'
            : 'Clear All Attendance Data?'
        }
        description={
          confirmState?.type === 'delete-subject'
            ? `This will permanently remove "${confirmState.subject.name}" and all of its logged attendance entries from local storage.`
            : confirmState?.type === 'delete-record'
            ? 'This attendance entry will be permanently removed and your subject percentage will recalculate immediately.'
            : confirmState?.type === 'reset-sample'
            ? 'Your current subjects and records will be replaced with the sample B.Tech AI & ML semester dataset.'
            : 'All enrolled subjects and attendance logs will be permanently cleared so you can start from scratch.'
        }
        confirmLabel={
          confirmState?.type === 'reset-sample' ? 'Load Sample Data' : 'Delete'
        }
        destructive={confirmState?.type !== 'reset-sample'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white px-4 py-2.5 text-xs font-medium border border-slate-700 shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
