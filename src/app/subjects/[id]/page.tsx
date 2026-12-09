"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FileText,
  PlayCircle,
  ScrollText,
  UserCheck,
} from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";
import { ResourceCategory } from "@/types/portal";

export default function SubjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { data } = usePortalData();
  const [activeTab, setActiveTab] = useState<ResourceCategory>("note");

  const subject = useMemo(
    () => data.subjects.find((s) => s.id === params.id),
    [data.subjects, params.id]
  );

  const subjectResources = useMemo(() => {
    if (!subject) return [];
    return data.resources.filter((r) => r.subjectId === subject.id);
  }, [data.resources, subject]);

  const notes = subjectResources.filter((r) => r.category === "note");
  const papers = subjectResources.filter((r) => r.category === "old_paper");
  const digital = subjectResources.filter((r) => r.category === "digital_resource");

  const teachingFaculty = useMemo(() => {
    if (!subject) return [];
    return data.faculty.filter((f) =>
      f.dealing.some(
        (d) => d.subjectCode.toLowerCase() === subject.code.toLowerCase()
      )
    );
  }, [data.faculty, subject]);

  if (!subject) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-navy-900">Subject Not Found</h1>
        <p className="text-sm text-slate-600">
          This subject may have been removed or updated in Admin.
        </p>
        <Link
          href="/timetable"
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-gold-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Timetable
        </Link>
      </div>
    );
  }

  const currentList =
    activeTab === "note" ? notes : activeTab === "old_paper" ? papers : digital;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/timetable"
        className="inline-flex items-center gap-2 text-sm font-semibold text-navy-800 hover:text-blue-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Timetable &amp; Subjects
      </Link>

      {/* Subject Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-gold-400 px-3 py-1 font-mono text-xs font-extrabold text-navy-950">
            {subject.code}
          </span>
          <span className="rounded-full border border-navy-600 bg-navy-950/60 px-3 py-1 text-xs font-semibold text-amber-200">
            Year {subject.year} • Sem {subject.semester} • {subject.subjectType}
          </span>
          <span className="rounded-full border border-navy-600 bg-navy-950/60 px-3 py-1 text-xs font-semibold text-slate-200">
            {subject.credits} Credits
          </span>
          {subject.program && (
            <span className="rounded-full border border-gold-400/40 bg-gold-400/15 px-3 py-1 text-xs font-semibold text-gold-400">
              {subject.program}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{subject.name}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
          {subject.description}
        </p>

        <p className="mt-3 text-xs text-amber-200">
          Shared uniformly across all CSE &amp; CSBS sections taking {subject.code}.
        </p>

        {teachingFaculty.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy-700 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-400">
              <UserCheck className="h-4 w-4" />
              Handling Faculty:
            </span>
            {teachingFaculty.map((fac) => (
              <Link
                key={fac.id}
                href={`/faculty?highlight=${fac.id}`}
                className="rounded-lg border border-navy-600 bg-navy-950/70 px-3 py-1 text-xs font-semibold text-white hover:border-gold-400 hover:text-gold-400"
              >
                {fac.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* 3 Sub-sections Tabs: Notes | Old Papers | Digital Resources */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setActiveTab("note")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
            activeTab === "note"
              ? "bg-navy-900 text-gold-400 shadow-md"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <FileText className="h-4 w-4" />
          Notes ({notes.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("old_paper")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
            activeTab === "old_paper"
              ? "bg-navy-900 text-gold-400 shadow-md"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <ScrollText className="h-4 w-4" />
          Old Question Papers ({papers.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("digital_resource")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
            activeTab === "digital_resource"
              ? "bg-navy-900 text-gold-400 shadow-md"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <PlayCircle className="h-4 w-4" />
          Digital Resources / YouTube ({digital.length})
        </button>
      </div>

      {/* Resource List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {currentList.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">
              No items uploaded yet in this section.
            </p>
            <p className="text-xs text-slate-500">
              Add Notes, Old Papers, or YouTube links anytime from the{" "}
              <Link href="/admin" className="font-bold text-blue-700 underline">
                Admin Panel
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {currentList.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-gold-500 hover:bg-white hover:shadow-md"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-gold-400">
                      {res.unitOrYear}
                    </span>
                    <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                      {res.platformOrType}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-navy-900 group-hover:text-blue-700">
                    {res.title}
                  </h3>
                  <p className="font-mono text-[11px] text-slate-500">
                    Added: {res.uploadedAt}
                  </p>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-navy-800 group-hover:bg-gold-400 group-hover:text-navy-950">
                  <ExternalLink className="h-4 w-4" />
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
