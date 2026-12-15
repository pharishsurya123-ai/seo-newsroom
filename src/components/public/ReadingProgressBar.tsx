"use client";

import React, { useEffect, useState } from "react";

export function ReadingProgressBar() {
  const [completion, setCompletion] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentProgress = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setCompletion(Math.min(100, Math.max(0, (currentProgress / scrollHeight) * 100)));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (completion <= 0) return null;

  return (
    <div className="fixed top-0 left-0 right-0 h-1 z-[9999] pointer-events-none bg-black/10">
      <div
        className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 shadow-[0_0_8px_rgba(220,38,38,0.7)] transition-all duration-100 ease-out"
        style={{ width: `${completion}%` }}
      />
    </div>
  );
}
