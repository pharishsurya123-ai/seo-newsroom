"use client";

import React, { useEffect, useState } from "react";
import { ListFilter } from "lucide-react";

interface TocItem {
  id: string;
  text: string;
  level: number;
  h2Index: number;
}

interface TableOfContentsProps {
  contentHtml: string;
  isTamil?: boolean;
}

export function TableOfContents({ contentHtml, isTamil = false }: TableOfContentsProps) {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(contentHtml, "text/html");
    const found: TocItem[] = [];
    let h2Counter = 0;

    const elements = doc.querySelectorAll("h2, h3");
    elements.forEach((el, index) => {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      const level = el.tagName === "H2" ? 2 : 3;
      if (level === 2) h2Counter += 1;

      const safeSlug = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);

      const id = el.id || (safeSlug ? `section-${index}-${safeSlug}` : `section-${index}`);
      found.push({ id, text, level, h2Index: h2Counter || 1 });
    });

    setHeadings(found);
    if (found.length > 0) {
      setActiveId((prev) => prev || found[0].id);
    }

    const timer = setTimeout(() => {
      const articleEl = document.querySelector(".article-prose");
      if (articleEl) {
        const domHeadings = Array.from(articleEl.querySelectorAll("h2, h3")).filter(
          (el) => (el.textContent || "").trim().length > 0
        );
        domHeadings.forEach((el, index) => {
          if (found[index]) {
            el.id = found[index].id;
          }
        });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [contentHtml]);

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-90px 0% -65% 0%" }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <div className={`bg-card border border-border rounded-2xl p-5 shadow-sm ${isTamil ? "font-tamil" : ""}`}>
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
          <span className="p-1.5 rounded-lg bg-accent/10 text-accent shrink-0">
            <ListFilter className="w-3.5 h-3.5" />
          </span>
          <span>Table of Contents</span>
        </div>
        <span className="text-[11px] font-mono font-semibold text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
          {headings.length}
        </span>
      </div>

      <nav
        aria-label="Table of Contents"
        className="space-y-1 text-[13px] lg:max-h-[48vh] lg:overflow-y-auto lg:pr-1.5"
      >
        {headings.map((item) => {
          const isActive = activeId === item.id;
          const isH2 = item.level === 2;

          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById(item.id);
                if (target) {
                  const offset = 96;
                  const bodyRect = document.body.getBoundingClientRect().top;
                  const elementRect = target.getBoundingClientRect().top;
                  const offsetPosition = elementRect - bodyRect - offset;
                  window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth",
                  });
                  setActiveId(item.id);
                }
              }}
              className={`group flex items-start gap-2.5 border-l-2 rounded-r-lg transition-colors leading-relaxed ${
                isH2 ? "pl-3 pr-2.5 py-1.5 mt-1 first:mt-0" : "pl-6 pr-2.5 py-1"
              } ${
                isActive
                  ? "border-accent bg-accent/10 text-accent font-semibold"
                  : isH2
                  ? "border-border/60 text-foreground font-semibold hover:border-accent/60 hover:bg-muted/50"
                  : "border-border/30 text-muted-foreground font-normal hover:border-border hover:bg-muted/40 hover:text-foreground"
              }`}
            >
              {isH2 ? (
                <span
                  className={`font-mono text-[10px] font-bold shrink-0 mt-1 w-5 ${
                    isActive ? "text-accent" : "text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  {String(item.h2Index).padStart(2, "0")}
                </span>
              ) : (
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${
                    isActive ? "bg-accent" : "bg-muted-foreground/50 group-hover:bg-foreground/70"
                  }`}
                />
              )}
              <span className="min-w-0 break-words">{item.text}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
