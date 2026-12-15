import fs from "fs";
import path from "path";
import os from "os";
import net from "net";
import { spawn } from "child_process";
import * as cheerio from "cheerio";

export interface CoverJobInput {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  type: string;
  isTamil: boolean;
  category: {
    name: string;
    slug: string;
    color?: string | null;
  };
}

type VisualThemeKey =
  | "crawl_status"
  | "gsc_analytics"
  | "core_update"
  | "schema_graph"
  | "ecommerce_seo"
  | "cwv_speed"
  | "ai_citations"
  | "visual_ai"
  | "backlink_graph"
  | "eeat_content";

interface ThemeConfig {
  key: VisualThemeKey;
  bgStart: string;
  bgEnd: string;
  accent: string;
  accentSoft: string;
  badgeText: string;
}

const THEMES: Record<VisualThemeKey, ThemeConfig> = {
  crawl_status: {
    key: "crawl_status",
    bgStart: "#080E1A",
    bgEnd: "#0F1D32",
    accent: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.16)",
    badgeText: "CRAWL & HTTP SIGNALS",
  },
  gsc_analytics: {
    key: "gsc_analytics",
    bgStart: "#09101D",
    bgEnd: "#13223B",
    accent: "#60A5FA",
    accentSoft: "rgba(96, 165, 250, 0.16)",
    badgeText: "SEARCH CONSOLE TELEMETRY",
  },
  core_update: {
    key: "core_update",
    bgStart: "#140A0E",
    bgEnd: "#231018",
    accent: "#F43F5E",
    accentSoft: "rgba(244, 63, 94, 0.18)",
    badgeText: "ALGORITHM VOLATILITY",
  },
  schema_graph: {
    key: "schema_graph",
    bgStart: "#08141E",
    bgEnd: "#0E2433",
    accent: "#22D3EE",
    accentSoft: "rgba(34, 211, 238, 0.16)",
    badgeText: "JSON-LD ENTITY GRAPH",
  },
  ecommerce_seo: {
    key: "ecommerce_seo",
    bgStart: "#081712",
    bgEnd: "#0F2920",
    accent: "#10B981",
    accentSoft: "rgba(16, 185, 129, 0.17)",
    badgeText: "COMMERCE & AI SHOPPING",
  },
  cwv_speed: {
    key: "cwv_speed",
    bgStart: "#0A1510",
    bgEnd: "#10281E",
    accent: "#22C55E",
    accentSoft: "rgba(34, 197, 94, 0.16)",
    badgeText: "CORE WEB VITALS",
  },
  ai_citations: {
    key: "ai_citations",
    bgStart: "#100C20",
    bgEnd: "#1E163B",
    accent: "#A78BFA",
    accentSoft: "rgba(167, 139, 250, 0.18)",
    badgeText: "AEO / GEO CITATIONS",
  },
  visual_ai: {
    key: "visual_ai",
    bgStart: "#130D1E",
    bgEnd: "#251438",
    accent: "#FB7185",
    accentSoft: "rgba(251, 113, 133, 0.18)",
    badgeText: "MULTIMODAL VISUAL SEARCH",
  },
  backlink_graph: {
    key: "backlink_graph",
    bgStart: "#081619",
    bgEnd: "#0E2A2E",
    accent: "#2DD4BF",
    accentSoft: "rgba(45, 212, 191, 0.16)",
    badgeText: "AUTHORITY & LINK GRAPH",
  },
  eeat_content: {
    key: "eeat_content",
    bgStart: "#141013",
    bgEnd: "#24191F",
    accent: "#FB923C",
    accentSoft: "rgba(251, 146, 60, 0.17)",
    badgeText: "CONTENT & E-E-A-T",
  },
};

function escapeHtml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function classifyTopic(post: CoverJobInput): VisualThemeKey {
  const text = `${post.title} ${post.slug} ${post.excerpt} ${post.category.slug}`.toLowerCase();

  if (/\b(image|images|photo|visual|lens|multimodal|upload)\b/.test(text)) return "visual_ai";
  if (/\b(404|410|redirect|robots\.txt|crawl|crawler|pageburst|cdn|sitemap|faceted|canonical|indexing)\b/.test(text)) {
    return "crawl_status";
  }
  if (/\b(search console|gsc|click data|analytics|log file|attribution|traffic)\b/.test(text)) {
    return "gsc_analytics";
  }
  if (/\b(ecommerce|e-commerce|product|shopping|review|merchant|pricing|checkout)\b/.test(text)) {
    return "ecommerce_seo";
  }
  if (/\b(schema|json-ld|structured data|entity|knowledge graph|rich snippet)\b/.test(text)) {
    return "schema_graph";
  }
  if (/\b(core web vitals|inp|lcp|cls|speed|next\.js|javascript|render|performance|long task)\b/.test(text)) {
    return "cwv_speed";
  }
  if (/\b(backlink|link building|internal link|digital pr|parasite|reputation abuse|authority|anchor)\b/.test(text)) {
    return "backlink_graph";
  }
  if (/\b(core update|algorithm|volatility|penalty|recovery|spam update|december 2026|november 2026|march 2026|rank)\b/.test(text)) {
    return "core_update";
  }
  if (/\b(ai|aeo|geo|chatgpt|perplexity|claude|overviews|citation|agent|ugc|llm|zero-click|sge|bot)\b/.test(text)) {
    return "ai_citations";
  }
  if (post.category.slug === "google-updates") return "core_update";
  if (post.category.slug === "technical-seo") return "crawl_status";
  if (post.category.slug === "ai-search") return "ai_citations";
  return "eeat_content";
}

function extractPostSignals(post: CoverJobInput): {
  shortTitle: string;
  chips: string[];
  has404: boolean;
  has410: boolean;
  hasRobots: boolean;
  hasSchema: boolean;
  hasTamil: boolean;
} {
  const $ = cheerio.load(post.content || "");
  const cleanCandidates: string[] = [];
  const fallbackCandidates: string[] = [];

  $("h2, h3").each((_, el) => {
    const raw = $(el).text().replace(/\s+/g, " ").trim();
    if (!raw || raw.length < 6) return;
    if (/executive takeaways|frequently asked|faq|conclusion|key takeaways|table of contents/i.test(raw)) return;

    const stripped = raw
      .replace(/^(step\s*\d+[:.\-–\s]*|\d+[.)]\s*)/i, "")
      .replace(/[:?]+$/, "")
      .trim();
    if (!stripped) return;

    const words = stripped.split(/\s+/);
    let concise = words.slice(0, 3).join(" ");
    if (concise.length > 24) {
      concise = words.slice(0, 2).join(" ");
    }
    if (!concise || concise.length > 26) return;

    const isQuestion = raw.includes("?") || /^(what|how|why|when|can|does|is|are|should|do)\b/i.test(stripped);
    if (!isQuestion) {
      cleanCandidates.push(concise);
    } else {
      fallbackCandidates.push(concise);
    }
  });

  const merged = Array.from(new Set([...cleanCandidates, ...fallbackCandidates]));
  const finalChips =
    merged.length >= 2
      ? merged.slice(0, 3)
      : [post.category.name, post.isTamil ? "தமிழ் SEO வழிகாட்டி" : "Technical Guide", "2026–2027"];

  const combined = `${post.title} ${post.slug}`.toLowerCase();
  let shortTitle = post.title.trim();
  if (shortTitle.length > 82) {
    shortTitle = shortTitle.slice(0, 79).replace(/\s+\S*$/, "") + "…";
  }

  return {
    shortTitle,
    chips: finalChips,
    has404: /\b404\b/.test(combined),
    has410: /\b410\b/.test(combined),
    hasRobots: /robots/.test(combined),
    hasSchema: /schema|json-ld|product/.test(combined),
    hasTamil: post.isTamil || /[\u0B80-\u0BFF]/.test(post.title),
  };
}

function renderTopicDiagram(
  themeKey: VisualThemeKey,
  theme: ThemeConfig,
  post: CoverJobInput,
  signals: ReturnType<typeof extractPostSignals>
): string {
  const chip0 = escapeHtml(signals.chips[0] || post.category.name);
  const chip1 = escapeHtml(signals.chips[1] || "Technical Analysis");

  switch (themeKey) {
    case "crawl_status": {
      const codeA = signals.has404 ? "404 Not Found" : signals.hasRobots ? "Disallow: /tmp" : "301 Redirect";
      const codeB = signals.has410 ? "410 Gone (Drop)" : signals.hasRobots ? "GPTBot: Allow" : "200 Canonical";
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot red"></span><span class="dot amber"></span><span class="dot green"></span><span class="diag-title">HTTP Crawler & Index Router</span></div>
          <div class="flow-stack">
            <div class="flow-row">
              <span class="pill blue">Googlebot</span>
              <span class="arrow">→</span>
              <span class="pill dark">${escapeHtml(codeA)}</span>
            </div>
            <div class="flow-row">
              <span class="pill green">Clean Signal</span>
              <span class="arrow">→</span>
              <span class="pill glow">${escapeHtml(codeB)}</span>
            </div>
            <div class="code-mini">
              <div>Crawl Budget Saved: <strong style="color:#38BDF8">+42% Efficiency</strong></div>
              <div>Scope: <strong>${chip0}</strong></div>
            </div>
          </div>
        </div>`;
    }

    case "gsc_analytics":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot blue"></span><span class="diag-title">Search Console • AI Click Telemetry</span></div>
          <div class="kpi-row">
            <div class="kpi"><span class="kpi-lbl">AI Overviews</span><span class="kpi-val" style="color:#60A5FA">+64%</span></div>
            <div class="kpi"><span class="kpi-lbl">CTR Quality</span><span class="kpi-val" style="color:#34D399">High</span></div>
          </div>
          <svg viewBox="0 0 340 120" class="chart-svg">
            <defs>
              <linearGradient id="gscGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#60A5FA" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <line x1="0" y1="30" x2="340" y2="30" stroke="rgba(255,255,255,0.08)" />
            <line x1="0" y1="70" x2="340" y2="70" stroke="rgba(255,255,255,0.08)" />
            <path d="M0,105 C45,98 85,82 135,74 C185,66 225,38 275,26 C305,18 325,14 340,12 L340,120 L0,120 Z" fill="url(#gscGrad)"/>
            <path d="M0,105 C45,98 85,82 135,74 C185,66 225,38 275,26 C305,18 325,14 340,12" fill="none" stroke="#60A5FA" stroke-width="3.5"/>
            <circle cx="275" cy="26" r="5" fill="#F43F5E" stroke="#fff" stroke-width="2"/>
          </svg>
          <div class="mini-note">Tracking: ${chip0}</div>
        </div>`;

    case "core_update":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot red"></span><span class="diag-title">SERP Volatility Radar • Live Pulse</span></div>
          <svg viewBox="0 0 340 118" class="chart-svg">
            <polyline points="0,88 35,84 68,60 95,92 128,42 162,76 198,22 230,68 265,30 300,52 340,18" fill="none" stroke="#F43F5E" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="0" y1="62" x2="340" y2="62" stroke="#F59E0B" stroke-dasharray="5 5" stroke-width="1.5"/>
          </svg>
          <div class="badge-grid">
            <span class="mini-pill red">Volatility 8.4/10</span>
            <span class="mini-pill">${chip0}</span>
            <span class="mini-pill">${chip1}</span>
          </div>
        </div>`;

    case "schema_graph":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot green"></span><span class="diag-title">Structured JSON-LD Entity Map</span></div>
          <pre class="json-box">{
  <span class="jk">"@type"</span>: <span class="jv">"${signals.hasSchema ? "RichEntityGraph" : "ArticleSchema"}"</span>,
  <span class="jk">"focus"</span>: <span class="jv">"${chip0}"</span>,
  <span class="jk">"richResult"</span>: <span class="jb">true</span>,
  <span class="jk">"status"</span>: <span class="jv">"Valid ✓"</span>
}</pre>
          <div class="badge-grid">
            <span class="mini-pill cyan">@id Connected</span>
            <span class="mini-pill green">Rich Result Ready</span>
          </div>
        </div>`;

    case "ecommerce_seo":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot green"></span><span class="diag-title">Product Schema &amp; AI Shopping Card</span></div>
          <div class="prod-box">
            <div class="prod-top">
              <span class="stars">★★★★★ 4.9</span>
              <span class="stock">InStock • Verified</span>
            </div>
            <div class="prod-name">${chip0}</div>
            <div class="prod-meta">Offer • AggregateRating • Merchant Feed</div>
          </div>
          <div class="badge-grid">
            <span class="mini-pill green">AI Shopping Ready</span>
            <span class="mini-pill">${chip1}</span>
          </div>
        </div>`;

    case "cwv_speed":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot green"></span><span class="diag-title">Core Web Vitals Telemetry</span></div>
          <div class="gauges">
            <div class="gauge"><div class="ring green">1.1s</div><span>LCP</span></div>
            <div class="gauge"><div class="ring green">48ms</div><span>INP</span></div>
            <div class="gauge"><div class="ring green">0.01</div><span>CLS</span></div>
          </div>
          <div class="mini-note">Focus: ${chip0} • 98/100 Speed</div>
        </div>`;

    case "visual_ai":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot red"></span><span class="diag-title">Multimodal AI Visual Search Grid</span></div>
          <div class="vis-grid">
            <div class="vis-box active">Img #1 • Schema</div>
            <div class="vis-box">Img #2 • Lens</div>
            <div class="vis-box">Img #3 • Alt Tag</div>
            <div class="vis-box active">Follow-Up AI</div>
          </div>
          <div class="mini-note">Signal: ${chip0}</div>
        </div>`;

    case "backlink_graph":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot green"></span><span class="diag-title">Editorial Link &amp; Authority Graph</span></div>
          <svg viewBox="0 0 340 132" class="chart-svg">
            <line x1="70" y1="35" x2="170" y2="68" stroke="#2DD4BF" stroke-width="2.5"/>
            <line x1="70" y1="100" x2="170" y2="68" stroke="#2DD4BF" stroke-width="2.5"/>
            <line x1="275" y1="34" x2="170" y2="68" stroke="#F43F5E" stroke-width="2.5"/>
            <line x1="275" y1="102" x2="170" y2="68" stroke="#2DD4BF" stroke-width="2.5"/>
            <circle cx="70" cy="35" r="22" fill="#0F292E" stroke="#2DD4BF" stroke-width="2"/>
            <text x="70" y="39" fill="#E2E8F0" font-size="11" font-weight="700" text-anchor="middle">DR 88</text>
            <circle cx="70" cy="100" r="22" fill="#0F292E" stroke="#2DD4BF" stroke-width="2"/>
            <text x="70" y="104" fill="#E2E8F0" font-size="11" font-weight="700" text-anchor="middle">PR Link</text>
            <circle cx="170" cy="68" r="30" fill="#134E4A" stroke="#fff" stroke-width="2.5"/>
            <text x="170" y="72" fill="#fff" font-size="12" font-weight="800" text-anchor="middle">HUB</text>
            <circle cx="275" cy="34" r="22" fill="#3B101B" stroke="#F43F5E" stroke-width="2"/>
            <text x="275" y="38" fill="#FFE4E6" font-size="10" font-weight="700" text-anchor="middle">Anchor</text>
            <circle cx="275" cy="102" r="22" fill="#0F292E" stroke="#2DD4BF" stroke-width="2"/>
            <text x="275" y="106" fill="#E2E8F0" font-size="10" font-weight="700" text-anchor="middle">Cluster</text>
          </svg>
          <div class="mini-note">${chip0} • ${chip1}</div>
        </div>`;

    case "ai_citations":
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot violet"></span><span class="diag-title">AI Search Citation Synthesis</span></div>
          <div class="cite-row"><span class="cite-num">[1]</span><span><strong>Google AI Overviews</strong> — Verified Entity Source</span></div>
          <div class="cite-row"><span class="cite-num">[2]</span><span><strong>ChatGPT &amp; Perplexity</strong> — ${chip0}</span></div>
          <div class="badge-grid">
            <span class="mini-pill violet">AEO Direct Answer</span>
            <span class="mini-pill">${chip1}</span>
          </div>
        </div>`;

    default:
      return `
        <div class="diag-card">
          <div class="diag-hdr"><span class="dot amber"></span><span class="diag-title">Information Gain &amp; E-E-A-T Audit</span></div>
          <div class="cite-row"><span class="cite-num">✓</span><span>Original Data &amp; Framework: <strong>${chip0}</strong></span></div>
          <div class="cite-row"><span class="cite-num">✓</span><span>Topical Depth: <strong>${chip1}</strong></span></div>
          <div class="badge-grid">
            <span class="mini-pill green">Page-1 Quality Score</span>
          </div>
        </div>`;
  }
}

export function buildTopicCoverHtml(post: CoverJobInput): string {
  const themeKey = classifyTopic(post);
  const theme = THEMES[themeKey];
  const signals = extractPostSignals(post);
  const diagramHtml = renderTopicDiagram(themeKey, theme, post, signals);

  return `<!DOCTYPE html>
<html lang="${signals.hasTamil ? "ta" : "en"}">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 675px;
    overflow: hidden;
    font-family: 'Segoe UI', 'Nirmala UI', 'Latha', system-ui, -apple-system, sans-serif;
    color: #F8FAFC;
    background: radial-gradient(circle at 82% 20%, ${theme.accentSoft}, transparent 52%),
                linear-gradient(135deg, ${theme.bgStart} 0%, ${theme.bgEnd} 100%);
    position: relative;
  }
  .grid-overlay {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .frame {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 66px 56px 56px;
    display: grid;
    grid-template-columns: 1.18fr 0.92fr;
    gap: 36px;
    align-items: center;
  }
  .left {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .eyebrow-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .cat-pill {
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    background: ${theme.accentSoft};
    border: 1px solid ${theme.accent};
    color: #FFFFFF;
  }
  .tamil-pill {
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    background: #C8102E;
    color: #FFFFFF;
  }
  .theme-label {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: ${theme.accent};
    text-transform: uppercase;
  }
  h1 {
    font-size: ${signals.hasTamil ? "36px" : "41px"};
    line-height: ${signals.hasTamil ? "1.34" : "1.16"};
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #FFFFFF;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-shadow: 0 2px 14px rgba(0,0,0,0.45);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;
  }
  .chip {
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    background: rgba(15, 23, 42, 0.72);
    border: 1px solid rgba(255,255,255,0.14);
    color: #E2E8F0;
  }
  .brand-line {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 6px;
    font-size: 14px;
    font-weight: 700;
    color: #94A3B8;
  }
  .brand-line strong { color: #FFFFFF; }
  .brand-line .red { color: #EF4444; }
  .diag-card {
    background: rgba(10, 15, 28, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-top: 3px solid ${theme.accent};
    border-radius: 20px;
    padding: 22px;
    box-shadow: 0 24px 50px rgba(0, 0, 0, 0.55);
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .diag-hdr {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .diag-title {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #CBD5E1;
  }
  .dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
  .dot.red { background: #EF4444; }
  .dot.amber { background: #F59E0B; }
  .dot.green { background: #10B981; }
  .dot.blue { background: #3B82F6; }
  .dot.violet { background: #A78BFA; }
  .flow-stack { display: flex; flex-direction: column; gap: 12px; }
  .flow-row { display: flex; align-items: center; gap: 10px; justify-content: space-between; }
  .pill {
    flex: 1;
    text-align: center;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    font-family: Consolas, monospace;
  }
  .pill.blue { background: rgba(56,189,248,0.18); color: #7DD3FC; border: 1px solid rgba(56,189,248,0.4); }
  .pill.dark { background: rgba(244,63,94,0.18); color: #FDA4AF; border: 1px solid rgba(244,63,94,0.4); }
  .pill.green { background: rgba(16,185,129,0.18); color: #6EE7B7; border: 1px solid rgba(16,185,129,0.4); }
  .pill.glow { background: ${theme.accent}; color: #09101D; }
  .arrow { color: #94A3B8; font-weight: 900; font-size: 16px; }
  .code-mini {
    background: rgba(2,6,23,0.7);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    padding: 10px 14px;
    font-size: 12px;
    color: #CBD5E1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .kpi-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .kpi {
    background: rgba(2,6,23,0.65);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
  }
  .kpi-lbl { font-size: 11px; color: #94A3B8; text-transform: uppercase; font-weight: 700; }
  .kpi-val { font-size: 24px; font-weight: 900; margin-top: 2px; }
  .chart-svg { width: 100%; height: 120px; }
  .json-box {
    background: #020617;
    border: 1px solid rgba(34,211,238,0.25);
    border-radius: 12px;
    padding: 14px;
    font-family: Consolas, monospace;
    font-size: 13px;
    line-height: 1.55;
    color: #E2E8F0;
    overflow: hidden;
  }
  .jk { color: #38BDF8; }
  .jv { color: #34D399; }
  .jb { color: #FBBF24; }
  .prod-box {
    background: rgba(2,6,23,0.72);
    border: 1px solid rgba(16,185,129,0.3);
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .prod-top { display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; }
  .stars { color: #FBBF24; }
  .stock { color: #34D399; }
  .prod-name { font-size: 16px; font-weight: 800; color: #FFFFFF; }
  .prod-meta { font-size: 12px; color: #94A3B8; font-family: Consolas, monospace; }
  .gauges { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 8px 0; }
  .gauge { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #CBD5E1; }
  .ring {
    width: 82px;
    height: 82px;
    border-radius: 50%;
    border: 5px solid #22C55E;
    background: rgba(34,197,94,0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 900;
    color: #FFFFFF;
  }
  .vis-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .vis-box {
    padding: 18px 12px;
    border-radius: 12px;
    text-align: center;
    font-size: 13px;
    font-weight: 700;
    background: rgba(2,6,23,0.7);
    border: 1px solid rgba(255,255,255,0.14);
    color: #CBD5E1;
  }
  .vis-box.active { border-color: #FB7185; background: rgba(251,113,133,0.15); color: #FFE4E6; }
  .cite-row {
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(2,6,23,0.7);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 10px;
    padding: 11px 14px;
    font-size: 13px;
    color: #E2E8F0;
  }
  .cite-num {
    padding: 3px 8px;
    border-radius: 6px;
    background: ${theme.accentSoft};
    color: ${theme.accent};
    font-weight: 800;
    font-family: Consolas, monospace;
  }
  .badge-grid { display: flex; flex-wrap: wrap; gap: 7px; }
  .mini-pill {
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    background: rgba(255,255,255,0.08);
    color: #E2E8F0;
  }
  .mini-pill.red { background: rgba(244,63,94,0.22); color: #FDA4AF; }
  .mini-pill.cyan { background: rgba(34,211,238,0.2); color: #67E8F9; }
  .mini-pill.green { background: rgba(16,185,129,0.2); color: #6EE7B7; }
  .mini-pill.violet { background: rgba(167,139,250,0.22); color: #DDD6FE; }
  .mini-note { font-size: 12px; color: #94A3B8; font-weight: 600; }
</style>
</head>
<body>
  <div class="grid-overlay"></div>
  <div class="frame">
    <div class="left">
      <div class="eyebrow-row">
        <span class="cat-pill">${escapeHtml(post.category.name)}</span>
        ${signals.hasTamil ? `<span class="tamil-pill">தமிழ் SEO</span>` : ""}
        <span class="theme-label">${theme.badgeText}</span>
      </div>
      <h1>${escapeHtml(signals.shortTitle)}</h1>
      <div class="chips">
        ${signals.chips.map((c) => `<span class="chip">${escapeHtml(c)}</span>`).join("")}
      </div>
      <div class="brand-line">
        <span><strong>SEO <span class="red">Newsroom.</span></strong></span>
        <span>•</span>
        <span>${post.type === "NEWS" ? "Breaking Search Report" : "Technical Playbook"}</span>
      </div>
    </div>
    ${diagramHtml}
  </div>
</body>
</html>`;
}

function findBrowserExecutable(): string | null {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 9222;
      srv.close(() => resolve(port));
    });
  });
}

export async function renderTopicCoversWithChrome(
  posts: CoverJobInput[],
  outputDir: string
): Promise<Map<string, string>> {
  const resultMap = new Map<string, string>();
  if (posts.length === 0) return resultMap;

  fs.mkdirSync(outputDir, { recursive: true });
  const browserExe = findBrowserExecutable();
  if (!browserExe) {
    throw new Error("Chrome or Edge executable not found for headless cover rendering.");
  }

  const port = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "seo-cover-cdp-"));
  const proc = spawn(
    browserExe,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "--window-size=1200,675",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  try {
    let wsUrl = "";
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`);
        const pages = (await res.json()) as { type: string; webSocketDebuggerUrl?: string }[];
        const target = pages.find((p) => p.type === "page" && p.webSocketDebuggerUrl);
        if (target?.webSocketDebuggerUrl) {
          wsUrl = target.webSocketDebuggerUrl;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }

    if (!wsUrl) {
      throw new Error("Failed to connect to headless Chrome CDP.");
    }

    const ws = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener("open", () => resolve());
      ws.addEventListener("error", (e) => reject(e));
    });

    let nextId = 1;
    const sendCdp = (method: string, params: Record<string, unknown> = {}): Promise<any> =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        const onMsg = (ev: MessageEvent) => {
          const payload = JSON.parse(String(ev.data));
          if (payload.id === id) {
            ws.removeEventListener("message", onMsg);
            if (payload.error) reject(new Error(payload.error.message));
            else resolve(payload.result);
          }
        };
        ws.addEventListener("message", onMsg);
        ws.send(JSON.stringify({ id, method, params }));
      });

    await sendCdp("Page.enable");
    await sendCdp("Emulation.setDeviceMetricsOverride", {
      width: 1200,
      height: 675,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const frameTree = await sendCdp("Page.getFrameTree");
    const frameId = frameTree.frameTree.frame.id;

    for (const post of posts) {
      const html = buildTopicCoverHtml(post);
      await sendCdp("Page.setDocumentContent", { frameId, html });
      await new Promise((r) => setTimeout(r, 40));
      const shot = await sendCdp("Page.captureScreenshot", {
        format: "jpeg",
        quality: 92,
      });
      const rawSafe = post.slug.replace(/[^a-z0-9-]/gi, "-");
      const safeSlug = rawSafe.length > 90 ? `${rawSafe.slice(0, 82)}-${post.id.slice(-6)}` : rawSafe;
      const fileName = `${safeSlug}-cover.jpg`;
      const absPath = path.join(outputDir, fileName);
      fs.writeFileSync(absPath, Buffer.from(shot.data, "base64"));
      resultMap.set(post.id, `/images/posts/${fileName}`);
    }

    ws.close();
    return resultMap;
  } finally {
    try {
      proc.kill("SIGKILL");
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}
