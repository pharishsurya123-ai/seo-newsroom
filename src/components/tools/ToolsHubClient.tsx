"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Laptop,
  Star,
  Hash,
  Link2,
  FileCode,
  ArrowRight,
  Code2,
  GitBranch,
  Sparkles,
  Calendar,
  Server,
  Link2Off,
  Share2,
  Type,
  Activity,
  Smartphone,
  Code,
  Radio,
  Image as ImageIcon,
  Wrench,
  Clock,
  Smile,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { TOOLS_CATALOG, TOOL_CATEGORIES, type ToolCategoryId } from "@/lib/tools-catalog";

function getToolStyle(slug: string) {
  switch (slug) {
    case "seo-checker":
      return { icon: Search, color: "text-accent bg-accent/10" };
    case "domain-authority-checker":
      return { icon: ShieldCheck, color: "text-emerald-600 bg-emerald-500/10" };
    case "backlink-checker":
      return { icon: Link2, color: "text-blue-600 bg-blue-500/10" };
    case "keyword-research":
      return { icon: Sparkles, color: "text-red-600 bg-red-500/10" };
    case "domain-age-checker":
      return { icon: Calendar, color: "text-amber-600 bg-amber-500/10" };
    case "dns-hosting-checker":
      return { icon: Server, color: "text-sky-600 bg-sky-500/10" };
    case "broken-link-checker":
      return { icon: Link2Off, color: "text-rose-600 bg-rose-500/10" };
    case "xml-sitemap-generator":
      return { icon: FileCode, color: "text-teal-600 bg-teal-500/10" };
    case "open-graph-checker":
      return { icon: Share2, color: "text-violet-600 bg-violet-500/10" };
    case "schema-generator":
      return { icon: Code2, color: "text-cyan-600 bg-cyan-500/10" };
    case "redirect-checker":
      return { icon: GitBranch, color: "text-orange-600 bg-orange-500/10" };
    case "server-status-checker":
      return { icon: Activity, color: "text-emerald-600 bg-emerald-500/10" };
    case "mobile-friendly-test":
      return { icon: Smartphone, color: "text-indigo-600 bg-indigo-500/10" };
    case "website-page-snooper":
    case "json-html-viewer":
      return { icon: Code, color: "text-slate-600 bg-slate-500/10" };
    case "online-ping-website-tool":
      return { icon: Radio, color: "text-red-600 bg-red-500/10" };
    case "meta-tag-length":
      return { icon: Laptop, color: "text-blue-600 bg-blue-500/10" };
    case "serp-preview":
      return { icon: Star, color: "text-amber-600 bg-amber-500/10" };
    case "keyword-density":
      return { icon: Hash, color: "text-emerald-600 bg-emerald-500/10" };
    case "slug-generator":
      return { icon: Link2, color: "text-purple-600 bg-purple-500/10" };
    case "image-compressor":
    case "image-converter":
    case "favicon-generator":
      return { icon: ImageIcon, color: "text-pink-600 bg-pink-500/10" };
    case "ai-content-tools":
    case "paraphrasing-tool":
    case "ai-humanizer":
    case "ai-content-detector":
    case "ai-writer":
    case "word-counter-case-converter":
      return { icon: Type, color: "text-fuchsia-600 bg-fuchsia-500/10" };
    case "citation-generator":
      return { icon: BookOpen, color: "text-blue-600 bg-blue-500/10" };
    case "age-hours-calculator":
      return { icon: Clock, color: "text-amber-600 bg-amber-500/10" };
    case "emoji-picker":
      return { icon: Smile, color: "text-yellow-600 bg-yellow-500/10" };
    default:
      return { icon: Wrench, color: "text-indigo-600 bg-indigo-500/10" };
  }
}

export function ToolsHubClient() {
  const [category, setCategory] = useState<ToolCategoryId>("ALL");
  const [query, setQuery] = useState("");

  const filtered = TOOLS_CATALOG.filter((t) => {
    const matchCat = category === "ALL" ? true : t.category === category;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q) ||
      t.slug.includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                category === cat
                  ? "bg-accent text-white shadow-sm"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat === "ALL" ? `All Tools (${TOOLS_CATALOG.length})` : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 34+ SEO & web tools..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-xs focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((tool) => {
          const { icon: Icon, color } = getToolStyle(tool.slug);
          const hoverGlow =
            tool.category === "SEO & Technical"
              ? "hover:border-emerald-500/80 hover:ring-2 hover:ring-emerald-400/30 hover:shadow-[0_14px_30px_-6px_rgba(16,185,129,0.3)]"
              : tool.category === "Keyword & Meta"
                ? "hover:border-amber-400/80 hover:ring-2 hover:ring-amber-400/30 hover:shadow-[0_14px_30px_-6px_rgba(245,158,11,0.3)]"
                : tool.category === "Domain & Server"
                  ? "hover:border-sky-500/80 hover:ring-2 hover:ring-sky-400/30 hover:shadow-[0_14px_30px_-6px_rgba(14,165,233,0.3)]"
                  : "hover:border-red-500/80 hover:ring-2 hover:ring-red-500/30 hover:shadow-[0_14px_30px_-6px_rgba(239,68,68,0.3)]";

          return (
            <div
              key={tool.slug}
              className={`bg-card border border-border rounded-2xl p-6 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 group ${hoverGlow}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl ${color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      tool.badge ? "bg-accent text-white" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {tool.badge || tool.category}
                  </span>
                </div>

                <Link href={`/tools/${tool.slug}`}>
                  <h2 className="font-serif font-bold text-xl text-foreground group-hover:text-accent transition-colors leading-snug">
                    {tool.name}
                  </h2>
                </Link>

                <p className="text-sm text-muted-foreground leading-relaxed">{tool.desc}</p>
              </div>

              <div className="pt-5 border-t border-border mt-5">
                <Link
                  href={`/tools/${tool.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-accent group-hover:underline"
                >
                  <span>Launch Free Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
