import type { Metadata } from "next";

/**
 * Trims text cleanly on a word boundary (never mid-word), stripping trailing punctuation connectors.
 */
export function trimAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;

  const sliced = clean.slice(0, maxLen + 1);
  const lastSpace = sliced.lastIndexOf(" ");
  let cut = lastSpace >= Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : clean.slice(0, maxLen);

  cut = cut.replace(/[\s\-–—:|,/]+$/, "").trim();
  return cut || clean.slice(0, maxLen).trim();
}

/**
 * Formats an article or page title so Google SERPs never truncate >60 chars
 * or append a redundant " | SEO Newsroom" when the title is already 45-60 chars.
 */
export function formatSerpTitle(
  primaryTitle: string,
  fallbackTitle = "SEO Newsroom"
): Metadata["title"] {
  const raw = (primaryTitle || fallbackTitle)
    .replace(/\s*\|\s*SEO Newsroom\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!raw) return fallbackTitle;

  // Root layout template adds " | SEO Newsroom" (+15 chars). Keep <= 44 chars so total <= 59.
  if (raw.length <= 44) {
    return raw;
  }

  // Between 45 and 60 chars: emit as absolute title so full headline shows without truncation.
  if (raw.length <= 60) {
    return { absolute: raw };
  }

  // Over 60 chars: cleanly trim at word boundary <= 58 chars and emit as absolute title.
  return { absolute: trimAtWordBoundary(raw, 58) };
}

/**
 * Returns plain string form of the final rendered SERP title for OpenGraph / Twitter / JSON-LD.
 */
export function resolveTitleString(titleMeta: Metadata["title"]): string {
  if (!titleMeta) return "SEO Newsroom";
  if (typeof titleMeta === "string") return `${titleMeta} | SEO Newsroom`;
  if ("absolute" in titleMeta && titleMeta.absolute) return titleMeta.absolute;
  if ("default" in titleMeta && titleMeta.default) return titleMeta.default;
  return "SEO Newsroom";
}

/**
 * Formats meta descriptions cleanly at sentence or word boundary within 155 characters
 * so Google snippets show complete value propositions without ugly mid-word cutoffs.
 */
export function formatSerpDescription(
  primaryDesc: string | null | undefined,
  fallbackDesc: string
): string {
  const raw = (primaryDesc || fallbackDesc || "").replace(/\s+/g, " ").trim();
  if (raw.length <= 156) return raw;

  const trimmed = trimAtWordBoundary(raw, 155);
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}
