"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Calculator,
  CalendarDays,
  Code2,
  FlaskConical,
  Home,
  Menu,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/faculty", label: "Faculty", icon: Users },
  { href: "/attendance", label: "Attendance", icon: Calculator },
  { href: "/timetable", label: "Timetable", icon: BookOpen },
  { href: "/labs", label: "Labs", icon: FlaskConical },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = usePortalData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { subjects: [], faculty: [], labs: [] };
    return {
      subjects: data.subjects
        .filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            s.shortName.toLowerCase().includes(q)
        )
        .slice(0, 5),
      faculty: data.faculty
        .filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.specialization.toLowerCase().includes(q) ||
            f.dealing.some(
              (d) =>
                d.subjectName.toLowerCase().includes(q) ||
                d.subjectCode.toLowerCase().includes(q)
            )
        )
        .slice(0, 5),
      labs: data.labs
        .filter(
          (l) =>
            l.name.toLowerCase().includes(q) ||
            l.roomNo.toLowerCase().includes(q) ||
            l.subjectName.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query, data]);

  const navigateFromSearch = (url: string) => {
    setSearchOpen(false);
    setQuery("");
    router.push(url);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-navy-700/60 bg-navy-900/95 text-white backdrop-blur-md shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-gold-500 text-navy-950 shadow-md transition-transform group-hover:scale-105">
              <Code2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight sm:text-lg">
                  {data.settings.shortName}
                </span>
                <span className="hidden rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-400 sm:inline-block">
                  Department Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-300 line-clamp-1">
                {data.settings.collegeName}
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-gold-400 text-navy-950 font-semibold shadow-sm"
                      : "text-slate-200 hover:bg-navy-800 hover:text-gold-400"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Global Search"
              className="flex items-center gap-2 rounded-lg border border-navy-700 bg-navy-800/80 px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:border-gold-400/60 hover:text-gold-400 sm:px-3"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded bg-navy-950 px-1.5 py-0.5 text-[10px] text-slate-400 md:inline">
                Ctrl K
              </kbd>
            </button>

            <Link
              href="/admin"
              className={`hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition sm:flex ${
                pathname.startsWith("/admin")
                  ? "border-gold-400 bg-gold-400 text-navy-950"
                  : "border-gold-400/40 bg-gold-400/10 text-gold-400 hover:bg-gold-400 hover:text-navy-950"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Admin
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="rounded-lg border border-navy-700 bg-navy-800 p-2 text-slate-200 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileOpen && (
          <div className="border-t border-navy-700 bg-navy-900 px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-gold-400 text-navy-950 font-semibold"
                        : "bg-navy-800/70 text-slate-200"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-gold-400/40 bg-gold-400/15 px-3 py-2.5 text-sm font-semibold text-gold-400"
              >
                <Settings className="h-4 w-4" />
                Admin Data Panel
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom App Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-navy-700/70 bg-navy-900/95 px-1 py-1.5 text-slate-300 backdrop-blur-md lg:hidden">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                isActive ? "text-gold-400" : "text-slate-300"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/70 p-4 pt-16 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
              <Search className="h-5 w-5 text-navy-700" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search subjects (25PC1CS201, CSBS), faculty, or labs (C-204)..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4 space-y-4">
              {!query.trim() ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Type a subject name, code, faculty name, or lab room number to jump directly.
                </p>
              ) : (
                <>
                  {searchResults.subjects.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-navy-700">
                        Subjects &amp; Notes
                      </p>
                      <div className="space-y-1">
                        {searchResults.subjects.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => navigateFromSearch(`/subjects/${sub.id}`)}
                            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-amber-50"
                          >
                            <div>
                              <span className="font-semibold text-navy-900">{sub.name}</span>
                              <span className="ml-2 text-xs text-slate-500">
                                Year {sub.year} • Sem {sub.semester}
                              </span>
                            </div>
                            <span className="rounded bg-navy-900 px-2 py-0.5 text-xs font-semibold text-gold-400">
                              {sub.code}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.faculty.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-navy-700">
                        Faculty
                      </p>
                      <div className="space-y-1">
                        {searchResults.faculty.map((fac) => (
                          <button
                            key={fac.id}
                            type="button"
                            onClick={() => navigateFromSearch(`/faculty?highlight=${fac.id}`)}
                            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-amber-50"
                          >
                            <div>
                              <span className="font-semibold text-navy-900">{fac.name}</span>
                              <span className="ml-2 text-xs text-slate-500">
                                {fac.designation}
                              </span>
                            </div>
                            <span className="text-xs text-navy-700">{fac.cabinNo}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.labs.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-navy-700">
                        Laboratories
                      </p>
                      <div className="space-y-1">
                        {searchResults.labs.map((lab) => (
                          <button
                            key={lab.id}
                            type="button"
                            onClick={() => navigateFromSearch(`/labs?highlight=${lab.id}`)}
                            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-amber-50"
                          >
                            <span className="font-semibold text-navy-900">{lab.name}</span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-navy-900">
                              {lab.roomNo}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.subjects.length === 0 &&
                    searchResults.faculty.length === 0 &&
                    searchResults.labs.length === 0 && (
                      <p className="py-6 text-center text-sm text-slate-500">
                        No matching subjects, faculty, or labs found for &ldquo;{query}&rdquo;.
                      </p>
                    )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
