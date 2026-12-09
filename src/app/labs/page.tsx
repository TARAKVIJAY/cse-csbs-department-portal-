"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Code2,
  DoorOpen,
  FlaskConical,
  Search,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";
import { Lab } from "@/types/portal";

function LabsDirectoryContent() {
  const { data } = usePortalData();
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const [query, setQuery] = useState("");
  const [selectedLab, setSelectedLab] = useState<Lab | null>(null);

  useEffect(() => {
    if (highlightId) {
      const found = data.labs.find((l) => l.id === highlightId);
      if (found) setSelectedLab(found);
    }
  }, [highlightId, data.labs]);

  const filteredLabs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.labs;
    return data.labs.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.roomNo.toLowerCase().includes(q) ||
        l.subjectName.toLowerCase().includes(q) ||
        l.subjectCode.toLowerCase().includes(q) ||
        l.equipment.some((eq) => eq.name.toLowerCase().includes(q))
    );
  }, [data.labs, query]);

  const getFaculty = (id: string) => data.faculty.find((f) => f.id === id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-400">
              <FlaskConical className="h-3.5 w-3.5" />
              Practical Laboratories &amp; Computing Infrastructure
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              CSE &amp; CSBS Department Laboratories
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Browse all department labs and room numbers. Click any lab to view subject
              details, software stacks, and complete hardware inventory.
            </p>
          </div>
          <div className="rounded-2xl border border-navy-700 bg-navy-950/60 px-4 py-3 text-center">
            <p className="text-2xl font-extrabold text-gold-400">{data.labs.length}</p>
            <p className="text-xs text-slate-300">Active Labs</p>
          </div>
        </div>

        <div className="relative mt-6 max-w-xl">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search labs, room numbers (C-204), PyTorch, Docker, GPU..."
            className="w-full rounded-xl border border-navy-700 bg-navy-950/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Labs Grid */}
      {filteredLabs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          No laboratories match your search.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredLabs.map((lab) => {
            const incharge = getFaculty(lab.inchargeFacultyId);
            const totalUnits = lab.equipment.reduce((acc, e) => acc + e.quantity, 0);

            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => setSelectedLab(lab)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3 py-1.5 font-mono text-xs font-extrabold text-gold-400">
                      <DoorOpen className="h-3.5 w-3.5" />
                      Room {lab.roomNo}
                    </span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                      {lab.equipment.length} Equipment Types ({totalUnits} Units)
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-extrabold text-navy-900 group-hover:text-blue-700">
                    {lab.name}
                  </h2>
                  <p className="mt-1 text-xs font-bold text-blue-700">
                    {lab.subjectCode} — {lab.subjectName}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
                    {lab.description}
                  </p>

                  {lab.softwareTools.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {lab.softwareTools.slice(0, 4).map((tool) => (
                        <span
                          key={tool}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-medium text-slate-600">
                    In-charge: <strong>{incharge?.name || "CSE Faculty"}</strong>
                  </span>
                  <span className="font-bold text-blue-700">
                    View Equipment &amp; Info →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Lab Complete Info Modal */}
      {selectedLab && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedLab(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white">
              <button
                type="button"
                onClick={() => setSelectedLab(null)}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-lg bg-navy-950/60 p-2 text-slate-200 hover:bg-gold-400 hover:text-navy-950"
              >
                <X className="h-5 w-5" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-lg bg-gold-400 px-3 py-1 font-mono text-xs font-extrabold text-navy-950">
                <DoorOpen className="h-3.5 w-3.5" />
                Room {selectedLab.roomNo}
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold">{selectedLab.name}</h2>
              <p className="mt-1 text-sm text-amber-200">
                <BookOpen className="mr-1.5 inline h-4 w-4" />
                Subject: {selectedLab.subjectCode} — {selectedLab.subjectName}
              </p>
            </div>

            <div className="space-y-6 p-6">
              <p className="text-sm leading-relaxed text-slate-700">
                {selectedLab.description}
              </p>

              {/* Incharge & Tools */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
                    <UserCheck className="h-4 w-4 text-gold-600" />
                    Lab In-Charge
                  </p>
                  {(() => {
                    const fac = getFaculty(selectedLab.inchargeFacultyId);
                    return fac ? (
                      <div className="mt-2 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-navy-900">{fac.name}</p>
                          <p className="text-xs text-slate-500">{fac.cabinNo}</p>
                        </div>
                        <Link
                          href={`/faculty?highlight=${fac.id}`}
                          onClick={() => setSelectedLab(null)}
                          className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-semibold text-gold-400"
                        >
                          Bio →
                        </Link>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-slate-600">Assigned CSE Faculty</p>
                    );
                  })()}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
                    <Code2 className="h-4 w-4 text-gold-600" />
                    Software &amp; Tech Stack
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedLab.softwareTools.length === 0 ? (
                      <span className="text-xs text-slate-500">Computing Lab</span>
                    ) : (
                      selectedLab.softwareTools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-900"
                        >
                          {tool}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Equipment Table */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-navy-900">
                  <Wrench className="h-4 w-4 text-gold-600" />
                  Complete Equipment &amp; Systems Inventory
                </h3>
                <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-navy-900 text-xs font-bold uppercase text-gold-400">
                      <tr>
                        <th className="px-4 py-3">Equipment Name</th>
                        <th className="px-4 py-3">Specifications / Model</th>
                        <th className="px-4 py-3 text-center">Qty</th>
                        <th className="px-4 py-3">Purpose</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {selectedLab.equipment.map((eq) => (
                        <tr key={eq.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-bold text-navy-900">{eq.name}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{eq.specs}</td>
                          <td className="px-4 py-3 text-center font-mono font-bold text-blue-700">
                            {eq.quantity}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700">{eq.purpose}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LabsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
          Loading CSE &amp; CSBS Laboratories...
        </div>
      }
    >
      <LabsDirectoryContent />
    </Suspense>
  );
}
