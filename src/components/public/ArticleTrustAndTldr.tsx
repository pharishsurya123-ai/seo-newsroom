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

function extractKeyPoints(html: string): string[] {
  try {
    const $ = cheerio.load(html || "");
    const bullets: string[] = [];
    $("ul li").each((_, el) => {
      if (bullets.length >= 4) return;
      const text = $(el).text().replace(/\s+/g, " ").trim();
      if (text.length >= 25 && text.length <= 220) {
        bullets.push(text);
      }
    });
    if (bullets.length >= 2) return bullets;

    // Fallback to major H2 headings
    const headings: string[] = [];
    $("h2").each((_, el) => {
      if (headings.length >= 4) return;
      const h = $(el).text().replace(/\s+/g, " ").trim();
      if (h.length >= 10 && !/faq|frequently asked/i.test(h)) {
        headings.push(h);
      }
    });
    return headings;
  } catch {
    return [];
  }
}

export function ArticleTrustAndTldr({
  excerpt,
  contentHtml,
  updatedAt,
  authorName,
  isTamil = false,
}: ArticleTrustAndTldrProps) {
  const keyPoints = extractKeyPoints(contentHtml);

  return (
    <div className="space-y-4">
      {/* Editorial E-E-A-T & GEO Verification Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-gradient-to-r from-accent/10 via-card to-card border border-accent/20 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-accent text-white shadow-sm shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div>
            <span className="font-bold text-foreground">
              {isTamil ? "GEO & E-E-A-T சரிபார்க்கப்பட்டது" : "Verified Editorial Analysis & GEO Ready"}
            </span>
            <span className="hidden sm:inline text-muted-foreground ml-2">
              Reviewed by {authorName} • Updated {formatDate(updatedAt)}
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

      {/* Key Takeaways / Direct Answer Box */}
      <div className="article-tldr p-5 rounded-2xl bg-card border-l-4 border-l-accent border-y border-r border-border shadow-sm space-y-3">
        <div className="text-xs uppercase font-bold text-accent tracking-wider flex items-center gap-1.5">
          <Bot className="w-3.5 h-3.5" />
          <span>{isTamil ? "முக்கிய சுருக்கம் (Key Takeaways)" : "Executive Summary & Key Takeaways (TL;DR)"}</span>
        </div>
        <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
          {excerpt}
        </p>
        {keyPoints.length > 0 && (
          <ul className="pt-2 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
            {keyPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-snug text-foreground/85">{pt}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
