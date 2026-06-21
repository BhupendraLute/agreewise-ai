"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing-page-components/Footer";
import {
  Cookie,
  Shield,
  BarChart2,
  Settings2,
  CheckCircle2,
  Info,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type CookieCategory = {
  id: string;
  icon: React.ElementType;
  label: string;
  description: string;
  details: string[];
  required?: boolean;
};

type Preferences = Record<string, boolean>;

// ─── Cookie categories ────────────────────────────────────────────────────────

const categories: CookieCategory[] = [
  {
    id: "necessary",
    icon: Shield,
    label: "Strictly Necessary",
    description:
      "Required for the platform to function. Manages your login session and authentication state via NextAuth. Cannot be disabled.",
    details: [
      "next-auth.session-token — keeps you logged in",
      "next-auth.csrf-token — protects against cross-site request forgery",
      "agreewise_cookie_consent — remembers that you have set your preferences",
    ],
    required: true,
  },
  {
    id: "analytics",
    icon: BarChart2,
    label: "Error & Performance Monitoring",
    description:
      "Helps us detect crashes and performance issues so we can fix them quickly. No personally identifiable data is collected or shared.",
    details: [
      "JavaScript error reporting (client-side crashes)",
      "API response-time monitoring",
      "Upload success / failure rates",
    ],
  },
  {
    id: "preferences",
    icon: Settings2,
    label: "Functionality & Preferences",
    description:
      "Remembers your personalisation choices across sessions. All data is stored locally in your browser — nothing is sent to our servers.",
    details: [
      "Dark / light mode preference (via next-themes)",
      "Sidebar collapsed / expanded state",
      "agreewise_cookie_prefs — your cookie settings",
    ],
  },
];

// ─── Storage helpers ──────────────────────────────────────────────────────────

const STORAGE_KEY = "agreewise_cookie_prefs";

function loadPrefs(): Preferences {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  // Defaults
  return { necessary: true, analytics: false, preferences: true };
}

function savePrefs(prefs: Preferences) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  // Also set a flag so the banner knows consent was given
  localStorage.setItem("agreewise_cookie_consent", "true");
}

// ─── Toggle Switch ────────────────────────────────────────────────────────────

function ToggleSwitch({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={[
        "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent",
        "transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        checked ? "bg-primary" : "bg-slate-200 dark:bg-slate-700",
        disabled ? "opacity-60 cursor-not-allowed" : "",
      ].join(" ")}
    >
      <span
        className={[
          "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-md ring-0",
          "transform transition-transform duration-200 ease-in-out",
          checked ? "translate-x-5" : "translate-x-0",
        ].join(" ")}
      />
    </button>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CookieSettingsPage() {
  const [prefs, setPrefs] = useState<Preferences>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  function toggle(id: string, val: boolean) {
    setPrefs((prev) => ({ ...prev, [id]: val }));
    setSaved(false);
  }

  function handleSave() {
    savePrefs(prefs);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleAcceptAll() {
    const all: Preferences = {};
    categories.forEach((c) => (all[c.id] = true));
    setPrefs(all);
    savePrefs(all);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleRejectOptional() {
    const minimal: Preferences = {};
    categories.forEach((c) => (minimal[c.id] = !!c.required));
    setPrefs(minimal);
    savePrefs(minimal);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="w-full mx-auto max-w-[1440px]">
      <Navbar />
      <main className="bg-background">
        {/* Hero */}
        <section className="relative py-20 px-6 md:px-12 lg:px-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-teal-50/20 to-emerald-50/10 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pointer-events-none" />
          <div className="relative max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-sm font-semibold mb-6">
              <Cookie className="h-4 w-4" />
              Your Preferences
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
              Cookie Settings
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              We use cookies to provide and improve our service. You are in full
              control — choose exactly which categories you are comfortable with.
            </p>
          </div>
        </section>

        {/* Controls */}
        <section className="pb-20 px-6 md:px-12 lg:px-24">
          <div className="max-w-3xl mx-auto">

            {/* Quick-action strip */}
            <div className="flex flex-col sm:flex-row items-center gap-3 p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 mb-8">
              <div className="flex items-start gap-2 flex-1 text-sm text-slate-500 dark:text-slate-400">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0 text-slate-400" />
                <span>
                  Your choices are saved locally and respected across sessions.
                  Strictly necessary cookies cannot be disabled.
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={handleRejectOptional}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Reject Optional
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-teal-600 text-white hover:opacity-90 transition-opacity"
                >
                  Accept All
                </button>
              </div>
            </div>

            {/* Category cards */}
            <div className="space-y-4">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isOn = !!prefs[cat.id];
                return (
                  <div
                    key={cat.id}
                    className={[
                      "rounded-2xl border overflow-hidden transition-all duration-200",
                      isOn
                        ? "border-teal-300 dark:border-teal-700 shadow-sm shadow-teal-100 dark:shadow-teal-900/30"
                        : "border-slate-200 dark:border-slate-800",
                      "bg-white dark:bg-slate-900",
                    ].join(" ")}
                  >
                    {/* Card header row */}
                    <div className="flex items-center gap-4 px-6 py-5">
                      <div
                        className={`flex items-center justify-center h-10 w-10 rounded-xl flex-shrink-0 transition-colors ${
                          isOn
                            ? "bg-teal-500/10 text-teal-600 dark:text-teal-400"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                            {cat.label}
                          </h2>
                          {cat.required && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                              Always On
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                          {cat.description}
                        </p>
                      </div>
                      <ToggleSwitch
                        checked={isOn}
                        disabled={cat.required}
                        onChange={(v) => toggle(cat.id, v)}
                      />
                    </div>

                    {/* Detail list */}
                    <div className="px-6 pb-5 border-t border-slate-100 dark:border-slate-800 pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                        What's included
                      </p>
                      <ul className="space-y-1.5">
                        {cat.details.map((d) => (
                          <li
                            key={d}
                            className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400"
                          >
                            <span
                              className={`mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0 ${
                                isOn
                                  ? "bg-teal-500"
                                  : "bg-slate-300 dark:bg-slate-600"
                              }`}
                            />
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Save button */}
            <div className="mt-8 flex items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                {saved ? (
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 text-sm font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    Preferences saved successfully!
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Save your selections to apply your cookie preferences.
                  </p>
                )}
              </div>
              <button
                onClick={handleSave}
                className="flex-shrink-0 px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition-opacity active:scale-95"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </div>
  );
}
