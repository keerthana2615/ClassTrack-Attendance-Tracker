import type {
  AttendanceRecord,
  OverallStats,
  Subject,
  SubjectStats,
} from '../types/attendance';

export function calculateClassesNeeded(
  attended: number,
  conducted: number,
  targetPct: number
): number {
  if (targetPct <= 0) return 0;
  if (conducted === 0) return targetPct > 0 ? 1 : 0;
  const currentPct = (attended / conducted) * 100;
  if (currentPct >= targetPct) return 0;
  if (targetPct >= 100) {
    return attended === conducted ? 0 : Number.POSITIVE_INFINITY;
  }
  const numerator = targetPct * conducted - 100 * attended;
  const denominator = 100 - targetPct;
  return Math.max(0, Math.ceil(numerator / denominator));
}

export function calculateSafeAbsences(
  attended: number,
  conducted: number,
  targetPct: number
): number {
  if (targetPct <= 0) return Number.POSITIVE_INFINITY;
  if (conducted === 0) return 0;
  const currentPct = (attended / conducted) * 100;
  if (currentPct < targetPct) return 0;
  const numerator = 100 * attended - targetPct * conducted;
  return Math.max(0, Math.floor(numerator / targetPct));
}

export function computeSubjectStats(
  subject: Subject,
  records: AttendanceRecord[]
): SubjectStats {
  const subjectRecords = records.filter((r) => r.subjectId === subject.id);

  let loggedPresent = 0;
  let loggedAbsent = 0;
  let loggedCancelled = 0;

  for (const rec of subjectRecords) {
    if (rec.status === 'present') loggedPresent += 1;
    else if (rec.status === 'absent') loggedAbsent += 1;
    else if (rec.status === 'cancelled') loggedCancelled += 1;
  }

  const conducted = subject.initialConducted + loggedPresent + loggedAbsent;
  const attended = subject.initialAttended + loggedPresent;
  const missed = Math.max(0, conducted - attended);
  const percentage = conducted > 0 ? (attended / conducted) * 100 : 100;
  const isBelowTarget = conducted > 0 && percentage < subject.targetPercentage;

  const classesNeeded = calculateClassesNeeded(
    attended,
    conducted,
    subject.targetPercentage
  );
  const safeAbsences = calculateSafeAbsences(
    attended,
    conducted,
    subject.targetPercentage
  );

  return {
    subject,
    conducted,
    attended,
    missed,
    cancelled: loggedCancelled,
    percentage,
    isBelowTarget,
    classesNeeded,
    safeAbsences,
  };
}

export function computeOverallStats(
  subjects: Subject[],
  records: AttendanceRecord[]
): { subjectStats: SubjectStats[]; overall: OverallStats } {
  const subjectStats = subjects.map((sub) => computeSubjectStats(sub, records));

  let totalConducted = 0;
  let totalAttended = 0;
  let totalMissed = 0;
  let totalCancelled = 0;
  let atRiskCount = 0;
  let onTrackCount = 0;

  for (const s of subjectStats) {
    totalConducted += s.conducted;
    totalAttended += s.attended;
    totalMissed += s.missed;
    totalCancelled += s.cancelled;
    if (s.isBelowTarget) atRiskCount += 1;
    else onTrackCount += 1;
  }

  const overallPercentage =
    totalConducted > 0 ? (totalAttended / totalConducted) * 100 : 100;

  return {
    subjectStats,
    overall: {
      totalSubjects: subjects.length,
      totalConducted,
      totalAttended,
      totalMissed,
      totalCancelled,
      overallPercentage,
      atRiskCount,
      onTrackCount,
    },
  };
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildAttendanceCSV(
  subjects: Subject[],
  records: AttendanceRecord[]
): string {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const header = ['Date', 'Subject Code', 'Subject Name', 'Status', 'Lecture Topic'];
  const rows = [...records]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((rec) => {
      const sub = subjectMap.get(rec.subjectId);
      const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
      return [
        escape(rec.date),
        escape(sub?.code ?? 'N/A'),
        escape(sub?.name ?? 'Deleted Subject'),
        escape(rec.status.toUpperCase()),
        escape(rec.topic || ''),
      ].join(',');
    });

  return [header.join(','), ...rows].join('\n');
}
