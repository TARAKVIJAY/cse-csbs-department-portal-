"use client";

import React from "react";
import Link from "next/link";
import { Code2, Mail, MapPin } from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";

export default function Footer() {
  const { data, source } = usePortalData();

  return (
    <footer className="mt-16 border-t border-navy-800 bg-navy-950 pb-20 text-slate-300 lg:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-400 text-navy-950">
                <Code2 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold">{data.settings.shortName} Portal</p>
                <p className="text-xs text-slate-400">{data.settings.collegeName}</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {data.settings.tagline}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-navy-700 bg-navy-900 px-3 py-1 text-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  source === "supabase" ? "bg-emerald-400" : "bg-gold-400"
                }`}
              />
              {source === "supabase" ? "Connected to Cloud DB" : "Preview Mode (Local Seed)"}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-400">
              Quick Access
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <li>
                <Link href="/faculty" className="hover:text-gold-400">
                  Faculty Info
                </Link>
              </li>
              <li>
                <Link href="/attendance" className="hover:text-gold-400">
                  Attendance Calc
                </Link>
              </li>
              <li>
                <Link href="/timetable" className="hover:text-gold-400">
                  Timetable &amp; Notes
                </Link>
              </li>
              <li>
                <Link href="/labs" className="hover:text-gold-400">
                  Labs &amp; Equipment
                </Link>
              </li>
              <li>
                <Link href="/calendar" className="hover:text-gold-400">
                  Academic Calendar
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-gold-400">
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-400">
              Department Contact
            </h3>
            <div className="mt-3 space-y-2 text-sm text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{data.settings.blockLocation}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <span>{data.settings.contactEmail}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-navy-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {data.settings.departmentName}. Built for CSE &amp; CSBS Students.
        </div>
      </div>
    </footer>
  );
}
