"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
} from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";
import { calculateAttendanceProjection, ThresholdResult } from "@/lib/attendance";
import { formatSectionLabel, getSectionsForYear } from "@/lib/sections";
import { DayOfWeek } from "@/types/portal";

const DAYS: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ThresholdCard({
  result,
  accent,
  label,
}: {
  result: ThresholdResult;
  accent: "emerald" | "amber";
  label: string;
}) {
  const isEmerald = accent === "emerald";
  const badgeBg = isEmerald
    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
    : "bg-amber-100 text-amber-900 border-amber-300";

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${badgeBg}`}>
            {result.targetPercent}% Target — {label}
          </span>
          {result.isAchievable ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-rose-600" />
          )}
        </div>

        {/* Big End-of-Semester Bunk Highlight */}
        <div className="mt-5 rounded-2xl bg-navy-900 p-5 text-white">
          {result.isAchievable ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                Safe Bunks Until Last Working Day
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-gold-400">
                  {result.canBunkFromRemaining}
                </span>
                <span className="text-sm text-slate-300">
                  hours / classes you can bunk
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                Attend at least{" "}
                <strong className="text-white">{result.mustAttendOutOfRemaining}</strong>{" "}
                remaining classes to finish at{" "}
                <strong className="text-emerald-400">
                  {result.projectedPercentIfMaxBunked}%
                </strong>
                .
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                Cannot Reach {result.targetPercent}% This Semester
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-rose-400">
                  0 bunks
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                Even if you attend all remaining classes, your maximum possible final
                attendance is{" "}
                <strong className="text-white">{result.maxPossibleFinalPercent}%</strong>.
              </p>
            </>
          )}
        </div>

        {/* Immediate Right-Now Status */}
        <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Immediate Status (Right Now)
          </p>
          {result.isCurrentlyAbove ? (
            <p className="font-medium text-slate-800">
              You can bunk{" "}
              <span className="font-extrabold text-emerald-700">
                {result.immediateBunkable}
              </span>{" "}
              consecutive classes right now and still stay above {result.targetPercent}%.
            </p>
          ) : (
            <p className="font-medium text-slate-800">
              You need to attend{" "}
              <span className="font-extrabold text-rose-700">
                {result.immediateNeedToAttend}
              </span>{" "}
              consecutive classes without bunking to reach {result.targetPercent}% right now.
            </p>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Minimum required by end of semester: <strong>{result.minRequiredTotal}</strong>{" "}
        total attended hours.
      </p>
    </div>
  );
}

export default function AttendancePage() {
  const { data } = usePortalData();

  const [year, setYear] = useState<1 | 2 | 3 | 4>(2);
  const [semester, setSemester] = useState<number>(4);
  const [section, setSection] = useState<string>("CSE-A");
  const [attendedInput, setAttendedInput] = useState<string>("76");
  const [conductedInput, setConductedInput] = useState<string>("95");

  const availableSections = useMemo(
    () => getSectionsForYear(data.settings, data.timetables, year),
    [data.settings, data.timetables, year]
  );

  useEffect(() => {
    if (availableSections.length > 0 && !availableSections.includes(section)) {
      setSection(availableSections[0]);
    }
  }, [availableSections, section]);

  const handleYearChange = (newYear: 1 | 2 | 3 | 4) => {
    setYear(newYear);
    const defaultSem =
      data.calendar.semesterType === "Even" ? newYear * 2 : newYear * 2 - 1;
    setSemester(defaultSem);
    const secs = getSectionsForYear(data.settings, data.timetables, newYear);
    if (secs.length > 0 && !secs.includes(section)) {
      setSection(secs[0]);
    }
  };

  const attended = Math.max(0, Number(attendedInput) || 0);
  const conducted = Math.max(0, Number(conductedInput) || 0);
  const isInvalidCounts = attended > conducted;

  const calculation = useMemo(
    () =>
      calculateAttendanceProjection({
        attended: Math.min(attended, conducted),
        conducted,
        year,
        semester,
        section,
        timetables: data.timetables,
        calendar: data.calendar,
      }),
    [attended, conducted, year, semester, section, data.timetables, data.calendar]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-400">
              <Calculator className="h-3.5 w-3.5" />
              CSE &amp; CSBS Timetable + Holiday Synced
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Smart CSE &amp; CSBS Attendance Calculator
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Enter your current Attended &amp; Conducted hours along with Year, Sem, and
              Section. Counts 1hr = 1 class (2hr lab = 2, 3hr lab = 3) with 1st &amp; 3rd
              Saturdays working.
            </p>
          </div>
          <div className="rounded-2xl border border-navy-700 bg-navy-950/60 px-4 py-3 text-right">
            <p className="text-[11px] uppercase tracking-wider text-gold-400">
              Last Working Day
            </p>
            <p className="font-mono text-lg font-bold text-white">
              {data.calendar.lastWorkingDay}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: User Input Form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-extrabold text-navy-900">Your Class Details</h2>

            {/* Year */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Year
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {([1, 2, 3, 4] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => handleYearChange(y)}
                    className={`rounded-xl py-2.5 text-sm font-bold transition ${
                      year === y
                        ? "bg-navy-900 text-gold-400 shadow"
                        : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Y{y}
                  </button>
                ))}
              </div>
            </div>

            {/* Semester & Section */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Semester
                </label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-blue-600 focus:outline-none"
                >
                  {[year * 2 - 1, year * 2].map((sem) => (
                    <option key={sem} value={sem}>
                      Sem {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Section
                </label>
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-blue-600 focus:outline-none"
                >
                  {availableSections.map((sec) => (
                    <option key={sec} value={sec}>
                      {formatSectionLabel(sec)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Attended & Conducted */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Attended Classes
                </label>
                <input
                  type="number"
                  min={0}
                  value={attendedInput}
                  onChange={(e) => setAttendedInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-base font-bold text-navy-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Conducted Classes
                </label>
                <input
                  type="number"
                  min={0}
                  value={conductedInput}
                  onChange={(e) => setConductedInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-base font-bold text-navy-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {isInvalidCounts && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                Attended classes cannot be greater than Conducted classes.
              </div>
            )}

            {/* Current Percentage Banner */}
            <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-amber-50/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-navy-800">
                  Current Percentage
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    calculation.currentPercent >= 75
                      ? "bg-emerald-100 text-emerald-800"
                      : calculation.currentPercent >= 65
                      ? "bg-amber-100 text-amber-900"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {calculation.currentPercent >= 75
                    ? "Safe (≥ 75%)"
                    : calculation.currentPercent >= 65
                    ? "Condonation Zone"
                    : "Shortage (< 65%)"}
                </span>
              </div>
              <p className="mt-1 font-mono text-4xl font-extrabold text-navy-900">
                {calculation.currentPercent}%
              </p>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${
                    calculation.currentPercent >= 75
                      ? "bg-emerald-500"
                      : calculation.currentPercent >= 65
                      ? "bg-gold-500"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${Math.min(100, calculation.currentPercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Weekly Hours from Timetable */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                <Clock className="h-4 w-4 text-gold-600" />
                Timetable Hours (Y{year} {formatSectionLabel(section)})
              </h3>
              <Link href="/timetable" className="text-xs font-semibold text-blue-700 hover:underline">
                View Grid →
              </Link>
            </div>
            {!calculation.hasTimetableData ? (
              <p className="mt-2 text-xs text-amber-700">
                No timetable slots added yet for Year {year} {formatSectionLabel(section)}. Add
                slots in Admin to project remaining classes.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-6 gap-1.5 text-center">
                {DAYS.map((d) => (
                  <div
                    key={d}
                    className="rounded-lg border border-slate-200 bg-slate-50 py-2"
                  >
                    <p className="text-[10px] font-bold text-slate-500">{d}</p>
                    <p className="font-mono text-sm font-extrabold text-navy-900">
                      {calculation.weeklyHoursBreakdown[d]}h
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <ThresholdCard
              result={calculation.target75}
              accent="emerald"
              label="Regular Safe Zone"
            />
            <ThresholdCard
              result={calculation.target65}
              accent="amber"
              label="Minimum / Condonation"
            />
          </div>

          {/* Detailed Remaining Semester Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-blue-700" />
              <h3 className="text-lg font-extrabold text-navy-900">
                Semester Projection Breakdown (Until {data.calendar.lastWorkingDay})
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Remaining Working Days</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-navy-900">
                  {calculation.remainingWorkingDays}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Remaining Classes (hrs)</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-blue-700">
                  {calculation.remainingClasses}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Total Semester Classes</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-navy-900">
                  {calculation.totalSemesterClasses}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Skipped Off-Saturdays</p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-amber-700">
                  {calculation.skippedOffSaturdays}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Upcoming Holidays Excluded Automatically ({calculation.skippedHolidays.length})
              </div>
              {calculation.skippedHolidays.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  No remaining weekday/working-Saturday holidays between tomorrow and{" "}
                  {data.calendar.lastWorkingDay}.
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {calculation.skippedHolidays.map((h) => (
                    <span
                      key={`${h.date}-${h.title}`}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900"
                    >
                      {h.date} • {h.title}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <p className="flex items-start gap-2 text-xs text-slate-500">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <span>
                Calculation counts 1 hour of theory as 1 class, a 2-hour lab as 2 classes,
                and a 3-hour lab as 3 classes, skipping Sundays, 2nd/4th/5th Saturdays, and
                department holidays.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
