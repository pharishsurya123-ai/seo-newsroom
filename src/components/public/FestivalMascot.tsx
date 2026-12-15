"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { getActiveFestival, getFestivalById, type FestivalConfig, type FestivalThemeId } from "@/lib/festivals";

const PARTICLE_SLOTS = [
  { left: "6%", delay: "0s", dur: "9s", size: 7 },
  { left: "16%", delay: "2.2s", dur: "11s", size: 6 },
  { left: "27%", delay: "1.1s", dur: "10s", size: 8 },
  { left: "39%", delay: "3.5s", dur: "9.5s", size: 6 },
  { left: "51%", delay: "0.8s", dur: "12s", size: 7 },
  { left: "63%", delay: "4.1s", dur: "10.5s", size: 6 },
  { left: "74%", delay: "1.7s", dur: "9.2s", size: 8 },
  { left: "86%", delay: "2.9s", dur: "11.5s", size: 7 },
  { left: "94%", delay: "0.4s", dur: "10s", size: 6 },
];

function MascotGraphic({ id }: { id: FestivalThemeId }) {
  if (id === "christmas") {
    // Ornate Santa Sleigh pulled by Prancing Reindeer (transparent crisp vector facing right ->)
    return (
      <svg viewBox="0 0 245 102" className="w-48 h-[82px] sm:w-60 sm:h-[98px] drop-shadow-md block" aria-hidden="true">
        <defs>
          <linearGradient id="sleighWood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9A3412" />
            <stop offset="100%" stopColor="#5C1D0C" />
          </linearGradient>
          <linearGradient id="reindeerCoat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        {/* === SLEIGH GROUP (Left, x: 6..118) === */}
        <g>
          {/* Golden Sleigh Runners grounded along y=98 */}
          <path
            d="M12 96 H104 C113 96, 117 90, 112 85"
            fill="none"
            stroke="url(#goldTrim)"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path d="M30 84 L26 96 M56 84 L54 96 M86 84 L86 96" stroke="url(#goldTrim)" strokeWidth="2.8" />
          <circle cx="111" cy="84" r="2.2" fill="#FDE047" />

          {/* Stacked Gifts & Candy Cane at Back of Sleigh */}
          {/* Candy cane */}
          <path
            d="M20 46 L14 27 C12 22, 18 19, 21 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M20 46 L14 27 C12 22, 18 19, 21 24"
            fill="none"
            stroke="#E11D48"
            strokeWidth="4.2"
            strokeDasharray="3.5 3.5"
            strokeLinecap="round"
          />
          {/* Gift boxes */}
          <rect x="20" y="34" width="17" height="17" rx="2" fill="#9333EA" />
          <rect x="27" y="34" width="3" height="17" fill="#FBBF24" />
          <rect x="33" y="28" width="16" height="20" rx="2" fill="#16A34A" />
          <rect x="39" y="28" width="3.2" height="20" fill="#FFFFFF" />
          <rect x="24" y="23" width="14" height="13" rx="2" fill="#F59E0B" />
          <path d="M31 23 C26 17, 24 21, 31 23 C38 21, 36 17, 31 23 Z" fill="#E11D48" />
          {/* Gift sack base */}
          <ellipse cx="36" cy="52" rx="18" ry="11" fill="#991B1B" />

          {/* Classic Red Santa seated in sleigh */}
          <g>
            {/* Coat */}
            <path d="M51 39 C49 52, 51 64, 55 68 H79 C81 61, 79 47, 73 39 Z" fill="#DC2626" />
            <rect x="52" y="54" width="27" height="4.5" fill="#1E293B" />
            <rect x="65" y="53" width="7" height="6.5" rx="1.2" fill="none" stroke="#FBBF24" strokeWidth="2" />
            {/* Reins Arm */}
            <path d="M68 45 L87 49" stroke="#B91C1C" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="88" cy="49" r="3.6" fill="#7C2D12" />
            {/* Head, Beard & Hat */}
            <circle cx="64" cy="29" r="9.5" fill="#FDBA74" />
            <circle cx="70" cy="31" r="2.2" fill="#FB7185" opacity="0.65" />
            <circle cx="72" cy="29" r="2.3" fill="#F97316" />
            <circle cx="68" cy="26.5" r="1.4" fill="#1E293B" />
            <path d="M54 30 C54 42, 64 46, 72 41 C75 38, 74 33, 70 31 Z" fill="#FFFBEB" />
            <path d="M53 23 C55 11, 71 10, 72 22 Z" fill="#DC2626" />
            <path d="M53 18 C48 20, 45 25, 48 28 C51 25, 53 23, 56 22 Z" fill="#B91C1C" />
            <rect x="52" y="21" width="21" height="4.2" rx="2.1" fill="#FFFFFF" />
            <circle cx="47" cy="28" r="3.4" fill="#FFFFFF" />
          </g>

          {/* Ornate Sleigh Hull */}
          <path
            d="M12 46 C18 46, 22 51, 30 53 H86 C94 53, 98 46, 105 49 C112 52, 112 61, 104 63 C102 74, 96 85, 86 85 H26 C18 85, 13 74, 12 46 Z"
            fill="url(#sleighWood)"
            stroke="#F59E0B"
            strokeWidth="1.4"
          />
          {/* Sleigh gold scroll detail */}
          <path
            d="M28 73 C42 66, 54 78, 68 72 C78 67, 86 73, 92 67"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="1.6"
            opacity="0.75"
          />
        </g>

        {/* === RED REINS CONNECTING SANTA TO REINDEER === */}
        <path
          d="M88 49 C112 56, 136 56, 174 44"
          fill="none"
          stroke="#DC2626"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M88 51 C116 61, 140 60, 162 56"
          fill="none"
          stroke="#B91C1C"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* === PRANCING REINDEER GROUP (Right, x: 132..240) === */}
        <g className="animate-festival-bob">
          {/* Back kicking hind legs */}
          <g className="animate-festival-leg-b" style={{ transformOrigin: "154px 62px" }}>
            <path d="M150 62 L139 79 L134 89" fill="none" stroke="#92400E" strokeWidth="6.5" strokeLinecap="round" />
            <ellipse cx="133" cy="91" rx="4.2" ry="2.8" fill="#451A03" />
          </g>
          <path d="M158 63 L149 82 L145 92" fill="none" stroke="#B45309" strokeWidth="6.5" strokeLinecap="round" />
          <ellipse cx="144" cy="94" rx="4.2" ry="2.8" fill="#451A03" />

          {/* Reindeer Tail */}
          <path d="M148 50 C140 46, 138 40, 144 38 C148 39, 151 44, 152 49 Z" fill="#D97706" />

          {/* Reindeer Torso & Neck */}
          <path
            d="M148 53 C149 46, 165 44, 178 46 C181 36, 185 27, 193 24 L203 28 C199 38, 195 51, 188 60 C178 68, 155 68, 148 53 Z"
            fill="url(#reindeerCoat)"
          />
          {/* Cream Belly Highlight */}
          <path d="M162 63 C172 64, 183 60, 189 52 C185 57, 175 61, 162 63 Z" fill="#FDE68A" opacity="0.6" />

          {/* Front tucked leaping legs */}
          <g className="animate-festival-leg-a" style={{ transformOrigin: "184px 56px" }}>
            <path d="M185 55 L201 64 L199 77" fill="none" stroke="#D97706" strokeWidth="6.2" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="199" cy="79" rx="3.8" ry="3" fill="#451A03" />
          </g>
          <path d="M180 57 L194 69 L190 81" fill="none" stroke="#B45309" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="190" cy="83" rx="3.8" ry="3" fill="#451A03" />

          {/* Red Saddle Strap + Gold Ring + Neck Collar Bell */}
          <path d="M160 47 Q164 58 161 65" fill="none" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="162" cy="56" r="2.8" fill="none" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M180 34 Q190 38 197 36" fill="none" stroke="#DC2626" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="194" cy="40" r="3" fill="#FBBF24" />

          {/* Reindeer Head, Snout, Eye & Branching Antlers */}
          <ellipse cx="198" cy="24" rx="10" ry="7.5" fill="#D97706" />
          <ellipse cx="207" cy="25.5" rx="6.5" ry="4.8" fill="#F59E0B" />
          {/* Cute Ear */}
          <ellipse cx="189" cy="20" rx="5" ry="2.6" transform="rotate(-25 189 20)" fill="#B45309" />
          {/* Eye */}
          <circle cx="200" cy="22" r="2" fill="#FFFFFF" />
          <circle cx="200.6" cy="22" r="1.2" fill="#0F172A" />
          {/* Nose */}
          <circle cx="213.5" cy="24.5" r="2.7" fill="#7C2D12" />
          {/* Branching Antlers */}
          <g stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" fill="none">
            <path d="M192 17 C189 9, 182 5, 178 3" />
            <path d="M188 12 L193 6 M183 8 L186 2" />
            <path d="M196 17 C197 9, 203 5, 208 4" />
            <path d="M198 11 L195 5 M203 8 L203 2" />
          </g>
        </g>
      </svg>
    );
  }

  if (id === "pongal" || id === "tamil-new-year") {
    // Festive overflowing Pongal pot + golden sugarcane & sun rays on rolling wooden cart
    return (
      <svg viewBox="0 0 110 105" className="w-24 h-[84px] sm:w-28 sm:h-[98px] drop-shadow-md block" aria-hidden="true">
        {/* Sugarcane stalks */}
        <line x1="30" y1="76" x2="22" y2="18" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
        <line x1="80" y1="76" x2="88" y2="18" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
        {/* Warm Festive Sun behind pot */}
        <circle cx="55" cy="35" r="14" fill="#FBBF24" opacity="0.85" />
        {/* Clay Pongal Pot */}
        <ellipse cx="55" cy="60" rx="21" ry="18" fill="#B45309" />
        <rect x="41" y="38" width="28" height="7" rx="3" fill="#D97706" />
        {/* White overflowing Pongal foam */}
        <path d="M40 39 Q46 31 55 34 Q64 30 70 39 Q65 46 58 42 Q50 48 40 39 Z" fill="#FFFBEB" />
        {/* Kolam / Decorative bands on pot */}
        <path d="M36 60 Q55 68 74 60" stroke="#FDE047" strokeWidth="2.5" fill="none" />
        {/* Wheels for rolling animation */}
        <g className="animate-festival-leg-a" style={{ transformOrigin: "38px 84px" }}>
          <circle cx="38" cy="84" r="8" fill="#1E293B" />
          <circle cx="38" cy="84" r="3" fill="#F59E0B" />
        </g>
        <g className="animate-festival-leg-b" style={{ transformOrigin: "72px 84px" }}>
          <circle cx="72" cy="84" r="8" fill="#1E293B" />
          <circle cx="72" cy="84" r="3" fill="#F59E0B" />
        </g>
        <rect x="28" y="75" width="54" height="5" rx="2.5" fill="#78350F" />
      </svg>
    );
  }

  if (id === "diwali" || id === "ganesh" || id === "dussehra" || id === "eid") {
    // Glowing Golden Lamp / Diya Cart
    return (
      <svg viewBox="0 0 110 105" className="w-24 h-[84px] sm:w-28 sm:h-[98px] drop-shadow-md block" aria-hidden="true">
        {/* Flame glow */}
        <circle cx="55" cy="30" r="16" fill="#FDE047" opacity="0.35" />
        <path d="M55 16 C63 28, 63 39, 55 42 C47 39, 47 28, 55 16 Z" fill="#F97316" />
        <path d="M55 24 C59 31, 59 37, 55 39 C51 37, 51 31, 55 24 Z" fill="#FEF08A" />
        {/* Brass Diya bowl */}
        <path d="M26 48 Q55 44 84 48 C78 68, 66 74, 55 74 C44 74, 32 68, 26 48 Z" fill="#D97706" />
        <path d="M32 54 Q55 60 78 54" stroke="#FDE047" strokeWidth="2.5" fill="none" />
        {/* Rolling Wheels */}
        <g className="animate-festival-leg-a" style={{ transformOrigin: "38px 84px" }}>
          <circle cx="38" cy="84" r="8" fill="#1E293B" />
          <circle cx="38" cy="84" r="3" fill="#FBBF24" />
        </g>
        <g className="animate-festival-leg-b" style={{ transformOrigin: "72px 84px" }}>
          <circle cx="72" cy="84" r="8" fill="#1E293B" />
          <circle cx="72" cy="84" r="3" fill="#FBBF24" />
        </g>
        <rect x="28" y="75" width="54" height="5" rx="2.5" fill="#78350F" />
      </svg>
    );
  }

  // Universal Celebration / Holi / New Year / National / Valentines Kite & Gift Runner
  const primary =
    id === "republic-day" || id === "independence-day"
      ? "#EA580C"
      : id === "valentines"
      ? "#E11D48"
      : id === "holi"
      ? "#EC4899"
      : "#7C3AED";
  const accent =
    id === "republic-day" || id === "independence-day"
      ? "#16A34A"
      : "#F59E0B";

  return (
    <svg viewBox="0 0 110 105" className="w-24 h-[84px] sm:w-28 sm:h-[98px] drop-shadow-md block" aria-hidden="true">
      <g className="animate-festival-leg-b" style={{ transformOrigin: "40px 74px" }}>
        <rect x="36" y="74" width="8" height="16" rx="3" fill="#1E293B" />
        <circle cx="40" cy="91" r="4" fill={primary} />
      </g>
      <g className="animate-festival-leg-a" style={{ transformOrigin: "52px 74px" }}>
        <rect x="48" y="74" width="8" height="16" rx="3" fill="#0F172A" />
        <circle cx="52" cy="91" r="4" fill={accent} />
      </g>
      {/* Runner Coat */}
      <rect x="30" y="44" width="32" height="32" rx="10" fill={primary} />
      <circle cx="46" cy="30" r="11" fill="#FDBA74" />
      <circle cx="50" cy="28" r="1.6" fill="#0F172A" />
      {/* Party Hat or Emblem */}
      <polygon points="36,21 46,5 56,21" fill={accent} />
      <circle cx="46" cy="5" r="3" fill="#FEF08A" />
      {/* Carried Celebration Gift / Banner */}
      <rect x="62" y="38" width="24" height="22" rx="4" fill={accent} />
      <rect x="72" y="38" width="4" height="22" fill="#FFFFFF" />
      <rect x="62" y="47" width="24" height="4" fill="#FFFFFF" />
    </svg>
  );
}

export function FestivalMascot() {
  const searchParams = useSearchParams();
  const [dismissed, setDismissed] = useState(false);
  const [festival, setFestival] = useState<FestivalConfig | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("seonewsroom_festival_hidden") === "1") {
        setDismissed(true);
      }
    } catch {}

    const previewParam = searchParams.get("festival");
    const override = getFestivalById(previewParam);
    setFestival(override || getActiveFestival());
  }, [searchParams]);

  if (!festival || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("seonewsroom_festival_hidden", "1");
    } catch {}
  };

  return (
    <>
      {/* Subtle Non-Intrusive Seasonal Falling Particles */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[45] overflow-hidden print:hidden"
      >
        {PARTICLE_SLOTS.map((p, idx) => {
          const color =
            festival.particleType === "snow"
              ? "#FFFFFF"
              : festival.particleType === "tricolor"
              ? idx % 3 === 0
                ? "#FF9933"
                : idx % 3 === 1
                ? "#FFFFFF"
                : "#138808"
              : idx % 2 === 0
              ? festival.accentHex
              : festival.secondaryHex;

          return (
            <span
              key={idx}
              className="animate-festival-fall absolute -top-4 rounded-full shadow-sm"
              style={{
                left: p.left,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: color,
                animationDelay: p.delay,
                animationDuration: p.dur,
                opacity: 0.7,
              }}
            />
          );
        })}
      </div>

      {/* Fixed Screen-Bottom Ground-Line Walking Festival Mascot */}
      <div
        aria-label={`${festival.name} Seasonal Decoration`}
        className="fixed bottom-[66px] md:bottom-0 left-0 right-0 z-[55] h-[88px] sm:h-[104px] flex items-end overflow-hidden pointer-events-none select-none print:hidden"
      >
        <div
          aria-hidden="true"
          className="hidden md:block absolute bottom-0 left-0 right-0 h-[2px] opacity-25"
          style={{ backgroundColor: festival.accentHex }}
        />
        <div className="animate-festival-walk inline-flex items-end gap-2 leading-none">
          <div className="animate-festival-bob relative">
            <MascotGraphic id={festival.id} />
          </div>
          <div
            className="mb-8 sm:mb-10 px-3 py-1 rounded-full text-[11px] font-bold text-white shadow-md whitespace-nowrap"
            style={{ backgroundColor: festival.accentHex }}
          >
            {festival.greeting}
          </div>
        </div>

        {/* Discreet Dismiss Pill */}
        <button
          type="button"
          onClick={handleDismiss}
          title={`Hide ${festival.name} animation`}
          aria-label={`Hide ${festival.name} animation`}
          className="pointer-events-auto absolute bottom-2 right-3 p-1.5 rounded-full bg-card/85 hover:bg-card text-muted-foreground hover:text-foreground border border-border shadow-sm backdrop-blur-sm transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </>
  );
}
