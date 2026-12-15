"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

type TextTab = "counter" | "binary" | "citation";

export function TextUtilitiesTool({ defaultTab = "counter" }: { defaultTab?: TextTab }) {
  const [tab, setTab] = useState<TextTab>(defaultTab);
  const [text, setText] = useState("Free Website SEO Audit and Core Web Vitals Optimization Guide");
  const [copied, setCopied] = useState(false);

  // Citation state
  const [style, setStyle] = useState<"APA" | "MLA" | "Chicago">("APA");
  const [author, setAuthor] = useState("Jenkins, S.");
  const [title, setTitle] = useState("Technical SEO Checklist 2026");
  const [site, setSite] = useState("SEO Newsroom");
  const [year, setYear] = useState("2026");
  const [url, setUrl] = useState("https://seonewsroom.in/blog/technical-seo-checklist");

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, "").length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  const invisibleCount = (text.match(/[\u200B-\u200D\uFEFF\u00AD]/g) || []).length;

  const toTitleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  const textToBin = (s: string) =>
    s
      .split("")
      .map((c) => c.charCodeAt(0).toString(2).padStart(8, "0"))
      .join(" ");
  const binToText = (b: string) => {
    try {
      return b
        .trim()
        .split(/\s+/)
        .filter((x) => /^[01]{1,16}$/.test(x))
        .map((x) => String.fromCharCode(parseInt(x, 2)))
        .join("");
    } catch {
      return "";
    }
  };

  const citation =
    style === "APA"
      ? `${author} (${year}). ${title}. ${site}. ${url}`
      : style === "MLA"
      ? `${author} "${title}." ${site}, ${year}, ${url}.`
      : `${author} "${title}." ${site}, ${year}. ${url}.`;

  return (
    <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "counter", label: "Word Counter & Case Converter" },
          { id: "binary", label: "Text <-> Binary & Clean Watermark" },
          { id: "citation", label: "APA / MLA / Chicago Citation" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TextTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === t.id ? "bg-accent text-white" : "bg-muted text-muted-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "counter" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-muted/50">Words: <strong className="font-mono text-sm">{words}</strong></div>
            <div className="p-3 rounded-xl bg-muted/50">Chars: <strong className="font-mono text-sm">{chars}</strong></div>
            <div className="p-3 rounded-xl bg-muted/50">No-Space: <strong className="font-mono text-sm">{charsNoSpaces}</strong></div>
            <div className="p-3 rounded-xl bg-muted/50">Sentences: <strong className="font-mono text-sm">{sentences}</strong></div>
            <div className="p-3 rounded-xl bg-muted/50">Read Time: <strong className="font-mono text-sm">{Math.max(1, Math.ceil(words / 200))}m</strong></div>
          </div>
          <textarea
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-4 rounded-xl border border-border bg-background text-sm"
          />
          <div className="flex flex-wrap gap-2 text-xs">
            <button type="button" onClick={() => setText(text.toUpperCase())} className="px-3 py-1.5 rounded-lg bg-muted font-bold">UPPERCASE</button>
            <button type="button" onClick={() => setText(text.toLowerCase())} className="px-3 py-1.5 rounded-lg bg-muted font-bold">lowercase</button>
            <button type="button" onClick={() => setText(toTitleCase(text))} className="px-3 py-1.5 rounded-lg bg-muted font-bold">Title Case</button>
            <button
              type="button"
              onClick={() => setText(text.replace(/[\u200B-\u200D\uFEFF\u00AD]/g, ""))}
              className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold"
            >
              Strip Invisible Chars ({invisibleCount})
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="px-3 py-1.5 rounded-lg bg-accent text-white font-bold inline-flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
            </button>
          </div>
        </div>
      )}

      {tab === "binary" && (
        <div className="space-y-4 text-xs">
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter plain text or binary string (01001000 01101001)..."
            className="w-full p-4 rounded-xl border border-border bg-background font-mono"
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => setText(textToBin(text))} className="px-4 py-2 rounded-xl bg-accent text-white font-bold">
              Text to Binary
            </button>
            <button type="button" onClick={() => setText(binToText(text))} className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold">
              Binary to Text
            </button>
          </div>
        </div>
      )}

      {tab === "citation" && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={style} onChange={(e) => setStyle(e.target.value as typeof style)} className="px-3 py-2.5 rounded-xl border border-border bg-background font-bold">
              <option value="APA">APA 7th</option>
              <option value="MLA">MLA 9th</option>
              <option value="Chicago">Chicago</option>
            </select>
            <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author" className="px-3 py-2.5 rounded-xl border border-border bg-background" />
            <input value={year} onChange={(e) => setYear(e.target.value)} placeholder="Year" className="px-3 py-2.5 rounded-xl border border-border bg-background" />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Article Title" className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-border bg-background" />
            <input value={site} onChange={(e) => setSite(e.target.value)} placeholder="Publisher / Website" className="px-3 py-2.5 rounded-xl border border-border bg-background" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="URL" className="sm:col-span-3 px-3 py-2.5 rounded-xl border border-border bg-background" />
          </div>
          <div className="p-4 rounded-xl bg-muted/50 font-serif text-sm flex items-center justify-between gap-3">
            <span>{citation}</span>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(citation)}
              className="px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-bold shrink-0"
            >
              Copy Citation
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
