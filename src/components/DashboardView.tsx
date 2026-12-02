import {
  AlertCircle,
  ArrowRight,
  Ban,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Plus,
  Trash2,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AttendanceRecord,
  AttendanceStatus,
  NavTab,
  OverallStats,
  StudentProfile,
  Subject,
  SubjectStats,
  ThemeMode,
} from '../types/attendance';
import { formatDisplayDate, getTodayISO } from '../utils/attendanceMath';

interface DashboardViewProps {
  profile: StudentProfile;
  overall: OverallStats;
  subjectStats: SubjectStats[];
  subjects: Subject[];
  records: AttendanceRecord[];
  theme: ThemeMode;
  onNavigate: (tab: NavTab) => void;
  onQuickMark: (subjectId: string, status: AttendanceStatus, date?: string) => void;
  onDeleteRecord: (recordId: string) => void;
  onOpenLogModal: (subjectId?: string) => void;
  onOpenAddSubject: () => void;
}

export function DashboardView({
  profile,
  overall,
  subjectStats,
  subjects,
  records,
  theme,
  onNavigate,
  onQuickMark,
  onDeleteRecord,
  onOpenLogModal,
  onOpenAddSubject,
}: DashboardViewProps) {
  const lowAttendanceSubjects = subjectStats
    .filter((s) => s.isBelowTarget)
    .sort((a, b) => a.percentage - b.percentage);

  const recentRecords = [...records]
    .sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) return dateCmp;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 8);

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  // Prepare BarChart data per subject
  const subjectChartData = subjectStats.map((item) => ({
    code: item.subject.code,
    name: item.subject.name,
    percentage: Number(item.percentage.toFixed(1)),
    target: item.subject.targetPercentage,
    attended: item.attended,
    conducted: item.conducted,
    isBelowTarget: item.isBelowTarget,
  }));

  // Prepare Daily Activity stacked bar data across latest 10 unique dates
  const dateGroups = new Map<string, { date: string; present: number; absent: number }>();
  for (const rec of records) {
    if (rec.status === 'cancelled') continue;
    const existing = dateGroups.get(rec.date) || { date: rec.date, present: 0, absent: 0 };
    if (rec.status === 'present') existing.present += 1;
    else if (rec.status === 'absent') existing.absent += 1;
    dateGroups.set(rec.date, existing);
  }
  const dailyActivityData = [...dateGroups.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10)
    .map((d) => ({
      ...d,
      label: d.date.slice(5), // MM-DD
    }));

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const axisTick = isDark ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '8px',
    color: isDark ? '#F1F5F9' : '#0F172A',
    fontSize: '12px',
  };

  if (subjects.length === 0) {
    return (
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center max-w-2xl mx-auto mt-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
          <BookOpen className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
          Start Tracking Your Semester
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Add your enrolled subjects to calculate attendance percentages, monitor target thresholds, and record daily classes manually.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAddSubject}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Subject</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Intro Context */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {profile.program} · {profile.semester}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Attendance Overview
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Target threshold: <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">{profile.defaultThreshold}%</span> · Manual local tracking
        </p>
      </div>

      {/* 5-Card KPI Summary Strip */}
      <section aria-label="Attendance summary statistics" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Subjects</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {overall.totalSubjects}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {overall.atRiskCount > 0 ? `${overall.atRiskCount} below target` : 'All on track'}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Classes Conducted</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {overall.totalConducted}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {overall.totalCancelled} cancelled excluded
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Classes Attended</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
            {overall.totalAttended}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Verified present sessions
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Classes Missed</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {overall.totalMissed}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Recorded absences
          </p>
        </div>

        <div className="col-span-2 md:col-span-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall Attendance</p>
          <p
            className={`mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums ${
              overall.overallPercentage >= profile.defaultThreshold
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {overall.overallPercentage.toFixed(1)}%
          </p>
          <p className="mt-1.5 text-xs font-medium flex items-center gap-1.5">
            {overall.overallPercentage >= profile.defaultThreshold ? (
              <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Meets {profile.defaultThreshold}% target
              </span>
            ) : (
              <span className="text-rose-700 dark:text-rose-400 inline-flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Below {profile.defaultThreshold}% target
              </span>
            )}
          </p>
        </div>
      </section>

      {/* Low Attendance Alert Panel */}
      <section
        aria-label="Low attendance watchlist"
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {lowAttendanceSubjects.length > 0 ? (
              <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />
            ) : (
              <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            )}
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {lowAttendanceSubjects.length > 0
                  ? 'Subjects Below Required Attendance'
                  : 'All Subjects Meet Attendance Target'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lowAttendanceSubjects.length > 0
                  ? `${lowAttendanceSubjects.length} subject${lowAttendanceSubjects.length > 1 ? 's require' : ' requires'} consecutive attendance to recover.`
                  : 'Every enrolled subject currently satisfies its minimum attendance requirement.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 whitespace-nowrap shrink-0"
          >
            <span>Open What-If Planner</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {lowAttendanceSubjects.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {lowAttendanceSubjects.map((item) => (
              <div
                key={item.subject.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {item.subject.code}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.subject.name}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {item.attended}/{item.conducted} classes attended ·{' '}
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      {item.percentage.toFixed(1)}%
                    </span>{' '}
                    (target {item.subject.targetPercentage}%) · Attend next{' '}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {Number.isFinite(item.classesNeeded) ? item.classesNeeded : '—'}
                    </span>{' '}
                    {item.classesNeeded === 1 ? 'class' : 'classes'} to recover
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onQuickMark(item.subject.id, 'present', getTodayISO())}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark Present</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLogModal(item.subject.id)}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Log Date
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span>
              All {overall.totalSubjects} subjects are currently above their required minimum percentages.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              Review safe absence margins
            </button>
          </div>
        )}
      </section>

      {/* Charts Grid */}
      <section aria-label="Attendance analytics charts" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject-wise Attendance Bar Chart */}
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Attendance by Subject
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Percentage compared against {profile.defaultThreshold}% requirement line
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectChartData}
                margin={{ top: 12, right: 12, left: -16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, _name: unknown, props: { payload?: { attended?: number; conducted?: number; name?: string } }) => [
                    `${value}% (${props?.payload?.attended ?? 0}/${props?.payload?.conducted ?? 0})`,
                    props?.payload?.name || 'Attendance',
                  ]}
                />
                <ReferenceLine
                  y={profile.defaultThreshold}
                  stroke="#6366F1"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {subjectChartData.map((entry) => (
                    <Cell
                      key={entry.code}
                      fill={entry.isBelowTarget ? '#E11D48' : '#4F46E5'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Attendance Activity Stacked Bar Chart */}
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Recent Daily Activity
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Attended vs missed sessions across last {dailyActivityData.length || 0} active days
              </p>
            </div>
          </div>

          {dailyActivityData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-center px-4">
              <CalendarCheck2 className="h-8 w-8 text-slate-300 dark:text-slate-700 mb-2" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No daily logs recorded yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Log a class session to visualize daily attendance activity.
              </p>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyActivityData}
                  margin={{ top: 12, right: 12, left: -20, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: axisTick, fontSize: 11 }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: axisTick, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="present"
                    name="Present"
                    stackId="a"
                    fill="#2563EB"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="absent"
                    name="Absent"
                    stackId="a"
                    fill="#F43F5E"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Recent Attendance Records Table */}
      <section
        aria-label="Recent attendance records"
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Attendance Records
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest manually logged lecture and lab sessions
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 whitespace-nowrap shrink-0"
          >
            <span>View Full Log</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentRecords.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No attendance entries logged yet.
            </p>
            <button
              type="button"
              onClick={() => onOpenLogModal()}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log First Session</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                  <th className="py-3 px-5 whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 whitespace-nowrap">Subject</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4">Lecture Topic</th>
                  <th className="py-3 px-5 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {recentRecords.map((rec) => {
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
                        {rec.status === 'present' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Present
                          </span>
                        )}
                        {rec.status === 'absent' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Absent
                          </span>
                        )}
                        {rec.status === 'cancelled' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                            Cancelled
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate">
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
