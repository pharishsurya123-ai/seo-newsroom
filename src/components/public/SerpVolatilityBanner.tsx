"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Activity, Flame, ArrowUpRight, TrendingUp, ShieldAlert, Sparkles } from "lucide-react";

export function SerpVolatilityBanner() {
  const [volatilityScore, setVolatilityScore] = useState(8.8);
  const [isLive, setIsLive] = useState(true);

  return (
    <div className="border-b border-border/80 bg-ink-950 text-white overflow-hidden py-3">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
          {/* Left: Volatility Gauge & Status */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 font-bold tracking-wider uppercase text-[11px]">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span>SERP Volatility: {volatilityScore} / 10</span>
              <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.2 rounded font-black">
                EXTREME
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-slate-300">
              <span className="text-slate-500">|</span>
              <span className="font-semibold text-slate-200">Current Rollout:</span>
              <span className="text-amber-400 font-mono font-bold">March 2026 Core Update</span>
              <span className="text-slate-400">(Day 14 in Active Global Deployment)</span>
            </div>
          </div>

          {/* Right: Telemetry Signals & Link */}
          <div className="flex items-center gap-4 text-[11px] text-slate-300">
            <div className="hidden md:flex items-center gap-3 font-mono">
              <span className="flex items-center gap-1 text-emerald-400">
                <TrendingUp className="w-3 h-3" />
                AI Overviews: 42.4% SERP Share
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1 text-sky-400">
                <Sparkles className="w-3 h-3" />
                GEO Indexing Velocity: 99.8%
              </span>
            </div>

            <Link
              href="/updates"
              className="inline-flex items-center gap-1 font-bold text-accent hover:text-white transition-colors"
            >
              <span>View Volatility Matrix</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
