"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Calendar,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
  Zap,
  Info,
  Filter,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface UpdateItem {
  id: string;
  name: string;
  slug: string;
  releaseDate: Date | string;
  type: string;
  status: string;
  target: string;
  impactSummary: string;
  fullAnalysis?: string | null;
  officialUrl?: string | null;
}

export function UpdateTrackerClient({ updates }: { updates: UpdateItem[] }) {
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedYear, setSelectedYear] = useState<string>("ALL");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const types = ["ALL", "CORE", "HELPFUL_CONTENT", "SPAM", "REVIEWS", "AI_SEARCH"];
  const years = ["ALL", "2026", "2025", "2024"];

  const filteredUpdates = useMemo(() => {
    return updates.filter((u) => {
      const matchesType = selectedType === "ALL" || u.type === selectedType;
      const releaseYear = new Date(u.releaseDate).getFullYear().toString();
      const matchesYear = selectedYear === "ALL" || releaseYear === selectedYear;
      return matchesType && matchesYear;
    });
  }, [updates, selectedType, selectedYear]);

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Type Filter */}
        <div className="flex items-center gap-1.5 flex-wrap w-full md:w-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Type:
          </span>
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                selectedType === t
                  ? "bg-accent text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "ALL" ? "All Updates" : t.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Year Filter */}
        <div className="flex items-center gap-1.5 self-start md:self-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1">
            Year:
          </span>
          {years.map((y) => (
            <button
              key={y}
              onClick={() => setSelectedYear(y)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                selectedYear === y
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      {/* Result Count */}
      <div className="text-xs text-muted-foreground font-medium px-1">
        Showing {filteredUpdates.length} algorithm events
      </div>

      {/* Vertical Animated Timeline */}
      <div className="relative border-l-2 border-border ml-4 sm:ml-8 pl-6 sm:pl-10 space-y-8 py-2">
        {filteredUpdates.map((item, idx) => {
          const isExpanded = Boolean(expandedIds[item.id]);
          const isRollingOut = item.status === "ROLLING_OUT";
          const isAnnounced = item.status === "ANNOUNCED";

          const dotClass = isRollingOut
            ? "bg-red-500 ring-4 ring-red-500/25"
            : isAnnounced
              ? "bg-amber-400 ring-4 ring-amber-400/25"
              : "bg-emerald-500 ring-4 ring-emerald-500/20";

          const cardGlowClass = isRollingOut
            ? "border-red-500/75 hover:border-red-400 hover:ring-2 hover:ring-red-500/35 hover:shadow-[0_12px_30px_-6px_rgba(239,68,68,0.4)] hover:-translate-y-0.5"
            : isAnnounced
              ? "border-amber-400/75 hover:border-amber-300 hover:ring-2 hover:ring-amber-400/35 hover:shadow-[0_12px_30px_-6px_rgba(245,158,11,0.4)] hover:-translate-y-0.5"
              : "border-emerald-500/70 hover:border-emerald-400 hover:ring-2 hover:ring-emerald-400/35 hover:shadow-[0_12px_30px_-6px_rgba(16,185,129,0.4)] hover:-translate-y-0.5";

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="relative group"
            >
              {/* Timeline Indicator Dot */}
              <div
                className={`absolute -left-[31px] sm:-left-[47px] top-1.5 w-4 h-4 rounded-full border-2 border-background transition-transform group-hover:scale-125 ${dotClass}`}
              />

              {/* Main Card */}
              <div
                className={`p-6 rounded-2xl bg-card border transition-all duration-300 ${cardGlowClass}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-muted text-foreground">
                      {item.type.replace("_", " ")}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        isRollingOut
                          ? "bg-red-500/10 text-red-600 dark:text-red-400 font-bold animate-pulse"
                          : isAnnounced
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold"
                      }`}
                    >
                      {isRollingOut ? (
                        <>
                          <Zap className="w-3 h-3 fill-current text-red-500" />
                          Rolling Out Now
                        </>
                      ) : isAnnounced ? (
                        <>
                          <Calendar className="w-3 h-3 text-amber-500" />
                          Scheduled Rollout
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3 h-3 text-emerald-500" />
                          Rollout Completed
                        </>
                      )}
                    </span>
                  </div>

                  <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(item.releaseDate)}
                  </span>
                </div>

                <h3 className="font-serif font-black text-xl sm:text-2xl text-foreground mb-2">
                  {item.name}
                </h3>

                <p className="text-sm text-foreground/90 leading-relaxed mb-4">
                  <strong>Target Signal:</strong> {item.target}
                </p>

                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  {item.impactSummary}
                </p>

                {/* Expand / Collapse Button */}
                <div className="pt-3 border-t border-border flex items-center justify-between flex-wrap gap-2">
                  <button
                    onClick={() => toggleExpand(item.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"
                  >
                    <span>{isExpanded ? "Hide Forensic Details" : "Expand Forensic Analysis"}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {item.officialUrl && (
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span>Google Documentation</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {/* Expandable Details Container */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden mt-4 pt-4 border-t border-border/80 text-sm space-y-3 bg-muted/20 p-4 rounded-xl"
                    >
                      <div>
                        <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider mb-1">
                          Forensic Ranking Analysis
                        </h4>
                        <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                          {item.fullAnalysis ||
                            "Detailed observational telemetry indicates broad volatility across informational keywords. Review in-depth articles on SEO Newsroom for tactical recovery steps."}
                        </p>
                      </div>

                      <div className="pt-2 flex items-center gap-2">
                        <Link
                          href="/category/google-updates"
                          className="text-xs font-semibold text-accent hover:underline"
                        >
                          Read related coverage in Google Updates desk →
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
