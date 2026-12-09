"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  FlaskConical,
  PlayCircle,
  ScrollText,
  User,
} from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";
import {
  formatSectionLabel,
  getBranchForSection,
  getSectionsForYear,
  normalizeSectionName,
} from "@/lib/sections";
import { DayOfWeek, Subject } from "@/types/portal";

const DAYS: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function TimetablePage() {
  const { data } = usePortalData();

  const [selectedYear, setSelectedYear] = useState<1 | 2 | 3 | 4>(2);
  const [selectedSection, setSelectedSection] = useState<string>("CSE-A");
  const [mobileDay, setMobileDay] = useState<DayOfWeek | "ALL">("Mon");

  const availableSections = useMemo(
    () => getSectionsForYear(data.settings, data.timetables, selectedYear),
    [data.settings, data.timetables, selectedYear]
  );

  useEffect(() => {
    if (
      availableSections.length > 0 &&
      !availableSections.includes(selectedSection)
    ) {
      setSelectedSection(availableSections[0]);
    }
  }, [availableSections, selectedSection]);

  const handleYearChange = (y: 1 | 2 | 3 | 4) => {
    setSelectedYear(y);
    const secs = getSectionsForYear(data.settings, data.timetables, y);
    if (secs.length > 0 && !secs.includes(selectedSection)) {
      setSelectedSection(secs[0]);
    }
  };

  const classSlots = useMemo(() => {
    const targetSec = normalizeSectionName(selectedSection);
    return data.timetables
      .filter(
        (t) =>
          t.year === selectedYear &&
          normalizeSectionName(t.section) === targetSec
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [data.timetables, selectedYear, selectedSection]);

  const slotsByDay = useMemo(() => {
    const map: Record<DayOfWeek, typeof classSlots> = {
      Mon: [],
      Tue: [],
      Wed: [],
      Thu: [],
      Fri: [],
      Sat: [],
    };
    for (const slot of classSlots) {
      map[slot.day].push(slot);
    }
    return map;
  }, [classSlots]);

  // Extract subjects appearing in this section's timetable PLUS matching branch/common subjects for that year
  const analyzedSubjects = useMemo(() => {
    const branch = getBranchForSection(selectedSection);
    const subjectIdsInTimetable = new Set(classSlots.map((s) => s.subjectId));
    const matchingYearSubjects = data.subjects.filter((s) => {
      if (subjectIdsInTimetable.has(s.id)) return true;
      if (s.year !== selectedYear) return false;
      const prog = s.program || "Common";
      return prog === "Common" || prog === branch;
    });
    const uniqueMap = new Map<string, Subject>();
    for (const s of matchingYearSubjects) {
      uniqueMap.set(s.id, s);
    }
    return Array.from(uniqueMap.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [classSlots, data.subjects, selectedYear, selectedSection]);

  const getSubject = (id: string) => data.subjects.find((s) => s.id === id);
  const getFaculty = (id: string) => data.faculty.find((f) => f.id === id);

  const getResourceCounts = (subjectId: string) => {
    const list = data.resources.filter((r) => r.subjectId === subjectId);
    return {
      notes: list.filter((r) => r.category === "note").length,
      papers: list.filter((r) => r.category === "old_paper").length,
      digital: list.filter((r) => r.category === "digital_resource").length,
    };
  };

  const totalWeeklyHours = classSlots.reduce((acc, s) => acc + s.periodHours, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header & Selector */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-400">
              <BookOpen className="h-3.5 w-3.5" />
              Timetable &amp; Subject Study Hub
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Class Timetable &amp; Subject Resources
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Select your Year and Section. Click any class period or any subject card below
              to open Notes, Old Papers &amp; Digital Learning Links.
            </p>
          </div>
          <div className="rounded-2xl border border-navy-700 bg-navy-950/60 px-4 py-3 text-right">
            <p className="text-[11px] uppercase tracking-wider text-gold-400">
              Weekly Contact Hours
            </p>
            <p className="font-mono text-2xl font-extrabold text-white">
              {totalWeeklyHours} hrs
            </p>
          </div>
        </div>

        {/* Year & Section Pickers */}
        <div className="mt-6 flex flex-col gap-4 border-t border-navy-700 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
              Year:
            </span>
            {([1, 2, 3, 4] as const).map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => handleYearChange(y)}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  selectedYear === y
                    ? "bg-gold-400 text-navy-950 shadow"
                    : "border border-navy-700 bg-navy-950/70 text-slate-200 hover:border-gold-400/60"
                }`}
              >
                Year {y}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
              Section:
            </span>
            {availableSections.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSection(sec)}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  selectedSection === sec
                    ? "bg-blue-600 text-white ring-2 ring-gold-400"
                    : "border border-navy-700 bg-navy-950/70 text-slate-200 hover:border-gold-400/60"
                }`}
              >
                {formatSectionLabel(sec)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 1: ALL SUBJECTS IN THIS CLASS (Always Accessible 24/7!) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Shared Across Sections of Year {selectedYear}
            </p>
            <h2 className="text-xl font-extrabold text-navy-900 sm:text-2xl">
              Subjects for Year {selectedYear} — {formatSectionLabel(selectedSection)} (
              {analyzedSubjects.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Click any subject to access Notes, Old Papers &amp; YouTube Links anytime
          </p>
        </div>

        {analyzedSubjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No subjects configured yet for Year {selectedYear}. Add them in Admin.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {analyzedSubjects.map((sub) => {
              const counts = getResourceCounts(sub.id);
              return (
                <Link
                  key={sub.id}
                  href={`/subjects/${sub.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-500 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-navy-900 px-2.5 py-1 font-mono text-xs font-bold text-gold-400">
                        {sub.code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          sub.subjectType === "Lab"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {sub.subjectType} • {sub.credits} Cr
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-extrabold text-navy-900 group-hover:text-blue-700">
                      {sub.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                      {sub.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-600">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-blue-600" />
                        {counts.notes} Notes
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ScrollText className="h-3.5 w-3.5 text-amber-600" />
                        {counts.papers} Papers
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <PlayCircle className="h-3.5 w-3.5 text-rose-600" />
                        {counts.digital} Links
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-navy-800 group-hover:translate-x-0.5 transition" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: WEEKLY TIMETABLE */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900 sm:text-2xl">
              Weekly Timetable — Year {selectedYear} {formatSectionLabel(selectedSection)}
            </h2>
            <p className="text-xs text-slate-500">
              Every slot shows period hours (1hr = 1 class, 2hr/3hr labs = 2/3 classes).
              Working Saturdays: 1st &amp; 3rd.
            </p>
          </div>

          {/* Mobile Day Tabs */}
          <div className="flex flex-wrap gap-1.5 lg:hidden">
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setMobileDay(day)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                  mobileDay === day
                    ? "bg-navy-900 text-gold-400"
                    : "border border-slate-200 bg-white text-slate-700"
                }`}
              >
                {day}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setMobileDay("ALL")}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                mobileDay === "ALL"
                  ? "bg-gold-400 text-navy-950"
                  : "border border-slate-200 bg-white text-slate-700"
              }`}
            >
              Full Week
            </button>
          </div>
        </div>

        {classSlots.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No timetable periods entered yet for Year {selectedYear}{" "}
            {formatSectionLabel(selectedSection)}. You can add periods anytime from the{" "}
            <Link href="/admin" className="font-bold text-blue-700 underline">
              Admin Panel
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-4">
            {DAYS.map((day) => {
              const daySlots = slotsByDay[day];
              const isHiddenOnMobile = mobileDay !== "ALL" && mobileDay !== day;

              return (
                <div
                  key={day}
                  className={`${
                    isHiddenOnMobile ? "hidden lg:block" : "block"
                  } overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm`}
                >
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-lg bg-navy-900 px-3 py-1 text-xs font-extrabold uppercase text-gold-400">
                        {day}
                      </span>
                      {day === "Sat" && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                          1st &amp; 3rd Sat Working
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {daySlots.reduce((acc, s) => acc + s.periodHours, 0)} classes total
                    </span>
                  </div>

                  {daySlots.length === 0 ? (
                    <p className="px-5 py-4 text-xs text-slate-400">
                      No classes scheduled on {day}.
                    </p>
                  ) : (
                    <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                      {daySlots.map((slot) => {
                        const subject = getSubject(slot.subjectId);
                        const fac = getFaculty(slot.facultyId);
                        const isLab = slot.slotType === "Lab" || slot.periodHours > 1;

                        return (
                          <Link
                            key={slot.id}
                            href={subject ? `/subjects/${subject.id}` : "/timetable"}
                            className={`group flex flex-col justify-between rounded-xl border p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                              isLab
                                ? "border-amber-300 bg-amber-50/60 hover:border-gold-500"
                                : "border-slate-200 bg-white hover:border-blue-400"
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-mono text-[11px] font-bold text-slate-600">
                                  {slot.startTime}–{slot.endTime}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                                    isLab
                                      ? "bg-gold-400 text-navy-950"
                                      : "bg-navy-900 text-white"
                                  }`}
                                >
                                  {isLab ? (
                                    <FlaskConical className="h-3 w-3" />
                                  ) : (
                                    <Clock className="h-3 w-3" />
                                  )}
                                  {slot.periodHours} hr
                                </span>
                              </div>

                              <p className="mt-2 text-xs font-bold text-blue-700">
                                {subject?.code || "SUB"} • {slot.roomNo}
                              </p>
                              <h4 className="mt-0.5 text-sm font-extrabold text-navy-900 group-hover:text-blue-700">
                                {subject?.name || "Unknown Subject"}
                              </h4>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-600">
                              <span className="inline-flex items-center gap-1 truncate">
                                <User className="h-3 w-3 shrink-0" />
                                {fac?.name || "Faculty"}
                              </span>
                              <span className="font-bold text-blue-700 shrink-0 ml-2">
                                Open →
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
