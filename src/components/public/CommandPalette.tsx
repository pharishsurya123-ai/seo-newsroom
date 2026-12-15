"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Newspaper, Wrench, ArrowRight, CornerDownLeft } from "lucide-react";

interface SearchHit {
  title: string;
  slug: string;
  type: "news" | "blog" | "tool";
  category?: string;
}

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Listen for Cmd+K or Ctrl+K and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Listen for custom open event
  useEffect(() => {
    const handleCustomOpen = () => setIsOpen(true);
    window.addEventListener("open-command-palette", handleCustomOpen);
    return () => window.removeEventListener("open-command-palette", handleCustomOpen);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
    } else {
      setQuery("");
      setResults([]);
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Live search query debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}&limit=6`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
        }
      } catch (err) {
        console.error("Command palette search error:", err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item: SearchHit) => {
    setIsOpen(false);
    if (item.type === "tool") {
      router.push(`/tools/${item.slug}`);
    } else {
      router.push(`/${item.type}/${item.slug}`);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[99999] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm cursor-pointer"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="w-full max-w-2xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col cursor-default"
          >
            {/* Search Input Bar */}
            <form onSubmit={handleSearchSubmit} className="flex items-center px-4 py-3.5 border-b border-border gap-3">
              <Search className="w-5 h-5 text-muted-foreground shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search SEO news, algorithms, guides, or tools..."
                className="w-full bg-transparent text-foreground placeholder:text-muted-foreground text-sm sm:text-base focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-muted-foreground hover:text-foreground p-1"
                  title="Clear text"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {/* Close Button: tap to close on mobile, ESC on desktop */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-1 px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground bg-muted border border-border rounded transition-colors shrink-0"
                title="Close"
              >
                <X className="w-3.5 h-3.5 sm:hidden" />
                <span className="sm:hidden">Close</span>
                <span className="hidden sm:inline">ESC</span>
              </button>
            </form>

            {/* Results container */}
            <div className="max-h-96 overflow-y-auto p-2">
              {loading && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Searching index...
                </div>
              )}

              {!loading && query && results.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">No direct matches for &quot;{query}&quot;</p>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      router.push(`/search?q=${encodeURIComponent(query)}`);
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                  >
                    Run deep search query <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {!loading && results.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Matching Results
                  </div>
                  {results.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelect(item)}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-muted transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        {item.type === "tool" ? (
                          <span className="p-1.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <Wrench className="w-4 h-4" />
                          </span>
                        ) : (
                          <span className="p-1.5 rounded-md bg-accent/10 text-accent">
                            <Newspaper className="w-4 h-4" />
                          </span>
                        )}
                        <div className="truncate">
                          <div className="text-sm font-medium text-foreground group-hover:text-accent transition-colors truncate">
                            {item.title}
                          </div>
                          {item.category && (
                            <div className="text-xs text-muted-foreground capitalize">
                              {item.category} • {item.type}
                            </div>
                          )}
                        </div>
                      </div>
                      <CornerDownLeft className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Suggestions when empty */}
              {!query && (
                <div className="p-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Quick Navigation
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/updates");
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted text-left"
                    >
                      <span className="w-2 h-2 rounded-full bg-accent" />
                      Google Updates Tracker
                    </button>
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/tools/seo-checker");
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted text-left"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Live Website SEO Checker
                    </button>
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/tamil");
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted text-left font-tamil"
                    >
                      <span className="w-2 h-2 rounded-full bg-red-600" />
                      Tamil SEO Hub
                    </button>
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/saved");
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted text-left"
                    >
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Saved Articles
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer hints */}
            <div className="px-4 py-2.5 bg-muted/50 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
              <span>Use <kbd className="font-mono bg-card px-1 border rounded">Cmd+K</kbd> anywhere</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-accent hover:underline sm:hidden font-semibold"
              >
                Tap here to close
              </button>
              <span className="hidden sm:inline">Search across 25+ articles & tools</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
