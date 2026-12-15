"use client";

import React, { useState } from "react";

type UtilTab = "age" | "emoji";

const EMOJIS = [
  "🚀", "🔥", "⚡", "✅", "❌", "⚠️", "📈", "📉", "🔍", "💡", "🛠️", "🎯",
  "🏆", "📊", "📰", "💻", "🌐", "🔒", "🔑", "⭐", "❤️", "👍", "👉", "✨",
  "📌", "📎", "📝", "📅", "⏰", "🎉", "💼", "📣",
];

export function CalculatorsAndEmojiTool({ defaultTab = "age" }: { defaultTab?: UtilTab }) {
  const [tab, setTab] = useState<UtilTab>(defaultTab);
  const [dob, setDob] = useState("2000-01-01");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:30");
  const [copiedEmoji, setCopiedEmoji] = useState<string | null>(null);

  const calcAge = () => {
    const birth = new Date(dob);
    const now = new Date();
    if (Number.isNaN(birth.getTime())) return null;
    const diffDays = Math.max(0, Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24)));
    const years = Math.floor(diffDays / 365.25);
    const months = Math.floor((diffDays % 365.25) / 30.44);
    return { years, months, days: diffDays };
  };

  const calcHours = () => {
    const [h1, m1] = startTime.split(":").map(Number);
    const [h2, m2] = endTime.split(":").map(Number);
    let mins = h2 * 60 + m2 - (h1 * 60 + m1);
    if (mins < 0) mins += 24 * 60;
    return `${Math.floor(mins / 60)}h ${mins % 60}m (${(mins / 60).toFixed(2)} hrs)`;
  };

  const age = calcAge();

  return (
    <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("age")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === "age" ? "bg-accent text-white" : "bg-muted text-muted-foreground"}`}
        >
          Age &amp; Hours Calculator
        </button>
        <button
          type="button"
          onClick={() => setTab("emoji")}
          className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === "emoji" ? "bg-accent text-white" : "bg-muted text-muted-foreground"}`}
        >
          SERP &amp; Social Emoji Picker
        </button>
      </div>

      {tab === "age" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="p-4 rounded-xl border border-border space-y-3">
            <div className="font-bold text-sm">Exact Age / Date Calculator</div>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-border bg-background" />
            {age && (
              <div className="font-bold text-accent text-base">
                {age.years} Years, {age.months} Months ({age.days.toLocaleString()} total days)
              </div>
            )}
          </div>
          <div className="p-4 rounded-xl border border-border space-y-3">
            <div className="font-bold text-sm">Work Hours Duration Calculator</div>
            <div className="grid grid-cols-2 gap-2">
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="px-3 py-2.5 rounded-xl border border-border bg-background" />
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="px-3 py-2.5 rounded-xl border border-border bg-background" />
            </div>
            <div className="font-bold text-accent text-base">{calcHours()}</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-muted-foreground">
            Click any emoji to copy directly for meta titles, LinkedIn posts, or headlines:
            {copiedEmoji && <strong className="ml-2 text-emerald-600">Copied {copiedEmoji}!</strong>}
          </div>
          <div className="grid grid-cols-8 sm:grid-cols-16 gap-2">
            {EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(em);
                  setCopiedEmoji(em);
                }}
                className="p-2.5 rounded-xl border border-border hover:border-accent hover:bg-muted text-xl text-center transition-colors"
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
