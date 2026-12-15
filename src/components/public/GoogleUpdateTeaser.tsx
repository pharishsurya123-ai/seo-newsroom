"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Activity, Calendar, CheckCircle2, Radio } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface UpdateItem {
  id: string;
  name: string;
  slug: string;
  releaseDate: Date | string;
  type: string;
  status: string;
  target: string;
}

interface GoogleUpdateTeaserProps {
  updates: UpdateItem[];
}

export function GoogleUpdateTeaser({ updates }: GoogleUpdateTeaserProps) {
  if (!updates || updates.length === 0) return null;

  return (
    <section className="py-10 sm:py-12 font-sans bg-white dark:bg-[#070A10] border-b border-border">
      <div className="container mx-auto px-4">
        <div className="relative rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 lg:p-10 shadow-sm overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Top Telemetry Header */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold tracking-wide uppercase shadow-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                  </span>
                  <Activity className="w-3.5 h-3.5" />
                  <span>Live Algorithm Radar</span>
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 font-semibold">
                  <Radio className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  Synced: status.search.google.com
                </span>
              </div>

              <h2 className="font-serif font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-slate-900 dark:text-white">
                Google Algorithm Update Tracker &amp; SERP Volatility Log
              </h2>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-2xl leading-relaxed">
                Live Google core update history timeline tracking confirmed algorithm rollouts, AI Overview shifts, and ranking recovery checklists.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/updates"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-red-600 dark:bg-white dark:text-slate-900 dark:hover:bg-red-600 dark:hover:text-white text-white text-sm font-display font-bold transition-all shadow-sm group"
              >
                <span>Explore Full Timeline</span>
                <ArrowRight className="w-4 h-4 text-red-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </div>

          {/* 3 Clean Readout Cards on Clean Light Container with Glowing Hover Borders */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {updates.slice(0, 3).map((up) => {
              const isRollingOut = up.status === "ROLLING_OUT";
              const isAnnounced = up.status === "ANNOUNCED";

              const cardFrameStyle = isRollingOut
                ? "border-red-500/80 hover:border-red-400 hover:ring-2 hover:ring-red-500/40 hover:shadow-[0_14px_34px_-6px_rgba(239,68,68,0.55)] hover:-translate-y-1"
                : isAnnounced
                  ? "border-amber-400/80 hover:border-amber-300 hover:ring-2 hover:ring-amber-400/40 hover:shadow-[0_14px_34px_-6px_rgba(245,158,11,0.55)] hover:-translate-y-1"
                  : "border-emerald-500/80 hover:border-emerald-400 hover:ring-2 hover:ring-emerald-400/40 hover:shadow-[0_14px_34px_-6px_rgba(16,185,129,0.55)] hover:-translate-y-1";

              const hoverSheenStyle = isRollingOut
                ? "from-red-500/15 via-transparent to-transparent"
                : isAnnounced
                  ? "from-amber-400/15 via-transparent to-transparent"
                  : "from-emerald-400/15 via-transparent to-transparent";

              const statusPillStyle = isRollingOut
                ? "bg-red-950/90 text-red-200 border border-red-500/60"
                : isAnnounced
                  ? "bg-amber-950/80 text-amber-300 border border-amber-500/50"
                  : "bg-emerald-950/80 text-emerald-300 border border-emerald-500/50";

              return (
                <div
                  key={up.id}
                  className={`group relative rounded-2xl p-6 bg-gradient-to-b from-[#0B1221] to-[#070B16] text-white border transition-all duration-300 flex flex-col justify-between overflow-hidden ${cardFrameStyle}`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${hoverSheenStyle}`}
                  />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#8B0D22] text-white border border-red-600/50 shadow-sm">
                        {up.type.replace("_", " ")}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${statusPillStyle}`}
                      >
                        {isRollingOut ? (
                          <>
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                            </span>
                            Live Rollout
                          </>
                        ) : isAnnounced ? (
                          <>
                            <Calendar className="w-3.5 h-3.5 text-amber-400" />
                            Scheduled
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            Completed
                          </>
                        )}
                      </span>
                    </div>

                    <Link href={`/updates#${up.slug}`} className="block group/title">
                      <h3 className="font-serif font-bold text-xl text-white group-hover/title:text-red-400 transition-colors mb-3 leading-snug">
                        {up.name}
                      </h3>
                    </Link>

                    <p className="text-sm text-slate-300 line-clamp-3 mb-5 leading-relaxed">
                      <span className="text-[11px] text-red-400 uppercase block mb-1 font-bold tracking-wider">
                        Official Status Summary:
                      </span>
                      {up.target}
                    </p>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-red-400" />
                      {formatDate(up.releaseDate)}
                    </span>
                    <Link
                      href={`/updates#${up.slug}`}
                      className="font-bold text-red-400 hover:text-white transition-colors inline-flex items-center gap-1 group/btn"
                    >
                      <span>Telemetry</span>
                      <ArrowRight className="w-3.5 h-3.5 text-red-500 group-hover/btn:text-white group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Status */}
          <div className="relative z-10 mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-600 dark:text-slate-300 gap-2 font-medium">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              <span className="text-red-600 dark:text-red-400 font-bold">Radar Console: Online</span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span>Core Deployment Monitors Active</span>
            </div>
            <div className="text-red-600 dark:text-red-400 font-semibold">
              System: Forensic Frequency Tracking
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
