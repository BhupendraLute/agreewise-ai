"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X, ChevronRight } from "lucide-react";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show only if user hasn't consented yet
    const hasConsent = localStorage.getItem("agreewise_cookie_consent");
    if (!hasConsent) {
      // Slight delay so it doesn't flash on initial load
      const t = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  function acceptAll() {
    localStorage.setItem(
      "agreewise_cookie_prefs",
      JSON.stringify({ necessary: true, analytics: true, preferences: true, marketing: true })
    );
    localStorage.setItem("agreewise_cookie_consent", "true");
    setVisible(false);
  }

  function acceptNecessary() {
    localStorage.setItem(
      "agreewise_cookie_prefs",
      JSON.stringify({ necessary: true, analytics: false, preferences: true, marketing: false })
    );
    localStorage.setItem("agreewise_cookie_consent", "true");
    setVisible(false);
  }

  function dismiss() {
    // Treated same as "necessary only"
    acceptNecessary();
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className={[
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] w-[calc(100vw-2rem)] max-w-2xl",
        "rounded-2xl border border-slate-200 dark:border-slate-700",
        "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md",
        "shadow-2xl shadow-slate-900/10 dark:shadow-slate-950/40",
        "p-5 sm:p-6",
        "animate-in slide-in-from-bottom-4 fade-in duration-400",
      ].join(" ")}
    >
      {/* Dismiss X */}
      <button
        onClick={dismiss}
        aria-label="Dismiss cookie banner"
        className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-4 pr-6">
        {/* Icon */}
        <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
          <Cookie className="h-5 w-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            We use cookies
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            AgreeWise uses cookies to ensure the platform works correctly and to
            understand how you interact with it. You choose what you're
            comfortable with.{" "}
            <Link
              href="/privacy"
              className="text-primary underline underline-offset-2 hover:opacity-80"
            >
              Privacy Policy
            </Link>
            .
          </p>

          {/* Actions */}
          <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              onClick={acceptAll}
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Accept All
            </button>
            <button
              onClick={acceptNecessary}
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Necessary Only
            </button>
            <Link
              href="/cookie-settings"
              onClick={() => setVisible(false)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              Manage Settings
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
