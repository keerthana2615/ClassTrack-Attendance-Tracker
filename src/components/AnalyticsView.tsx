import { useState } from 'react';
import { Calculator, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AttendanceRecord,
  OverallStats,
  StudentProfile,
  SubjectStats,
  ThemeMode,
} from '../types/attendance';

interface AnalyticsViewProps {
  profile: StudentProfile;
  overall: OverallStats;
  subjectStats: SubjectStats[];
  records: AttendanceRecord[];
  theme: ThemeMode;
}

export function AnalyticsView({
  profile,
  overall,
  subjectStats,
  records,
  theme,
}: AnalyticsViewProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('overall');
  const [addPresent, setAddPresent] = useState<number>(3);
  const [addAbsent, setAddAbsent] = useState<number>(0);

  const selectedStat =
    selectedSubjectId === 'overall'
      ? null
      : subjectStats.find((s) => s.subject.id === selectedSubjectId) || null;

  const baseAttended = selectedStat ? selectedStat.attended : overall.totalAttended;
  const baseConducted = selectedStat ? selectedStat.conducted : overall.totalConducted;
  const targetPct = selectedStat
    ? selectedStat.subject.targetPercentage
    : profile.defaultThreshold;

  const currentPct = baseConducted > 0 ? (baseAttended / baseConducted) * 100 : 100;
  const projectedAttended = baseAttended + addPresent;
  const projectedConducted = baseConducted + addPresent + addAbsent;
  const projectedPct =
    projectedConducted > 0 ? (projectedAttended / projectedConducted) * 100 : 100;
  const deltaPct = projectedPct - currentPct;

  // Chart 1: Attended vs Missed per Subject
  const comparisonData = subjectStats.map((item) => ({
    code: item.subject.code,
    name: item.subject.name,
    Attended: item.attended,
    Missed: item.missed,
  }));

  // Chart 2: Chronological Cumulative Attendance Percentage across logged dates
  const chronologicalRecords = [...records]
    .filter((r) => r.status !== 'cancelled')
    .sort((a, b) => a.date.localeCompare(b.date));

  const baselineAttended = subjectStats.reduce(
    (sum, s) => sum + s.subject.initialAttended,
    0
  );
  const baselineConducted = subjectStats.reduce(
    (sum, s) => sum + s.subject.initialConducted,
    0
  );

  let runningAttended = baselineAttended;
  let runningConducted = baselineConducted;

  const trendByDate = new Map<string, number>();
  for (const rec of chronologicalRecords) {
    runningConducted += 1;
    if (rec.status === 'present') runningAttended += 1;
    const pct = runningConducted > 0 ? (runningAttended / runningConducted) * 100 : 100;
    trendByDate.set(rec.date, Number(pct.toFixed(1)));
  }

  const trendData = [...trendByDate.entries()].map(([date, percentage]) => ({
    date: date.slice(5),
    fullDate: date,
    percentage,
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Analytics & Attendance Planner
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Visualize subject breakdowns, cumulative trends, and simulate future attendance scenarios.
        </p>
      </div>

      {/* Interactive What-If Simulator */}
      <section
        aria-label="What-if attendance simulator"
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200 dark:border-slate-800">
          <Calculator className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              What-If Attendance Simulator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Preview how upcoming attended or missed classes affect your percentage.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label
                htmlFor="sim-subject"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Target Scope
              </label>
              <select
                id="sim-subject"
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              >
                <option value="overall">Overall Semester Attendance</option>
                {subjectStats.map((s) => (
                  <option key={s.subject.id} value={s.subject.id}>
                    {s.subject.code} — {s.subject.name} ({s.percentage.toFixed(1)}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label
                    htmlFor="sim-present"
                    className="font-medium text-slate-700 dark:text-slate-300"
                  >
                    Upcoming Classes Attended
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                    +{addPresent}
                  </span>
                </div>
                <input
                  id="sim-present"
                  type="range"
                  min={0}
                  max={25}
                  value={addPresent}
                  onChange={(e) => setAddPresent(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label
                    htmlFor="sim-absent"
                    className="font-medium text-slate-700 dark:text-slate-300"
                  >
                    Upcoming Classes Missed
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                    +{addAbsent}
                  </span>
                </div>
                <input
                  id="sim-absent"
                  type="range"
                  min={0}
                  max={15}
                  value={addAbsent}
                  onChange={(e) => setAddAbsent(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 pt-4 lg:pt-0 lg:pl-6 lg:border-l border-t lg:border-t-0 border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Projected Attendance
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Target {targetPct}%
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span
                className={`font-display text-4xl font-bold tabular-nums ${
                  projectedPct >= targetPct
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {projectedPct.toFixed(1)}%
              </span>
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  deltaPct >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {deltaPct >= 0 ? `+${deltaPct.toFixed(1)}%` : `${deltaPct.toFixed(1)}%`}
              </span>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums space-y-1">
              <p>
                Projected count: <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{projectedAttended}/{projectedConducted}</span> classes
              </p>
              <p className="inline-flex items-center gap-1.5 font-medium">
                {projectedPct >= targetPct ? (
                  <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Above {targetPct}% threshold
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Still {(targetPct - projectedPct).toFixed(1)}% short of {targetPct}%
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Attended vs Missed Classes
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Total conducted breakdown per subject
          </p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonData}
                margin={{ top: 10, right: 12, left: -16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="code"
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Attended" fill="#4F46E5" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Missed" fill="#F43F5E" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Cumulative Attendance Trend
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Overall semester percentage trajectory across logged class dates
          </p>

          {trendData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              Log attendance sessions across dates to view your cumulative trajectory.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 8 }}
                >
                  <defs>
                    <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: axisTick, fontSize: 11 }}
                    axisLine={{ stroke: gridStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: axisTick, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown) => [`${value}%`, 'Overall Attendance']}
                  />
                  <ReferenceLine
                    y={profile.defaultThreshold}
                    stroke="#6366F1"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="percentage"
                    stroke="#4F46E5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#trendGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Requirement Matrix */}
      <section
        aria-label="Subject requirement matrix"
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Subject-Wise Standing & Margin Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                <th className="py-3 px-5 whitespace-nowrap">Subject</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Conducted</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Attended</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Missed</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Current %</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Target %</th>
                <th className="py-3 px-5 text-right whitespace-nowrap">Outlook</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm tabular-nums">
              {subjectStats.map((s) => (
                <tr
                  key={s.subject.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-5 whitespace-nowrap">
                    <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 mr-2">
                      {s.subject.code}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {s.subject.name}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                    {s.conducted}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                    {s.attended}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                    {s.missed}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-mono text-xs font-semibold ${
                      s.isBelowTarget
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {s.conducted > 0 ? `${s.percentage.toFixed(1)}%` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                    {s.subject.targetPercentage}%
                  </td>
                  <td className="py-3 px-5 text-right text-xs whitespace-nowrap">
                    {s.conducted === 0 ? (
                      <span className="text-slate-400">No classes yet</span>
                    ) : s.isBelowTarget ? (
                      <span className="font-medium text-rose-600 dark:text-rose-400">
                        Need +{Number.isFinite(s.classesNeeded) ? s.classesNeeded : '—'} classes
                      </span>
                    ) : (
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Can miss {Number.isFinite(s.safeAbsences) ? s.safeAbsences : '∞'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
