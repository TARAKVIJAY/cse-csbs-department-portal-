"use client";

import React, { useEffect, useState } from "react";
import { Lock, LogIn, ShieldCheck } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const DEMO_PIN = process.env.NEXT_PUBLIC_DEMO_ADMIN_PIN || "cse-admin-2026";
const SESSION_KEY = "cse_csbs_demo_admin_unlocked";

export default function AdminAuthGate({
  children,
}: {
  children: (logout: () => void) => React.ReactNode;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);

  // Supabase login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Demo PIN field
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = getSupabaseClient();
      if (supabase && isSupabaseConfigured) {
        const { data } = await supabase.auth.getSession();
        setUnlocked(Boolean(data.session));
      } else if (typeof window !== "undefined") {
        setUnlocked(window.sessionStorage.getItem(SESSION_KEY) === "true");
      }
      setChecking(false);
    };
    void checkAuth();
  }, []);

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(authErr.message);
      } else {
        setUnlocked(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (pin.trim() === DEMO_PIN) {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SESSION_KEY, "true");
      }
      setUnlocked(true);
    } else {
      setError("Incorrect Admin Passcode. Default preview PIN is cse-admin-2026");
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase && isSupabaseConfigured) {
      await supabase.auth.signOut();
    } else if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
    setUnlocked(false);
  };

  if (checking) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-slate-500">
        Checking admin session...
      </div>
    );
  }

  if (unlocked) {
    return <>{children(handleLogout)}</>;
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
        <div className="bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400 text-navy-950">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold">CSE &amp; CSBS Admin Panel</h1>
          <p className="mt-1 text-xs text-slate-300">
            {isSupabaseConfigured
              ? "Sign in with your Supabase Admin Email & Password to manage live department data."
              : "Preview Mode: Enter Admin Passcode to edit data locally in your browser."}
          </p>
        </div>

        <div className="p-6">
          {isSupabaseConfigured ? (
            <form onSubmit={handleSupabaseLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="csehead@vnrvjiet.in"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-bold text-gold-400 hover:bg-navy-800 disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {submitting ? "Signing In..." : "Sign In to Admin"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleDemoLogin} className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <span className="font-bold">Supabase not connected yet.</span> You can
                test everything in Preview Mode using passcode{" "}
                <code className="rounded bg-amber-200/70 px-1.5 py-0.5 font-mono font-bold">
                  cse-admin-2026
                </code>
                .
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Admin Passcode
                </label>
                <input
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter passcode"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              {error && (
                <p className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-bold text-gold-400 hover:bg-navy-800"
              >
                <ShieldCheck className="h-4 w-4" />
                Unlock Admin Panel
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
