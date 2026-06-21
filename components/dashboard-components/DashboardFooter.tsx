import Link from "next/link";

/**
 * Lightweight footer used inside dashboard pages.
 * Keeps legal links consistent across all dashboard views.
 */
export function DashboardFooter() {
  return (
    <footer className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
      <p>© {new Date().getFullYear()} AgreeWise.</p>
      <div className="flex gap-6 font-semibold uppercase tracking-wider">
        <Link
          href="/terms"
          className="hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Terms of Service
        </Link>
        <Link
          href="/privacy"
          className="hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Privacy Policy
        </Link>
        <Link
          href="/cookie-settings"
          className="hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Cookie Settings
        </Link>
      </div>
    </footer>
  );
}
