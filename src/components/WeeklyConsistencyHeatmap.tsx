import React, { useState, useMemo } from 'react';
import { Calendar } from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';
import { toLocalISODate, formatDate, getBaseExerciseName, countEffectiveSets } from '../lib/calculations';
import { HeatmapRange } from './ConsistencyHeatmap';

interface WeeklyConsistencyHeatmapProps {
  title?: string;
  defaultRange?: HeatmapRange;
  range?: HeatmapRange;
  onRangeChange?: (range: HeatmapRange) => void;
  hideRangeSelector?: boolean;
  className?: string;
}

interface WeeklyBucketData {
  weekIndex: number;
  startDateStr: string;
  endDateStr: string;
  rangeLabel: string;
  monthLabel?: string;
  activeDaysCount: number;
  setsCount: number;
  movements: string[];
  level: 0 | 1 | 2 | 3 | 4;
  isCurrentWeek: boolean;
}

export const WeeklyConsistencyHeatmap: React.FC<WeeklyConsistencyHeatmapProps> = ({
  title = 'Weekly Consistency Heatmap',
  defaultRange = '180d',
  range: controlledRange,
  onRangeChange,
  hideRangeSelector = false,
  className = '',
}) => {
  const { sessions, routines } = useWorkout();
  const [internalRange, setInternalRange] = useState<HeatmapRange>(defaultRange);
  const range = controlledRange ?? internalRange;
  const handleSetRange = (next: HeatmapRange) => {
    setInternalRange(next);
    onRangeChange?.(next);
  };
  const [hoveredWeek, setHoveredWeek] = useState<WeeklyBucketData | null>(null);

  // Map active workout days by local date string (YYYY-MM-DD)
  const activityMap = useMemo(() => {
    const map = new Map<
      string,
      {
        count: number;
        setsCount: number;
        movements: string[];
      }
    >();
    const entriesByDate = new Map<string, { exercise_name: string; sets?: unknown[] }[]>();

    sessions.forEach((s) => {
      const sessionDate = s.completed_at || s.started_at;
      if (!sessionDate) return;
      const dateStr = toLocalISODate(new Date(sessionDate));
      const existing = map.get(dateStr) || {
        count: 0,
        setsCount: 0,
        movements: [],
      };
      const dateEntries = entriesByDate.get(dateStr) || [];

      existing.count += 1;

      (s.logged_exercises || []).forEach((le) => {
        dateEntries.push(le);
        const baseName = getBaseExerciseName(le.exercise_name);
        if (baseName && !existing.movements.includes(baseName)) {
          existing.movements.push(baseName);
        }
      });

      existing.setsCount = countEffectiveSets(dateEntries);
      entriesByDate.set(dateStr, dateEntries);

      if (existing.movements.length === 0 && s.routine_name && !existing.movements.includes(s.routine_name)) {
        existing.movements.push(s.routine_name);
      }

      map.set(dateStr, existing);
    });

    routines.forEach((r) => {
      if (r.last_completed_at) {
        const dateStr = toLocalISODate(new Date(r.last_completed_at));
        if (!map.has(dateStr)) {
          map.set(dateStr, {
            count: 1,
            setsCount: (r.exercises || []).reduce((acc, e) => acc + (e.target_sets || 3), 0),
            movements: [r.name],
          });
        }
      }
    });

    return map;
  }, [sessions, routines]);

  // Earliest recorded workout date
  const earliestSessionDateStr = useMemo(() => {
    let earliest: string | null = null;
    const todayStr = toLocalISODate(new Date());

    for (const [dateStr, act] of activityMap.entries()) {
      if (act.count > 0 && dateStr <= todayStr) {
        if (!earliest || dateStr < earliest) {
          earliest = dateStr;
        }
      }
    }

    return earliest;
  }, [activityMap]);

  const numWeeks = useMemo(() => {
    return range === '365d' ? 52 : 26;
  }, [range]);

  const {
    weeks,
    activeWeeksCount,
    trackedWeeksCount,
    avgSessionsPerWeek,
    firstSessionDate,
  } = useMemo(() => {
    const now = new Date();
    const todayStr = toLocalISODate(now);
    const todayMonIndex = (now.getDay() + 6) % 7;

    const startMonday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - todayMonIndex - (numWeeks - 1) * 7,
      12,
      0,
      0
    );

    const generatedWeeks: WeeklyBucketData[] = [];
    let lastMonthSeen = -1;
    let activeWks = 0;
    let trackedWks = 0;
    let totalSessionsInTrackedWeeks = 0;

    for (let w = 0; w < numWeeks; w++) {
      let weekMonthLabel: string | undefined = undefined;
      let activeDaysInWeek = 0;
      let setsInWeek = 0;
      const weekMovements: string[] = [];
      let isCurrentWeek = false;
      let weekStartDate: Date | null = null;
      let weekEndDate: Date | null = null;
      let weekEndStr = '';
      let weekStartStr = '';

      for (let dIdx = 0; dIdx < 7; dIdx++) {
        const d = new Date(
          startMonday.getFullYear(),
          startMonday.getMonth(),
          startMonday.getDate() + (w * 7 + dIdx),
          12,
          0,
          0
        );
        const dateStr = toLocalISODate(d);
        if (dIdx === 0) {
          weekStartDate = d;
          weekStartStr = dateStr;
        }
        if (dIdx === 6) {
          weekEndDate = d;
          weekEndStr = dateStr;
        }

        if (dateStr === todayStr) {
          isCurrentWeek = true;
        }

        const m = d.getMonth();
        if (dIdx === 0 || d.getDate() <= 7) {
          if (m !== lastMonthSeen) {
            lastMonthSeen = m;
            weekMonthLabel = d.toLocaleDateString(undefined, { month: 'short' });
          }
        }

        if (dateStr <= todayStr) {
          const act = activityMap.get(dateStr);
          if (act && act.count > 0) {
            activeDaysInWeek += 1;
            setsInWeek += act.setsCount;
            act.movements.forEach((mv) => {
              if (!weekMovements.includes(mv)) {
                weekMovements.push(mv);
              }
            });
          }
        }
      }

      // Color level purely by sessions (active workout days) per week
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (activeDaysInWeek >= 5) {
        level = 4;
      } else if (activeDaysInWeek >= 3) {
        level = 3;
      } else if (activeDaysInWeek === 2) {
        level = 2;
      } else if (activeDaysInWeek === 1) {
        level = 1;
      }

      // Only judge weeks on or after the week containing the user's first session
      if (!earliestSessionDateStr || weekEndStr >= earliestSessionDateStr) {
        trackedWks += 1;
        if (activeDaysInWeek > 0) activeWks += 1;
        totalSessionsInTrackedWeeks += activeDaysInWeek;
      }

      const startFmt = weekStartDate
        ? weekStartDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : weekStartStr;
      const endFmt = weekEndDate
        ? weekEndDate.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : weekEndStr;

      generatedWeeks.push({
        weekIndex: w,
        startDateStr: weekStartStr,
        endDateStr: weekEndStr,
        rangeLabel: isCurrentWeek ? `This Week (${startFmt} – ${endFmt})` : `${startFmt} – ${endFmt}`,
        monthLabel: weekMonthLabel,
        activeDaysCount: activeDaysInWeek,
        setsCount: setsInWeek,
        movements: weekMovements,
        level,
        isCurrentWeek,
      });
    }

    const avg =
      trackedWks > 0
        ? Math.round((totalSessionsInTrackedWeeks / trackedWks) * 10) / 10
        : 0;

    return {
      weeks: generatedWeeks,
      activeWeeksCount: activeWks,
      trackedWeeksCount: trackedWks,
      avgSessionsPerWeek: avg,
      firstSessionDate: earliestSessionDateStr,
    };
  }, [activityMap, numWeeks, earliestSessionDateStr]);

  // Yellow = Less -> Light Green = Medium -> Dark Green = More
  const getLevelClasses = (level: 0 | 1 | 2 | 3 | 4, isCurrentWeek: boolean) => {
    const currentRing = isCurrentWeek
      ? 'ring-1 ring-[#8bb4cb] ring-offset-1 ring-offset-[#3d5a6c]'
      : '';

    switch (level) {
      case 4:
        return `bg-[#156d3b] border-[#1f8a4c] text-white ${currentRing}`;
      case 3:
        return `bg-[#4cc078] border-[#66ce8e] text-[#082413] ${currentRing}`;
      case 2:
        return `bg-[#a8dc79] border-[#bde697] text-[#132a08] ${currentRing}`;
      case 1:
        return `bg-[#f4d35e] border-[#f7df85] text-[#2c2204] ${currentRing}`;
      case 0:
      default:
        return `bg-[#213543] border-[#294254] text-[#64748b] ${currentRing}`;
    }
  };

  const gridColsStyle = useMemo(
    () => ({ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }),
    [weeks.length]
  );

  return (
    <div className={`bg-[#3d5a6c] border border-[#4e7085] rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5 flex flex-col justify-between ${className}`}>
      {/* Header with Title, Stats & Optional Range Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-[#8fb89e]" />
            <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
              {title}
            </h3>
          </div>
          <p className="text-xs text-[#cbd5e1] font-medium mt-0.5">
            {trackedWeeksCount > 0 && firstSessionDate ? (
              <>
                {activeWeeksCount}/{trackedWeeksCount} active {trackedWeeksCount === 1 ? 'week' : 'weeks'} (avg {avgSessionsPerWeek} sessions/wk)
                {trackedWeeksCount < numWeeks && (
                  <span className="text-[#94a3b8] font-normal ml-1">
                    • since {formatDate(firstSessionDate)}
                  </span>
                )}
              </>
            ) : (
              'No workout sessions logged yet'
            )}
          </p>
        </div>

        {/* Range Selector Chips (6 Months / 1 Year only) */}
        {!hideRangeSelector && (
          <div className="flex items-center space-x-1 bg-[#2d4554] border border-[#3f5d70] p-1 rounded-xl self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => handleSetRange('180d')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                range === '180d'
                  ? 'bg-[#8bb4cb] text-[#0e2938] shadow-sm'
                  : 'text-[#cbd5e1] hover:text-white'
              }`}
            >
              6 Months
            </button>
            <button
              type="button"
              onClick={() => handleSetRange('365d')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                range === '365d'
                  ? 'bg-[#8bb4cb] text-[#0e2938] shadow-sm'
                  : 'text-[#cbd5e1] hover:text-white'
              }`}
            >
              1 Year
            </button>
          </div>
        )}
      </div>

      {/* Responsive Full-Fit Weekly Heatmap (no scrollbars needed) */}
      <div className="pt-1 w-full flex-1 flex flex-col justify-center">
        {/* Month Header Row */}
        <div className="flex items-center gap-1.5 mb-[3px]">
          <div className="w-5 shrink-0" />
          <div className="flex-1 grid gap-[2px] sm:gap-[3px] h-[15px] text-[10px] font-mono select-none" style={gridColsStyle}>
            {weeks.map((w) => (
              <div key={w.weekIndex} className="relative min-w-0">
                {w.monthLabel && (
                  <span className="absolute left-0 top-0 whitespace-nowrap font-bold text-[#8bb4cb]">
                    {w.monthLabel}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 1 Aggregated Block per Week */}
        <div className="flex items-stretch gap-1.5 flex-1 min-h-[112px]">
          <div className="w-5 shrink-0 flex items-center text-[9px] text-[#94a3b8] font-mono select-none">
            <span>Wk</span>
          </div>

          <div className="flex-1 grid gap-[2px] sm:gap-[3px]" style={gridColsStyle}>
            {weeks.map((week) => (
              <div
                key={week.weekIndex}
                onMouseEnter={() => setHoveredWeek(week)}
                onMouseLeave={() => setHoveredWeek(null)}
                className={`w-full h-full min-h-[112px] rounded-[3px] border transition-transform duration-75 hover:scale-y-105 hover:scale-x-110 hover:z-20 cursor-pointer flex items-end justify-center pb-1 select-none min-w-0 ${getLevelClasses(
                  week.level,
                  week.isCurrentWeek
                )}`}
                title={`${week.rangeLabel}: ${week.activeDaysCount} ${
                  week.activeDaysCount === 1 ? 'session' : 'sessions'
                }${week.setsCount > 0 ? ` (${week.setsCount} sets)` : ''}`}
              >
                {week.activeDaysCount > 0 && (
                  <span className="text-[9px] font-mono font-extrabold leading-none">
                    {week.activeDaysCount}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Tooltip & Sessions/Week Legend Bar */}
      <div className="pt-2 border-t border-[#4e7085]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="min-h-[22px] flex items-center">
          {hoveredWeek ? (
            <div className="flex items-center space-x-2 flex-wrap">
              <span className="font-bold text-white font-mono text-[11px]">
                {hoveredWeek.rangeLabel}:
              </span>
              {hoveredWeek.activeDaysCount > 0 ? (
                <span className="text-[#8fb89e] font-semibold text-[11px]">
                  {hoveredWeek.activeDaysCount} {hoveredWeek.activeDaysCount === 1 ? 'session' : 'sessions'} • {hoveredWeek.setsCount} sets
                  {hoveredWeek.movements.length > 0 && ` (${hoveredWeek.movements.slice(0, 3).join(', ')}${hoveredWeek.movements.length > 3 ? '…' : ''})`}
                </span>
              ) : (
                <span className="text-[#94a3b8] italic text-[11px]">0 sessions logged</span>
              )}
            </div>
          ) : (
            <span className="text-[11px] text-[#94a3b8]">
              Hover any week bar to view sessions &amp; movements
            </span>
          )}
        </div>

        {/* Sessions per Week Legend */}
        <div className="flex items-center space-x-1.5 text-[10px] text-[#94a3b8] shrink-0 font-mono self-end sm:self-auto">
          <span>0</span>
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#213543] border border-[#294254]" title="0 sessions / week" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#f4d35e] border border-[#f7df85]" title="1 session / week" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#a8dc79] border border-[#bde697]" title="2 sessions / week" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#4cc078] border border-[#66ce8e]" title="3–4 sessions / week" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#156d3b] border border-[#1f8a4c]" title="5+ sessions / week" />
          <span>5+/wk</span>
        </div>
      </div>
    </div>
  );
};
