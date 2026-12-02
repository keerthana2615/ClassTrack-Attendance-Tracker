export type AttendanceStatus = 'present' | 'absent' | 'cancelled';

export type NavTab = 'dashboard' | 'subjects' | 'attendance' | 'analytics' | 'settings';

export type ThemeMode = 'light' | 'dark';

export interface Subject {
  id: string;
  code: string;
  name: string;
  instructor: string;
  credits: number;
  targetPercentage: number;
  initialConducted: number;
  initialAttended: number;
  accentColor: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  topic: string;
  createdAt: string;
}

export interface StudentProfile {
  name: string;
  rollNumber: string;
  program: string;
  semester: string;
  defaultThreshold: number;
}

export interface SubjectStats {
  subject: Subject;
  conducted: number;
  attended: number;
  missed: number;
  cancelled: number;
  percentage: number;
  isBelowTarget: boolean;
  classesNeeded: number;
  safeAbsences: number;
}

export interface OverallStats {
  totalSubjects: number;
  totalConducted: number;
  totalAttended: number;
  totalMissed: number;
  totalCancelled: number;
  overallPercentage: number;
  atRiskCount: number;
  onTrackCount: number;
}
