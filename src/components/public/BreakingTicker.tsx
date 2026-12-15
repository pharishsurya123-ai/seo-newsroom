"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Zap, ChevronRight } from "lucide-react";

interface TickerItem {
  id: string;
  title: string;
  slug: string;
  type: string;
}

interface BreakingTickerProps {
  items: TickerItem[];
}

export function BreakingTicker({ items }: BreakingTickerProps) {
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  // Two identical halves so translateX(-50%) loops seamlessly; w-max prevents shrinking on mobile
  const repeatUnit = items && items.length === 1 ? [...items, ...items] : items || [];
  const displayItems = [...repeatUnit, ...repeatUnit];
  const totalChars = repeatUnit.reduce((sum, item) => sum + item.title.length, 0);
  const initialDuration = Math.max(24, Math.round(totalChars * 0.115));
  const [durationSeconds, setDurationSeconds] = useState<number>(initialDuration);

  useEffect(() => {
    const updateSpeed = () => {
      if (!trackRef.current) return;
      const halfWidth = trackRef.current.scrollWidth / 2;
      if (halfWidth <= 0) return;
      // Gentle readable editorial speed: ~58 px/sec on mobile, ~70 px/sec on desktop
      const pxPerSec = window.innerWidth < 640 ? 58 : 70;
      setDurationSeconds(Math.max(18, Math.round(halfWidth / pxPerSec)));
    };
    updateSpeed();
    window.addEventListener("resize", updateSpeed);
    return () => window.removeEventListener("resize", updateSpeed);
  }, [items.length, totalChars]);

  if (!items || items.length === 0) return null;

  return (
    <div className="bg-ink-900 text-white border-y border-ink-800 text-xs overflow-hidden print:hidden">
      <div className="container mx-auto px-4 flex items-center">
        {/* Static Breaking Badge */}
        <div className="flex items-center gap-1.5 bg-accent text-white px-2.5 py-1.5 font-bold uppercase tracking-wider text-[11px] shrink-0 z-10 shadow-sm mr-2">
          <Zap className="w-3.5 h-3.5 fill-current animate-pulse text-amber-300" />
          <span>Breaking</span>
        </div>

        {/* Scrolling Marquee Container */}
        <div
          className="relative flex-1 overflow-hidden py-1.5 pl-4"
          style={{
            maskImage: "linear-gradient(to right, transparent 0%, black 20px, black calc(100% - 20px), transparent 100%)",
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 20px, black calc(100% - 20px), transparent 100%)",
          }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            ref={trackRef}
            className={`w-max pr-6 sm:pr-8 flex items-center gap-6 sm:gap-8 whitespace-nowrap will-change-transform ${
              isPaused ? "[animation-play-state:paused]" : ""
            } animate-marquee`}
            style={{ animationDuration: `${durationSeconds}s` }}
          >
            {displayItems.map((item, idx) => {
              const url = item.type === "BLOG" ? `/blog/${item.slug}` : `/news/${item.slug}`;
              return (
                <Link
                  key={`${item.id}-${idx}`}
                  href={url}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors group cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-accent group-hover:bg-amber-300 transition-colors" />
                  <span className="font-medium text-slate-100 group-hover:text-amber-200">
                    {item.title}
                  </span>
                  <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
