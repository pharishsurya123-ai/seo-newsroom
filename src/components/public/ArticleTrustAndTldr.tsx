import React from "react";
import Link from "next/link";
import * as cheerio from "cheerio";
import { Sparkles, ShieldCheck, Bot, CheckCircle2, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface ArticleTrustAndTldrProps {
  excerpt: string;
  contentHtml: string;
  updatedAt: Date;
  authorName: string;
  isTamil?: boolean;
}

function extractHeadingTopics(html: string): string[] {
  try {
    const $ = cheerio.load(html || "");
    const headings: string[] = [];
    $("h2").each((_, el) => {
      if (headings.length >= 4) return;
      const h = $(el).text().replace(/\s+/g, " ").trim();
      if (h.length >= 10 && h.length <= 120 && !/faq|frequently asked|conclusion/i.test(h)) {
        headings.push(h);
      }
    });
    return headings;
  } catch {
    return [];
  }
}

export function ArticleTrustAndTldr({
  contentHtml,
  updatedAt,
  authorName,
  isTamil = false,
}: ArticleTrustAndTldrProps) {
  const keyTopics = extractHeadingTopics(contentHtml);

  return (
    <div className="space-y-4">
      {/* Transparent Editorial Attribution Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-gradient-to-r from-accent/10 via-card to-card border border-accent/20 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-accent text-white shadow-sm shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div>
            <span className="font-bold text-foreground">
              {isTamil ? "தொழில்நுட்ப எஸ்சிஓ ஆய்வு" : "Search Intelligence Desk"}
            </span>
            <span className="hidden sm:inline text-muted-foreground ml-2">
              By {authorName} • Updated {formatDate(updatedAt)} IST
            </span>
          </div>
        </div>
        <Link
          href="/audit"
          className="inline-flex items-center gap-1 text-accent font-semibold text-[11px] hover:underline"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Run Free Site Audit</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Distinct Section Outline (Never duplicates header excerpt or verbatim body bullets) */}
      {keyTopics.length > 0 && (
        <div className="article-tldr p-5 rounded-2xl bg-card border-l-4 border-l-accent border-y border-r border-border shadow-sm space-y-2.5">
          <div className="text-xs uppercase font-bold text-accent tracking-wider flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5" />
            <span>{isTamil ? "இந்த கட்டுரையில் உள்ள முக்கிய பகுதிகள்" : "What You Will Learn"}</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
            {keyTopics.map((topic, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-snug text-foreground/85">{topic}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
