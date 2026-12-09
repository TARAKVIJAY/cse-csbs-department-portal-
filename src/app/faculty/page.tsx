"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  BookOpen,
  Building2,
  GraduationCap,
  Mail,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";
import { Faculty } from "@/types/portal";

function FacultyDirectoryContent() {
  const { data } = usePortalData();
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const [query, setQuery] = useState("");
  const [designationFilter, setDesignationFilter] = useState("All");
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);

  useEffect(() => {
    if (highlightId) {
      const match = data.faculty.find((f) => f.id === highlightId);
      if (match) setSelectedFaculty(match);
    }
  }, [highlightId, data.faculty]);

  const designations = useMemo(() => {
    const unique = Array.from(new Set(data.faculty.map((f) => f.designation)));
    return ["All", ...unique];
  }, [data.faculty]);

  const filteredFaculty = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.faculty.filter((f) => {
      const matchesDesig =
        designationFilter === "All" || f.designation === designationFilter;
      if (!matchesDesig) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.specialization.toLowerCase().includes(q) ||
        f.qualification.toLowerCase().includes(q) ||
        f.dealing.some(
          (d) =>
            d.subjectName.toLowerCase().includes(q) ||
            d.subjectCode.toLowerCase().includes(q)
        )
      );
    });
  }, [data.faculty, query, designationFilter]);

  const findSubjectId = (code: string) => {
    const found = data.subjects.find(
      (s) => s.code.toLowerCase() === code.toLowerCase()
    );
    return found?.id;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-400">
              <Users className="h-3.5 w-3.5" />
              CSE &amp; CSBS Teaching Team
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Department Faculty Directory
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              View faculty profiles, dealing subjects, and assigned classes. Click any card
              to open their complete educational biography.
            </p>
          </div>
          <div className="rounded-2xl border border-navy-700 bg-navy-950/60 px-4 py-3 text-center">
            <p className="text-2xl font-extrabold text-gold-400">{data.faculty.length}</p>
            <p className="text-xs text-slate-300">Faculty Members</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by faculty name, AI/ML, CSBS, subject code..."
              className="w-full rounded-xl border border-navy-700 bg-navy-950/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {designations.map((desig) => (
              <button
                key={desig}
                type="button"
                onClick={() => setDesignationFilter(desig)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  designationFilter === desig
                    ? "bg-gold-400 text-navy-950"
                    : "border border-navy-700 bg-navy-800 text-slate-200 hover:border-gold-400/50"
                }`}
              >
                {desig}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Faculty Cards */}
      {filteredFaculty.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          No faculty members match your search.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFaculty.map((fac) => (
            <button
              key={fac.id}
              type="button"
              onClick={() => setSelectedFaculty(fac)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg"
            >
              <div>
                <div className="flex items-start gap-4">
                  <img
                    src={fac.photoUrl || "/images/fac-male-1.svg"}
                    alt={fac.name}
                    className="h-20 w-20 shrink-0 rounded-2xl border-2 border-gold-400 bg-navy-900 object-cover shadow"
                  />
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold text-navy-900 group-hover:text-blue-700">
                      {fac.name}
                    </h2>
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                      {fac.designation}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                      {fac.qualification}
                    </p>
                    <span className="mt-1.5 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-navy-800">
                      {fac.experienceYears}+ Years Exp.
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Dealing Subjects &amp; Classes
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {fac.dealing.length === 0 ? (
                      <span className="text-xs text-slate-400">
                        Details updated soon
                      </span>
                    ) : (
                      fac.dealing.map((d, idx) => (
                        <span
                          key={`${d.subjectCode}-${d.year}-${d.section}-${idx}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-navy-900"
                        >
                          <BookOpen className="h-3 w-3 text-blue-700" />
                          {d.subjectName}
                          <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] text-gold-400">
                            Y{d.year}-{d.section}
                          </span>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-blue-700">
                <span>Cabin: {fac.cabinNo}</span>
                <span className="group-hover:translate-x-0.5 transition">
                  View Full Bio →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Faculty Educational Bio Modal */}
      {selectedFaculty && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedFaculty(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Banner */}
            <div className="relative bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white">
              <button
                type="button"
                onClick={() => setSelectedFaculty(null)}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-lg bg-navy-950/60 p-2 text-slate-200 hover:bg-gold-400 hover:text-navy-950"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <img
                  src={selectedFaculty.photoUrl || "/images/fac-male-1.svg"}
                  alt={selectedFaculty.name}
                  className="h-28 w-28 shrink-0 rounded-2xl border-4 border-gold-400 bg-navy-950 object-cover shadow-lg"
                />
                <div className="text-center sm:text-left">
                  <span className="inline-block rounded-full bg-gold-400/20 px-3 py-0.5 text-xs font-bold text-gold-400">
                    {selectedFaculty.designation}
                  </span>
                  <h2 className="mt-1.5 text-2xl font-extrabold">
                    {selectedFaculty.name}
                  </h2>
                  <p className="text-sm text-amber-200">
                    {selectedFaculty.qualification}
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs text-slate-300 sm:justify-start">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-gold-400" />
                      {selectedFaculty.cabinNo}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-gold-400" />
                      {selectedFaculty.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="space-y-6 p-6">
              <div>
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800">
                  <Sparkles className="h-4 w-4 text-gold-600" />
                  Academic Biography &amp; Specialization
                </h3>
                <p className="mt-2 text-sm font-semibold text-blue-700">
                  Area of Specialization: {selectedFaculty.specialization} (
                  {selectedFaculty.experienceYears}+ Years Experience)
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {selectedFaculty.bio}
                </p>
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800">
                  <GraduationCap className="h-4 w-4 text-gold-600" />
                  Complete Educational Qualifications
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {selectedFaculty.education.map((edu) => (
                    <li
                      key={edu}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800"
                    >
                      {edu}
                    </li>
                  ))}
                </ul>
              </div>

              {selectedFaculty.publications.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800">
                    <Award className="h-4 w-4 text-gold-600" />
                    Selected Research &amp; Publications
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {selectedFaculty.publications.map((pub) => (
                      <li
                        key={pub}
                        className="rounded-xl border border-amber-200 bg-amber-50/50 px-3.5 py-2.5 text-sm text-slate-700"
                      >
                        {pub}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800">
                  <BookOpen className="h-4 w-4 text-gold-600" />
                  Dealing Subjects &amp; Assigned Classes
                </h3>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {selectedFaculty.dealing.map((d, idx) => {
                    const subId = findSubjectId(d.subjectCode);
                    return (
                      <div
                        key={`${d.subjectCode}-${d.year}-${d.section}-${idx}`}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-navy-900">
                            {d.subjectCode} — {d.subjectName}
                          </p>
                          <p className="text-xs text-slate-500">
                            Year {d.year} • Section {d.section}
                          </p>
                        </div>
                        {subId && (
                          <Link
                            href={`/subjects/${subId}`}
                            onClick={() => setSelectedFaculty(null)}
                            className="rounded-lg bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-gold-400 hover:bg-blue-700"
                          >
                            Notes →
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FacultyPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
          Loading CSE &amp; CSBS Faculty Directory...
        </div>
      }
    >
      <FacultyDirectoryContent />
    </Suspense>
  );
}
