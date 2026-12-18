"use client";

import React, { useEffect, useRef, useState } from "react";

interface StatsCounterProps {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  label: string;
  icon?: React.ReactNode;
  inverted?: boolean;
}

/**
 * Renders verified live database counts cleanly in SSR HTML so crawlers
 * see the real numbers while animating smoothly from 0 -> end on scroll view.
 */
export function StatsCounter({
  end,
  prefix = "",
  suffix = "",
  duration = 1400,
  label,
  icon,
  inverted = false,
}: StatsCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [displayValue, setDisplayValue] = useState<number>(end);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    setDisplayValue(end);
  }, [end]);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimatedRef.current || end <= 0) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let rafId = 0;
    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const startTime = performance.now();
      setDisplayValue(0);

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // smooth cubic ease-out
        setDisplayValue(Math.round(eased * end));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplayValue(end);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [end, duration]);

  return (
    <div ref={ref} className="text-center p-3 sm:p-4 flex flex-col items-center">
      {icon && <div className="mb-3">{icon}</div>}
      <div
        className={`font-serif font-black text-3xl sm:text-4xl lg:text-[42px] tracking-tight leading-none tabular-nums ${
          inverted ? "text-white drop-shadow-sm" : "text-foreground"
        }`}
      >
        <span aria-hidden="true">
          {prefix}
          {displayValue.toLocaleString("en-IN")}
          {suffix}
        </span>
        <span className="sr-only">
          {prefix}
          {end.toLocaleString("en-IN")}
          {suffix}
        </span>
      </div>
      <div
        className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider mt-2.5 max-w-[200px] leading-snug ${
          inverted ? "text-white/95" : "text-muted-foreground"
        }`}
      >
        {label}
      </div>
    </div>
  );
}

interface TelemetryStatsBannerProps {
  totalPublishedCount: number;
  totalTamilCount: number;
  totalUpdateCount: number;
  toolsCount: number;
}

interface WebNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function TelemetryStatsBanner({
  totalPublishedCount,
  totalTamilCount,
  totalUpdateCount,
  toolsCount,
}: TelemetryStatsBannerProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let animId = 0;
    const mouse = { x: -9999, y: -9999, active: false };
    let nodes: WebNode[] = [];

    const initSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 180);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(52, Math.max(26, Math.floor((width * height) / 9500)));
      nodes = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.48,
        vy: (Math.random() - 0.5) * 0.48,
        r: Math.random() * 1.4 + 1.2,
      }));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = 145;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x <= 0 || a.x >= width) a.vx *= -1;
          if (a.y <= 0 || a.y >= height) a.vy *= -1;
        }

        // Subtle interactive attraction/web lines to cursor
        if (mouse.active) {
          const mdx = a.x - mouse.x;
          const mdy = a.y - mouse.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < 170) {
            const alpha = (1 - mdist / 170) * 0.42;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }

        // Spider-web polygon connections between neighboring nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.3;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    initSize();
    drawFrame();

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onMouseLeave = () => {
      mouse.active = false;
    };
    const onResize = () => {
      initSize();
      if (reducedMotion) drawFrame();
    };

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("resize", onResize);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-y border-[#A50D25] bg-gradient-to-r from-[#DC2626] via-[#C8102E] to-[#A50D25] text-white py-9 sm:py-12"
    >
      {/* Animated Spider-Web Constellation Particle Network Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      <div className="container relative z-10 mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {/* 1. Published SEO Guides & News */}
          <StatsCounter
            inverted
            end={totalPublishedCount}
            suffix="+"
            label="Published SEO Guides & News"
            icon={
              <svg
                viewBox="0 0 64 64"
                className="w-12 h-12 sm:w-14 sm:h-14 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="20" y="6" width="24" height="14" rx="2.5" />
                <text
                  x="32"
                  y="16"
                  textAnchor="middle"
                  fill="currentColor"
                  stroke="none"
                  fontSize="9"
                  fontWeight="800"
                  fontFamily="sans-serif"
                >
                  SEO
                </text>
                <path d="M12 24h40a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V27a3 3 0 0 1 3-3Z" />
                <path d="M26 50l-2 7h16l-2-7" />
                <path d="M20 57h24" />
                <path d="M19 42v-6M27 42V32M35 42v-8M43 42V30" />
              </svg>
            }
          />

          {/* 2. Tamil SEO Guides */}
          <StatsCounter
            inverted
            end={totalTamilCount}
            suffix="+"
            label="Tamil SEO Guides (தமிழ்)"
            icon={
              <svg
                viewBox="0 0 64 64"
                className="w-12 h-12 sm:w-14 sm:h-14 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="17" cy="45" r="8" />
                <circle cx="17" cy="45" r="3" />
                <path d="M12 52c8-2 21-10 30-22" />
                <path d="M36 29l6 1 1 6" />
                <path d="M48 10l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L48 10Z" />
                <path d="M15 17v4M13 19h4M24 12v3M22.5 13.5h3" />
                <circle cx="31" cy="24" r="3.5" />
                <path d="M27 36l4-7 5 5" />
              </svg>
            }
          />

          {/* 3. Algorithm Updates Tracked */}
          <StatsCounter
            inverted
            end={totalUpdateCount}
            suffix="+"
            label="Algorithm Updates Tracked"
            icon={
              <svg
                viewBox="0 0 64 64"
                className="w-12 h-12 sm:w-14 sm:h-14 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="8" y="10" width="48" height="42" rx="3" />
                <path d="M8 19h48" />
                <circle cx="14" cy="14.5" r="1" fill="currentColor" />
                <circle cx="19" cy="14.5" r="1" fill="currentColor" />
                <circle cx="24" cy="14.5" r="1" fill="currentColor" />
                <rect x="14" y="37" width="10" height="10" />
                <rect x="27" y="29" width="10" height="18" />
                <rect x="40" y="34" width="10" height="13" />
                <path d="M32 22l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3 1-2Z" />
                <path d="M19 30l.8 1.5 1.7.2-1.2 1.2.3 1.6-1.6-.8-1.6.8.3-1.6-1.2-1.2 1.7-.2.8-1.5Z" />
                <path d="M45 27l.8 1.5 1.7.2-1.2 1.2.3 1.6-1.6-.8-1.6.8.3-1.6-1.2-1.2 1.7-.2.8-1.5Z" />
              </svg>
            }
          />

          {/* 4. Free SEO Audit & Keyword Tools */}
          <StatsCounter
            inverted
            end={toolsCount}
            suffix=""
            label="Free SEO Audit & Keyword Tools"
            icon={
              <svg
                viewBox="0 0 64 64"
                className="w-12 h-12 sm:w-14 sm:h-14 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="30" cy="30" r="12" />
                <circle cx="30" cy="27" r="3.5" />
                <path d="M24 37c1.5-3 10.5-3 12 0" />
                <path d="M39 39l13 13" strokeWidth="3" />
                <circle cx="12" cy="18" r="4.5" />
                <circle cx="12" cy="44" r="4.5" />
                <circle cx="48" cy="15" r="4.5" />
                <path d="M16 20l4 3M16 42l4-4M44 18l-5 4" />
              </svg>
            }
          />
        </div>
      </div>
    </section>
  );
}
