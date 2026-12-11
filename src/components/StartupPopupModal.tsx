"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, BellRing, X } from "lucide-react";
import { usePortalData } from "@/context/PortalDataContext";
import { StartupPopupConfig } from "@/types/portal";

export function PopupNoticeView({
  popup,
  onClose,
}: {
  popup: StartupPopupConfig;
  onClose: () => void;
}) {
  const showImage =
    (popup.contentMode === "image" || popup.contentMode === "both") &&
    Boolean(popup.imageUrl?.trim());
  const showMessage =
    popup.contentMode === "message" || popup.contentMode === "both";

  const actionUrl = popup.actionUrl?.trim();
  const isExternal = Boolean(actionUrl && /^https?:\/\//i.test(actionUrl));

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={popup.title || "Department Announcement"}
    >
      <div
        className="animate-modal-pop relative w-full max-w-xl overflow-hidden rounded-3xl border border-gold-400/35 bg-navy-900 text-white shadow-2xl shadow-gold-400/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-gold-400 via-amber-300 to-gold-500" />

        {/* Close (×) Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup notice"
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-navy-950/80 text-white shadow-lg backdrop-blur-sm transition hover:scale-105 hover:border-gold-400 hover:bg-gold-400 hover:text-navy-950"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image / Event Poster */}
        {showImage && (
          <div className="relative max-h-[55vh] w-full overflow-hidden bg-navy-950">
            <img
              src={popup.imageUrl}
              alt={popup.title || "Department Announcement"}
              className="max-h-[55vh] w-full object-contain"
            />
          </div>
        )}

        {/* Message / Notice Content */}
        {(showMessage || (!showImage && !showMessage)) && (
          <div className="space-y-4 p-6 sm:p-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-400">
              <BellRing className="h-3.5 w-3.5" />
              <span>{popup.badgeText || "Important Notice"}</span>
            </div>

            {popup.title && (
              <h2 className="pr-8 text-xl font-extrabold leading-snug text-white sm:text-2xl">
                {popup.title}
              </h2>
            )}

            {popup.message && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300 sm:text-base">
                {popup.message}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {actionUrl ? (
                isExternal ? (
                  <a
                    href={actionUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-300 px-5 py-2.5 text-sm font-extrabold text-navy-950 shadow-lg shadow-gold-400/20 transition hover:brightness-110"
                  >
                    {popup.actionLabel || "Open Link"}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    href={actionUrl}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-300 px-5 py-2.5 text-sm font-extrabold text-navy-950 shadow-lg shadow-gold-400/20 transition hover:brightness-110"
                  >
                    {popup.actionLabel || "View Details"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-navy-600 bg-navy-800 px-4 py-2 text-xs font-bold text-slate-200 transition hover:border-gold-400 hover:text-gold-400"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Footer Dismiss Bar for Image-Only Mode */}
        {popup.contentMode === "image" && (
          <div className="flex items-center justify-between gap-3 border-t border-navy-700 bg-navy-950/90 px-5 py-3">
            <span className="truncate text-xs font-bold text-gold-400">
              {popup.title || popup.badgeText || "Important Announcement"}
            </span>
            <div className="flex items-center gap-2">
              {actionUrl &&
                (isExternal ? (
                  <a
                    href={actionUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-lg bg-gold-400 px-3 py-1.5 text-xs font-extrabold text-navy-950"
                  >
                    {popup.actionLabel || "Open"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={actionUrl}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-lg bg-gold-400 px-3 py-1.5 text-xs font-extrabold text-navy-950"
                  >
                    {popup.actionLabel || "Open"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-navy-700 bg-navy-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-gold-400"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StartupPopupModal() {
  const { data, loading } = usePortalData();
  const pathname = usePathname();
  const popup = data.settings.startupPopup;

  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDismissed(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (loading) return null;
  if (!popup || !popup.enabled) return null;
  if (pathname.startsWith("/admin")) return null;
  if (dismissed) return null;

  const hasContent =
    Boolean(popup.title?.trim()) ||
    Boolean(popup.message?.trim()) ||
    Boolean(popup.imageUrl?.trim());
  if (!hasContent) return null;

  return <PopupNoticeView popup={popup} onClose={() => setDismissed(true)} />;
}
