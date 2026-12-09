import { normalizeSectionName } from "@/lib/sections";
import { AcademicCalendarConfig, DayOfWeek, TimetableSlot } from "@/types/portal";

export interface ThresholdResult {
  targetPercent: number;
  isCurrentlyAbove: boolean;
  // Immediate ("Right now") metrics
  immediateBunkable: number;
  immediateNeedToAttend: number;
  // End-of-semester projected metrics (with remaining timetable classes up to Last Working Day)
  minRequiredTotal: number;
  mustAttendOutOfRemaining: number;
  canBunkFromRemaining: number;
  isAchievable: boolean;
  maxPossibleFinalPercent: number;
  // If user attends (remainingClasses - canBunkFromRemaining), what final % they land on
  projectedPercentIfMaxBunked: number;
}

export interface AttendanceCalculationResult {
  currentPercent: number;
  attended: number;
  conducted: number;
  remainingClasses: number;
  remainingWorkingDays: number;
  totalSemesterClasses: number;
  skippedSundays: number;
  skippedOffSaturdays: number;
  skippedHolidays: { date: string; title: string }[];
  weeklyHoursBreakdown: Record<DayOfWeek, number>;
  hasTimetableData: boolean;
  target75: ThresholdResult;
  target65: ThresholdResult;
}

const JS_DAY_TO_LABEL: Record<number, DayOfWeek | "Sun"> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function computeThreshold(
  attended: number,
  conducted: number,
  remainingClasses: number,
  targetFraction: number
): ThresholdResult {
  const targetPercent = Math.round(targetFraction * 100);
  const currentFraction = conducted > 0 ? attended / conducted : 0;
  const isCurrentlyAbove = conducted > 0 && currentFraction >= targetFraction;

  // Immediate consecutive bunks or recovery classes needed starting right now
  let immediateBunkable = 0;
  let immediateNeedToAttend = 0;
  if (conducted > 0) {
    if (isCurrentlyAbove) {
      immediateBunkable = Math.max(0, Math.floor(attended / targetFraction - conducted));
    } else {
      immediateNeedToAttend = Math.max(
        0,
        Math.ceil((targetFraction * conducted - attended) / (1 - targetFraction))
      );
    }
  }

  // End-of-semester projection using remaining scheduled classes
  const totalSemesterClasses = conducted + remainingClasses;
  const minRequiredTotal = Math.ceil(targetFraction * totalSemesterClasses);
  const mustAttendOutOfRemaining = Math.max(0, minRequiredTotal - attended);
  const isAchievable = mustAttendOutOfRemaining <= remainingClasses;
  const canBunkFromRemaining = isAchievable
    ? remainingClasses - mustAttendOutOfRemaining
    : 0;

  const maxPossibleAttended = attended + remainingClasses;
  const maxPossibleFinalPercent =
    totalSemesterClasses > 0
      ? Number(((maxPossibleAttended / totalSemesterClasses) * 100).toFixed(2))
      : 0;

  const projectedAttendedIfMaxBunked = attended + (remainingClasses - canBunkFromRemaining);
  const projectedPercentIfMaxBunked =
    totalSemesterClasses > 0
      ? Number(((projectedAttendedIfMaxBunked / totalSemesterClasses) * 100).toFixed(2))
      : 0;

  return {
    targetPercent,
    isCurrentlyAbove,
    immediateBunkable,
    immediateNeedToAttend,
    minRequiredTotal,
    mustAttendOutOfRemaining,
    canBunkFromRemaining,
    isAchievable,
    maxPossibleFinalPercent,
    projectedPercentIfMaxBunked,
  };
}

/**
 * Calculates attendance projections using:
 * - User inputs: attended, conducted, year, semester, section
 * - Department timetable: 1hr theory = 1 class, 2hr lab = 2 classes, 3hr lab = 3 classes
 * - Academic calendar: Holidays + Last Working Day + Working Saturdays (1st & 3rd)
 */
export function calculateAttendanceProjection(params: {
  attended: number;
  conducted: number;
  year: number;
  semester: number;
  section: string;
  timetables: TimetableSlot[];
  calendar: AcademicCalendarConfig;
  asOfDate?: Date;
}): AttendanceCalculationResult {
  const {
    attended,
    conducted,
    year,
    semester,
    section,
    timetables,
    calendar,
    asOfDate = new Date(),
  } = params;

  const targetSection = normalizeSectionName(section);

  const weeklyHoursBreakdown: Record<DayOfWeek, number> = {
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
  };

  // Match exact Year + Section (and Semester if slots exist for that semester; fallback to Year + Section)
  let classSlots = timetables.filter(
    (s) =>
      s.year === year &&
      normalizeSectionName(s.section) === targetSection &&
      s.semester === semester
  );
  if (classSlots.length === 0) {
    classSlots = timetables.filter(
      (s) => s.year === year && normalizeSectionName(s.section) === targetSection
    );
  }

  for (const slot of classSlots) {
    weeklyHoursBreakdown[slot.day] = (weeklyHoursBreakdown[slot.day] || 0) + slot.periodHours;
  }

  const hasTimetableData = classSlots.length > 0;

  const holidayMap = new Map<string, string>();
  for (const h of calendar.holidays) {
    holidayMap.set(h.date, h.title);
  }

  const startTomorrow = new Date(
    asOfDate.getFullYear(),
    asOfDate.getMonth(),
    asOfDate.getDate() + 1
  );
  const lastDay = parseLocalDate(calendar.lastWorkingDay);

  let remainingClasses = 0;
  let remainingWorkingDays = 0;
  let skippedSundays = 0;
  let skippedOffSaturdays = 0;
  const skippedHolidays: { date: string; title: string }[] = [];

  if (startTomorrow <= lastDay && hasTimetableData) {
    const cursor = new Date(startTomorrow);
    while (cursor <= lastDay) {
      const dayIdx = cursor.getDay();
      const dayLabel = JS_DAY_TO_LABEL[dayIdx];
      const dateStr = formatLocalDate(cursor);

      if (dayLabel === "Sun") {
        skippedSundays += 1;
      } else if (dayLabel === "Sat") {
        const nthSaturday = Math.ceil(cursor.getDate() / 7);
        const isWorkingSaturday = calendar.workingSaturdays.includes(nthSaturday);
        if (!isWorkingSaturday) {
          skippedOffSaturdays += 1;
        } else if (holidayMap.has(dateStr)) {
          skippedHolidays.push({ date: dateStr, title: holidayMap.get(dateStr)! });
        } else {
          const hrs = weeklyHoursBreakdown.Sat || 0;
          if (hrs > 0) {
            remainingClasses += hrs;
            remainingWorkingDays += 1;
          }
        }
      } else {
        if (holidayMap.has(dateStr)) {
          skippedHolidays.push({ date: dateStr, title: holidayMap.get(dateStr)! });
        } else {
          const hrs = weeklyHoursBreakdown[dayLabel] || 0;
          if (hrs > 0) {
            remainingClasses += hrs;
            remainingWorkingDays += 1;
          }
        }
      }

      cursor.setDate(cursor.getDate() + 1);
    }
  }

  const currentPercent =
    conducted > 0 ? Number(((attended / conducted) * 100).toFixed(2)) : 0;

  return {
    currentPercent,
    attended,
    conducted,
    remainingClasses,
    remainingWorkingDays,
    totalSemesterClasses: conducted + remainingClasses,
    skippedSundays,
    skippedOffSaturdays,
    skippedHolidays,
    weeklyHoursBreakdown,
    hasTimetableData,
    target75: computeThreshold(attended, conducted, remainingClasses, 0.75),
    target65: computeThreshold(attended, conducted, remainingClasses, 0.65),
  };
}
