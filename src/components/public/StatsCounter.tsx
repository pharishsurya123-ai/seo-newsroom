"use client";

import React from "react";

interface StatsCounterProps {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  label: string;
}

/**
 * Renders verified live database counts cleanly in SSR HTML so crawlers
 * and search engines index real site figures rather than "0+".
 */
export function StatsCounter({
  end,
  prefix = "",
  suffix = "",
  label,
}: StatsCounterProps) {
  return (
    <div className="text-center p-4">
      <div className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
        {prefix}
        {end.toLocaleString("en-IN")}
        {suffix}
      </div>
      <div className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground mt-1">
        {label}
      </div>
    </div>
  );
}
