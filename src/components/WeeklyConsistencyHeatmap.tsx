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

interface WeeklyCellData {
  weekOfMonth: number; // 1..5
  startDateStr: string;
  endDateStr: string;
  rangeLabel: string;
  activeDaysCount: number;
  setsCount: number;
  movements: string[];
  level: 0 | 1 | 2 | 3 | 4;
  isCurrentWeek: boolean;
  isFutureWeek: boolean;
}

interface MonthColumnData {
  key: string;
  monthLabel: string;
  year: number;
  month: number;
  weeks: (WeeklyCellData | null)[]; // Fixed length 5 (Wk 1 .. Wk 5)
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
  const [hoveredWeek, setHoveredWeek] = useState<WeeklyCellData | null>(null);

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

  const numMonths = range === '365d' ? 12 : 6;

  // Build Month columns x 5 Week rows (each Mon-Sun week assigned to the month of its Thursday)
  const {
    monthColumns,
    activeWeeksCount,
    trackedWeeksCount,
    totalPossibleWeeks,
    avgSessionsPerWeek,
    firstSessionDate,
  } = useMemo(() => {
    const now = new Date();
    const todayStr = toLocalISODate(now);
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const columns: MonthColumnData[] = [];
    let activeWks = 0;
    let trackedWks = 0;
    let possibleWks = 0;
    let totalSessionsInTrackedWeeks = 0;

    for (let mOffset = numMonths - 1; mOffset >= 0; mOffset--) {
      const monthStart = new Date(currentYear, currentMonth - mOffset, 1, 12, 0, 0);
      const colYear = monthStart.getFullYear();
      const colMonth = monthStart.getMonth();

      // Find first Thursday (dayOfWeek = 3 where Mon = 0 .. Sun = 6) of this month
      const firstDow = (monthStart.getDay() + 6) % 7;
      const offsetToFirstThu = (3 - firstDow + 7) % 7;
      const firstThuDay = 1 + offsetToFirstThu;

      const weekCells: (WeeklyCellData | null)[] = [null, null, null, null, null];

      for (let wIdx = 0; wIdx < 5; wIdx++) {
        const thu = new Date(colYear, colMonth, firstThuDay + wIdx * 7, 12, 0, 0);
        if (thu.getMonth() !== colMonth) {
          break; // This month only has 4 weeks
        }

        const mon = new Date(thu.getFullYear(), thu.getMonth(), thu.getDate() - 3, 12, 0, 0);
        const sun = new Date(thu.getFullYear(), thu.getMonth(), thu.getDate() + 3, 12, 0, 0);
        const weekStartStr = toLocalISODate(mon);
        const weekEndStr = toLocalISODate(sun);

        const isFutureWeek = weekStartStr > todayStr;
        const isCurrentWeek = weekStartStr <= todayStr && todayStr <= weekEndStr;

        let activeDaysInWeek = 0;
        let setsInWeek = 0;
        const weekMovements: string[] = [];

        if (!isFutureWeek) {
          possibleWks += 1;
          for (let dIdx = 0; dIdx < 7; dIdx++) {
            const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + dIdx, 12, 0, 0);
            const dateStr = toLocalISODate(d);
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

          // Only judge weeks on or after the week containing the user's first session
          if (!earliestSessionDateStr || weekEndStr >= earliestSessionDateStr) {
            trackedWks += 1;
            if (activeDaysInWeek > 0) activeWks += 1;
            totalSessionsInTrackedWeeks += activeDaysInWeek;
          }
        }

        // Color level by sessions (active workout days) per week
        let level: 0 | 1 | 2 | 3 | 4 = 0;
        if (!isFutureWeek) {
          if (activeDaysInWeek >= 5) {
            level = 4;
          } else if (activeDaysInWeek >= 3) {
            level = 3;
          } else if (activeDaysInWeek === 2) {
            level = 2;
          } else if (activeDaysInWeek === 1) {
            level = 1;
          }
        }

        const startFmt = mon.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        const endFmt = sun.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        weekCells[wIdx] = {
          weekOfMonth: wIdx + 1,
          startDateStr: weekStartStr,
          endDateStr: weekEndStr,
          rangeLabel: isCurrentWeek
            ? `This Week (${startFmt} – ${endFmt})`
            : `${startFmt} – ${endFmt}`,
          activeDaysCount: activeDaysInWeek,
          setsCount: setsInWeek,
          movements: weekMovements,
          level,
          isCurrentWeek,
          isFutureWeek,
        };
      }

      columns.push({
        key: `${colYear}-${colMonth}`,
        monthLabel: MONTH_NAMES[colMonth],
        year: colYear,
        month: colMonth,
        weeks: weekCells,
      });
    }

    const avg =
      trackedWks > 0
        ? Math.round((totalSessionsInTrackedWeeks / trackedWks) * 10) / 10
        : 0;

    return {
      monthColumns: columns,
      activeWeeksCount: activeWks,
      trackedWeeksCount: trackedWks,
      totalPossibleWeeks: possibleWks,
      avgSessionsPerWeek: avg,
      firstSessionDate: earliestSessionDateStr,
    };
  }, [activityMap, numMonths, earliestSessionDateStr]);

  // Yellow = Less -> Light Green = Medium -> Dark Green = More
  const getLevelClasses = (level: 0 | 1 | 2 | 3 | 4, isCurrentWeek: boolean) => {
    const currentRing = isCurrentWeek
      ? 'ring-1 ring-[#8bb4cb] ring-offset-1 ring-offset-[#3d5a6c]'
      : '';

    switch (level) {
      case 4:
        return `bg-[#156d3b] border-[#1f8a4c] ${currentRing}`;
      case 3:
        return `bg-[#4cc078] border-[#66ce8e] ${currentRing}`;
      case 2:
        return `bg-[#a8dc79] border-[#bde697] ${currentRing}`;
      case 1:
        return `bg-[#f4d35e] border-[#f7df85] ${currentRing}`;
      case 0:
      default:
        return `bg-[#213543] border-[#294254] ${currentRing}`;
    }
  };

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
                {trackedWeeksCount < totalPossibleWeeks && (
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

      {/* Squished Squares Matrix: Weeks as Rows (Wk 1..Wk 5) x Months as Columns */}
      <div className="pt-1 flex items-center">
        <div className="inline-flex flex-col">
          {/* Month Column Headers */}
          <div className="flex items-center gap-[3px] mb-[3px]">
            <div className="w-8 shrink-0" />
            {monthColumns.map((col) => (
              <div
                key={col.key}
                className="w-[22px] sm:w-[24px] text-center text-[10px] font-mono font-bold text-[#8bb4cb] select-none shrink-0"
              >
                {col.monthLabel}
              </div>
            ))}
          </div>

          {/* 5 Week Rows x Month Columns */}
          <div className="flex items-start gap-[3px]">
            {/* Week Row Labels on Left */}
            <div className="w-8 shrink-0 flex flex-col gap-[3px] text-[9px] text-[#94a3b8] font-mono select-none pr-1">
              {[1, 2, 3, 4, 5].map((wkNum) => (
                <span
                  key={wkNum}
                  className="h-[22px] sm:h-[24px] flex items-center leading-none"
                >
                  Wk {wkNum}
                </span>
              ))}
            </div>

            {/* Month Columns of Square Week Cells */}
            <div className="flex gap-[3px]">
              {monthColumns.map((col) => (
                <div key={col.key} className="flex flex-col gap-[3px] shrink-0">
                  {col.weeks.map((week, rowIdx) => {
                    if (!week || week.isFutureWeek) {
                      return (
                        <div
                          key={`${col.key}-w${rowIdx}`}
                          className="w-[22px] h-[22px] sm:w-[24px] sm:h-[24px] rounded-[3px] opacity-0 pointer-events-none"
                        />
                      );
                    }

                    return (
                      <div
                        key={week.startDateStr}
                        onMouseEnter={() => setHoveredWeek(week)}
                        onMouseLeave={() => setHoveredWeek(null)}
                        className={`w-[22px] h-[22px] sm:w-[24px] sm:h-[24px] rounded-[3px] border transition-transform duration-75 hover:scale-125 hover:z-20 cursor-pointer ${getLevelClasses(
                          week.level,
                          week.isCurrentWeek
                        )}`}
                        title={`${col.monthLabel} Wk ${week.weekOfMonth} (${week.rangeLabel}): ${
                          week.activeDaysCount
                        } ${week.activeDaysCount === 1 ? 'session' : 'sessions'}${
                          week.setsCount > 0 ? ` (${week.setsCount} sets)` : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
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
              Hover any square to view weekly sessions &amp; movements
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
