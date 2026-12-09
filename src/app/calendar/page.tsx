"use client";

import React from "react";
import Link from "next/link";
import { Calculator, CalendarDays, CheckCircle2, Sparkles } from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";

export default function CalendarPage() {
  const { data } = usePortalData();
  const { calendar } = data;

  const sortedHolidays = [...calendar.holidays].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-400">
              <CalendarDays className="h-3.5 w-3.5" />
              {calendar.academicYear} • {calendar.semesterType} Semester
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Academic Calendar &amp; Holiday List
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Automatically synced with the Smart Attendance Calculator for accurate 75% &amp;
              65% projections.
            </p>
          </div>

          <Link
            href="/attendance"
            className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-sm font-bold text-navy-950 shadow hover:bg-gold-500"
          >
            <Calculator className="h-4 w-4" />
            Open Attendance Calc
          </Link>
        </div>
      </div>

      {/* Key Dates */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Semester Start Date
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-navy-900">
            {calendar.semesterStartDate}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
            Last Working Day
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-navy-900">
            {calendar.lastWorkingDay}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Saturday Working Rule
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm font-extrabold text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            1st &amp; 3rd Saturdays Working
          </p>
          <p className="mt-1 text-xs text-slate-500">
            2nd, 4th &amp; 5th Saturdays are Holidays
          </p>
        </div>
      </div>

      {/* Holiday Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
            <Sparkles className="h-5 w-5 text-gold-600" />
            Declared Holidays ({sortedHolidays.length})
          </h2>
          <Link href="/admin" className="text-xs font-bold text-blue-700 hover:underline">
            Edit Holidays in Admin →
          </Link>
        </div>

        <div className="divide-y divide-slate-200">
          {sortedHolidays.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 hover:bg-slate-50"
            >
              <div className="flex items-center gap-4">
                <span className="rounded-xl bg-navy-900 px-3 py-1.5 font-mono text-xs font-bold text-gold-400">
                  {h.date}
                </span>
                <span className="text-sm font-bold text-navy-900">{h.title}</span>
              </div>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
                {h.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
