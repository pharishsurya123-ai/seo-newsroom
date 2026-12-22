# SEO Newsroom (`seonewsroom.in`) — Laptop Migration & Agent Handoff Guide

> **For Antigravity Agent on New Laptop:** Read this file first whenever continuing work on `seo-newsroom`. It summarizes the production architecture, recently shipped features, real-data rules, and deploy pipeline verified through **December 2026**.

---

## 1. Project & Deployment Identity

- **Live Website:** `https://seonewsroom.in`
- **Framework:** Next.js `14.2.18` (App Router), React `18.3.1`, TypeScript `^5.6.3`, Tailwind CSS, Prisma `^5.21.1`, Recharts `^2.13.0`, Cheerio `^1.0.0`, Sharp `^0.35.6`
- **Vercel Project:** `seo-newsroom` (`prj_FqkzPmkwXXY5PkwQTPcWwura4rkj`, org `team_4ErXSm7zAAq6fZYcQDBFtUOS`, region `sin1`)
- **Cron (`vercel.json`):** `/api/admin/ai/auto-publisher?count=5` scheduled daily at `30 12 * * *` (UTC)
- **Latest Production Deploy (Verified):** `dpl_CKYubFALehbkzJXFYdRrp1qTB534` (`https://seonewsroom.in`)

---

## 2. Quick Setup & 2-Laptop Sync Workflow

### Daily 2-Laptop Switch (Own Laptop <-> Office Laptop)
1. **Before starting work on either laptop:** Run the built-in sync helper:
   ```powershell
   npm run sync
   ```
   *(Safely checks for uncommitted work, pulls `origin/main`, runs `npm install` + `prisma generate`, checks `.env`, and verifies `tsc --noEmit`.)*
2. **When finishing work on either laptop:** Commit and push your changes so the other laptop stays in sync:
   ```powershell
   git add -A
   git commit -m "your message"
   git push origin main
   ```

### First-Time Setup on a New Laptop
1. Clone from GitHub (or use GitHub Desktop), then open terminal inside `seo-newsroom`:
   ```powershell
   npm install
   npx prisma generate
   ```
2. **Environment Variables:** Ensure `.env` exists locally (never commit `.env` to GitHub). Required keys used in `.env`:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`
   - `NEXT_PUBLIC_APP_URL`
   - `GROQ_API_KEY` *(Required in Vercel Production too — auto-publisher sends an email alert to `ADMIN_NOTIFICATION_EMAIL` if any cron run fails or publishes 0 posts)*
   - `ADMIN_NOTIFICATION_EMAIL`
   - `SMTP_USER`
   - `SMTP_PASS`
   *(Tip: On Vercel, once logged in via `npx vercel login` and linked with `npx vercel link`, run `npx vercel env pull .env` — note that Vercel `Secret` env vars are hidden from CLI pull and must be configured in Vercel Dashboard if rotated.)*
3. **Typecheck Before Every Deploy:**
   ```powershell
   .\node_modules\.bin\tsc.cmd --noEmit
   ```
4. **Deploy to Production:**
   ```powershell
   npx.cmd vercel --prod --yes
   ```

---

## 3. Core Rules & User Preferences

- **Language:** User prefers friendly **Tanglish** explanations with exact verified file links and live checks.
- **100% Real-Data Policy (Strict):** Never fabricate or hardcode dummy metrics, search volumes, DA scores, or fake traffic charts in SEO tools. Every metric and Recharts graph must derive strictly from live crawls, HTTP/DNS responses, or public/user-configured APIs (Tranco, IANA RDAP, Wikipedia/HN/SO, Google/YouTube/DDG Autocomplete, Keywords Everywhere / DataForSEO if configured, Groq).
- **Homepage Tools Count:** Keep **3 featured tool cards** on the landing page (`src/app/(public)/page.tsx`) linking to the full tools hub (`/tools`).
- **Header Mega Menu:** `src/components/public/Navbar.tsx` uses a 3-column mega menu listing the `36 Free Tools` cleanly without viewport overflow.
- **Blog Sidebar & Internal Links:** `src/components/public/TableOfContents.tsx` uses clean right-rail alignment; `src/components/public/TopicClusterBox.tsx` + `src/lib/topic-clusters.ts` maintain hub-and-spoke internal linking (zero orphan articles / zero broken internal links).

---

## 4. Major Features & Key Files

### A. 36 Free Real-Data SEO Tools (`src/lib/tools-catalog.ts`)
- **Hub & Dynamic Routes:** `src/components/tools/ToolsHubClient.tsx`, `/tools`, `/tools/[slug]`, `/audit`, `/sitemap.ts`
- **Semrush-Style Interactive Recharts Visualizations:**
  - `src/components/tools/SemrushStyleCharts.tsx` — Recharts `AreaChart`, `BarChart`, `PieChart` wired into:
    - `/tools/domain-authority-checker` & `/tools/backlink-checker` (`AuthorityAndBacklinksTool.tsx` + `api/tools/authority-backlinks/route.ts` — Tranco 30d history, IANA RDAP age, Wikipedia/HN/SO citations, live backlink crawler)
    - `/tools/keyword-research` (`KeywordResearchTool.tsx` + `api/tools/keyword-research/route.ts` — Google + YouTube + DuckDuckGo autocomplete mining + optional GKP APIs)
    - `/tools/broken-link-checker` (`BrokenLinkCheckerTool.tsx` + `api/tools/broken-links/route.ts`)
    - `/tools/redirect-checker` (`RedirectCheckerTool.tsx` + `api/tools/redirect-checker/route.ts`)
    - `/tools/keyword-density` (`KeywordDensityTool.tsx`)
- **Semrush-Grade Site Audit (`/audit` & `/tools/seo-checker`):**
  - `src/components/tools/ComprehensiveSiteAudit.tsx` + `src/components/tools/AuditVisuals3D.tsx` + `src/lib/seo-crawler.ts` (`POST /api/tools/audit`)
  - Includes auto-run on mount, Passed/Warning/Critical `PieChart` Donut, 10-Pillar Stacked Issues `BarChart`, 6 Live Crawl Telemetry Cards, Internal vs External Link Split `PieChart`, Extracted Page Keywords `BarChart`, 10-Area Coverage `RadarChart`, 3D Device & SERP Preview, Priority Fix Matrix, and PDF/HTML/Word/Markdown/JSON exports (`AuditPrintDossier.tsx`, `AuditReportExporter.ts`).

### B. Automated Publishing, Indexing & Tracking
- **Auto-Publisher & Trends:** `src/lib/live-trends-publisher.ts`, `src/lib/seo-trends.ts`, `src/lib/groq-generator.ts`, `src/lib/topic-cover-generator.ts`
- **Automated URL Indexing:** `src/lib/indexing.ts`
- **Analytics / Pixel / Ads:** Meta Pixel ID `1166331616465703`, Google AdSense (`ca-pub-9757616826035837`), and Google Tag (`GTM-5T8MN66N`) integrated in `src/app/layout.tsx` `<head>`
- **IST Festival Mascot:** `src/components/public/FestivalMascot.tsx` + `src/lib/festivals.ts` (automatically renders seasonal overlays/animations by IST calendar date without manual edits)

### C. Blog & Topic Clusters
- `src/lib/post-queries.ts`, `src/lib/topic-clusters.ts`, `src/lib/schema.ts`, `src/lib/seo-format.ts`
- `src/components/public/TopicClusterBox.tsx`, `src/components/public/TableOfContents.tsx`, `src/components/public/Footer.tsx`

---

## 5. First Prompt to Use on Your New Laptop

After opening `seo-newsroom` as your workspace in Antigravity on your new laptop, send:

> `Read HANDOFF.md in the workspace root so you know our complete seonewsroom.in project history, then check .\node_modules\.bin\tsc.cmd --noEmit and wait for my next task.`
