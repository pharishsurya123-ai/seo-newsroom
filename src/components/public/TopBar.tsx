"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Search, Sun, Moon, Bookmark, ShieldCheck } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

export function TopBar() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    setMounted(true);
    setCurrentDate(format(new Date(), "EEEE, MMMM d, yyyy"));
  }, []);

  const openSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-command-palette"));
    }
  };

  return (
    <div className="border-b border-border bg-white/95 dark:bg-[#070A10]/95 backdrop-blur-md text-xs text-muted-foreground transition-colors print:hidden">
      <div className="container mx-auto px-4 py-1.5 flex items-center justify-between">
        {/* Left: Date & Edition */}
        <div className="flex items-center gap-3">
          <span className="font-medium text-foreground/80">{currentDate || "Daily Edition"}</span>
          <span className="hidden sm:inline text-border">|</span>
          <span className="hidden sm:inline font-mono">EDITION: GLOBAL & INDIC</span>
        </div>

        {/* Right: Quick Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={openSearch}
            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-muted text-foreground/80 hover:text-foreground transition-colors"
            title="Search SEO Newsroom (Cmd/Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden lg:inline-flex text-[10px] bg-background border px-1 rounded font-mono">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/saved"
            className="flex items-center gap-1 px-2 py-1 rounded hover:bg-muted text-foreground/80 hover:text-foreground transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5 text-accent" />
            <span className="hidden md:inline">Saved Articles</span>
          </Link>

          {mounted && (
            <button
              onClick={toggleTheme}
              className="p-1 rounded hover:bg-muted text-foreground/80 hover:text-foreground transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          )}

          <Link
            href="#newsletter-signup"
            className="bg-accent hover:bg-accent-hover text-white px-2.5 py-0.5 rounded font-semibold text-[11px] transition-colors tracking-wide"
          >
            Subscribe
          </Link>
        </div>
      </div>
    </div>
  );
}
