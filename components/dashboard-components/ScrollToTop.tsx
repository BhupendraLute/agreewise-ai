"use client";

import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // We observe the main scrollable container inside SidebarInset
    const scrollable = document.querySelector("main");
    if (!scrollable) return;

    const onScroll = () => {
      setVisible(scrollable.scrollTop > 300);
    };

    scrollable.addEventListener("scroll", onScroll, { passive: true });
    return () => scrollable.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    const scrollable = document.querySelector("main");
    scrollable?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      className={[
        "fixed bottom-8 right-8 z-50",
        "flex items-center justify-center",
        "h-11 w-11 rounded-full",
        "bg-slate-900 dark:bg-white",
        "text-white dark:text-slate-900",
        "shadow-lg hover:shadow-xl",
        "ring-1 ring-slate-900/10 dark:ring-white/10",
        "transition-all duration-300 ease-in-out",
        "hover:scale-110 active:scale-95",
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none",
      ].join(" ")}
    >
      <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
    </button>
  );
}
