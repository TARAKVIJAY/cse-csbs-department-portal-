"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Code2,
  ExternalLink,
  FlaskConical,
  Link2,
  Pin,
  Sparkles,
  Users,
} from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";
import { DEFAULT_QUICK_LINKS } from "@/data/seedData";

const CATEGORY_COLORS: Record<string, string> = {
  Exam: "bg-rose-100 text-rose-800 border-rose-200",
  CSBS: "bg-amber-100 text-amber-900 border-amber-300",
  Holiday: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Event: "bg-blue-100 text-blue-800 border-blue-200",
  General: "bg-slate-100 text-slate-800 border-slate-200",
};

export default function HomePage() {
  const { data } = usePortalData();
  const { settings, notices, calendar, faculty, subjects, labs } = data;

  const sortedNotices = [...notices].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return b.date.localeCompare(a.date);
  });

  return (
    <div className="space-y-14 pb-10">
      {/* 1. HERO: CSE & CSBS INTRO */}
      <section
        className="relative overflow-hidden bg-navy-950 text-white tech-grid-bg"
        style={{ backgroundColor: "#0B1F3A" }}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-gold-400">
                <Code2 className="h-4 w-4" />
                <span>{settings.departmentName}</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
                Engineering the Future of{" "}
                <span className="bg-gradient-to-r from-gold-400 to-amber-300 bg-clip-text text-transparent">
                  CSE &amp; CSBS Computing
                </span>
              </h1>

              <p className="text-base leading-relaxed text-slate-200 sm:text-lg">
                {settings.cseIntro}
              </p>

              {/* CSBS Focus Card */}
              <div className="rounded-2xl border border-gold-400/30 bg-navy-950/60 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-sm font-bold text-gold-400">
                  <Sparkles className="h-4 w-4" />
                  <span>CSBS &amp; Software Systems Focus</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {settings.csbsIntro}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {settings.csbsHighlights.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-navy-600 bg-navy-800/90 px-2.5 py-1 text-xs font-medium text-amber-200"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/timetable"
                  className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-5 py-3 text-sm font-bold text-navy-950 shadow-lg shadow-gold-400/20 transition hover:bg-gold-500"
                >
                  <BookOpen className="h-4 w-4" />
                  Timetable &amp; Notes
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/attendance"
                  className="inline-flex items-center gap-2 rounded-xl border border-gold-400/50 bg-navy-800/90 px-5 py-3 text-sm font-semibold text-white transition hover:border-gold-400 hover:text-gold-400"
                >
                  <Calculator className="h-4 w-4 text-gold-400" />
                  Attendance Calculator
                </Link>
              </div>
            </div>

            {/* Right Stats & Live Semester Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-navy-700 bg-navy-900/80 p-6 shadow-2xl backdrop-blur-md space-y-5">
                <div className="flex items-center justify-between border-b border-navy-700 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
                      Academic Session
                    </p>
                    <p className="text-lg font-bold text-white">
                      {calendar.academicYear} ({calendar.semesterType} Sem)
                    </p>
                  </div>
                  <Link
                    href="/calendar"
                    className="rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-semibold text-gold-400 hover:bg-navy-700"
                  >
                    Calendar →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-navy-700 bg-navy-950/70 p-4">
                    <p className="text-2xl font-extrabold text-gold-400">{faculty.length}</p>
                    <p className="mt-0.5 text-xs text-slate-300">Expert Faculty</p>
                  </div>
                  <div className="rounded-xl border border-navy-700 bg-navy-950/70 p-4">
                    <p className="text-2xl font-extrabold text-gold-400">{subjects.length}</p>
                    <p className="mt-0.5 text-xs text-slate-300">CSE &amp; CSBS Subjects</p>
                  </div>
                  <div className="rounded-xl border border-navy-700 bg-navy-950/70 p-4">
                    <p className="text-2xl font-extrabold text-gold-400">{labs.length}</p>
                    <p className="mt-0.5 text-xs text-slate-300">Computing Labs</p>
                  </div>
                  <div className="rounded-xl border border-navy-700 bg-navy-950/70 p-4">
                    <p className="text-lg font-extrabold text-emerald-400">
                      {calendar.lastWorkingDay}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">Last Working Day</p>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
                  <span className="font-bold text-gold-400">Working Schedule:</span> Mon–Fri
                  plus <strong>1st &amp; 3rd Saturdays</strong>. All 2nd/4th Saturdays &amp;{" "}
                  {calendar.holidays.length} holidays are auto-synced with the Attendance
                  Calculator.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOD SPOTLIGHT SECTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-white via-amber-50/40 to-blue-50/40 shadow-lg">
          <div className="border-b border-amber-200/70 bg-navy-900 px-6 py-3.5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-gold-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-gold-400 sm:text-base">
                Head of Department Spotlight
              </h2>
            </div>
            <Link
              href="/faculty"
              className="text-xs font-semibold text-amber-200 hover:text-gold-400"
            >
              View All Faculty →
            </Link>
          </div>

          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col items-center text-center lg:col-span-4">
              <div className="relative h-44 w-44 overflow-hidden rounded-2xl border-4 border-gold-400 bg-navy-900 shadow-xl">
                <img
                  src={settings.hodPhotoUrl || "/images/hod-avatar.svg"}
                  alt={settings.hodName}
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-navy-900">
                {settings.hodName}
              </h3>
              <p className="text-sm font-semibold text-blue-700">
                {settings.hodDesignation}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                {settings.hodQualification}
              </p>
              <span className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                {settings.hodExperience}
              </span>
            </div>

            <div className="space-y-5 lg:col-span-8">
              <blockquote className="rounded-2xl border-l-4 border-gold-500 bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm sm:text-base">
                &ldquo;{settings.hodMessage}&rdquo;
              </blockquote>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-navy-800">
                  Key Leadership &amp; Research Highlights
                </h4>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {settings.hodAchievements.map((ach) => (
                    <div
                      key={ach}
                      className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                      <span>{ach}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUR MAJOR PORTAL FEATURES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Department Tools &amp; Resources
            </p>
            <h2 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Explore CSE &amp; CSBS Student &amp; Faculty Hub
            </h2>
          </div>
          <Link
            href="/calendar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-blue-700"
          >
            <CalendarDays className="h-4 w-4 text-gold-600" />
            View Holiday Calendar
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/faculty"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-400 group-hover:bg-blue-700">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy-900">Faculty Directory</h3>
              <p className="mt-2 text-sm text-slate-600">
                View faculty photos, dealing subjects, classes handled, and click for complete
                educational bios.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-blue-700">
              Meet Faculty <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/attendance"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-500 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400 text-navy-950">
                <Calculator className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy-900">Attendance Calculator</h3>
              <p className="mt-2 text-sm text-slate-600">
                Enter Attended &amp; Conducted classes + Year/Sem/Section to calculate exact safe
                bunks for 75% &amp; 65%.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-amber-700">
              Calculate Bunks <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/timetable"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-400 group-hover:bg-blue-700">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy-900">
                Timetable &amp; Study Hub
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Check CSE &amp; CSBS section timetables (1–3hr periods) and click any subject for
                Notes, Old Papers &amp; YouTube links.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-blue-700">
              Open Timetable <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/labs"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-500 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400 text-navy-950">
                <FlaskConical className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy-900">Labs &amp; Equipment</h3>
              <p className="mt-2 text-sm text-slate-600">
                Browse all CSE &amp; CSBS labs with room numbers, associated subjects, software tools,
                and hardware specs.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-amber-700">
              Explore Labs <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* 4. DEPARTMENT NOTICE BOARD */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-gold-400">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-navy-900">
                  Department Notice Board
                </h2>
                <p className="text-xs text-slate-500">
                  Latest exam circulars, coding contests, CSBS updates &amp; attendance notices
                </p>
              </div>
            </div>
            <Link
              href="/admin"
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Manage Notices in Admin →
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {sortedNotices.map((notice) => (
              <div
                key={notice.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        CATEGORY_COLORS[notice.category] || CATEGORY_COLORS.General
                      }`}
                    >
                      {notice.isPinned && <Pin className="h-3 w-3" />}
                      {notice.category}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{notice.date}</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-navy-900">
                    {notice.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {notice.description}
                  </p>
                </div>
                {notice.attachmentUrl && (
                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                  >
                    View Attachment →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BOTTOM QUICK FORM / EXTERNAL LINKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-200/80 bg-gradient-to-r from-navy-900 via-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-700 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-400 text-navy-950">
                <Link2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white sm:text-xl">
                  Quick Submissions &amp; Portal Links
                </h2>
                <p className="text-xs text-slate-300">
                  Direct forms &amp; links managed by the CSE &amp; CSBS Department Admin
                </p>
              </div>
            </div>
            <Link
              href="/admin"
              className="text-xs font-semibold text-gold-400 hover:underline"
            >
              Edit Links in Admin →
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {(settings.quickLinks && settings.quickLinks.length > 0
              ? settings.quickLinks
              : DEFAULT_QUICK_LINKS
            ).map((qlink) => (
              <a
                key={qlink.id}
                href={qlink.url || "#"}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-4 rounded-2xl border border-navy-700 bg-navy-950/70 p-5 transition hover:-translate-y-0.5 hover:border-gold-400 hover:bg-navy-950"
              >
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-gold-400 group-hover:text-amber-300">
                    {qlink.title}
                  </h3>
                  {qlink.description && (
                    <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {qlink.description}
                    </p>
                  )}
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gold-400 px-3.5 py-2 text-xs font-extrabold text-navy-950 transition group-hover:bg-gold-500">
                  Open
                  <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
