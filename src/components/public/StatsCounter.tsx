"use client";

import React, { useEffect, useState, useRef } from "react";
import { useInView } from "framer-motion";

interface StatsCounterProps {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  label: string;
}

export function StatsCounter({
  end,
  prefix = "",
  suffix = "",
  duration = 2000,
  label,
}: StatsCounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number | null = null;
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      // Ease out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      setCount(Math.floor(eased * end));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isInView, end, duration]);

  return (
    <div ref={ref} className="text-center p-4">
      <div className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
        {prefix}
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground mt-1">
        {label}
      </div>
    </div>
  );
}
