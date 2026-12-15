# SEO Newsroom — Professional Search Engine Journal & Admin Dashboard

**SEO Newsroom** is a full-stack, production-grade news and blog publication covering everything in Search Engine Optimization: Google Core Updates, Technical SEO, AI Search / AEO / GEO, Content & On-Page, SEO Tools, Case Studies, and a dedicated native Tamil section. It features an interactive public site with working SEO diagnostic tools, plus a secured, role-based Admin Editorial Dashboard.

---

## ⚡ Tech Stack

- **Framework**: Next.js 14+ (App Router, React 18, TypeScript Strict Mode)
- **Styling**: Tailwind CSS with custom editorial brand tokens and dark mode
- **Animations**: Framer Motion (page transitions, tickers, counters, modals, progress bars)
- **Database & ORM**: SQLite with Prisma ORM (designed Postgres-compatible)
- **Authentication**: NextAuth.js v4 credentials provider with role-based access control (Admin, Editor, Author)
- **Visualizations**: Recharts for readership telemetry and category distribution
- **Rich Text Editor**: Tiptap with typography extensions
- **Validation & Security**: Zod schemas on all API routes, Cheerio crawler with strict SSRF private IP protection

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ or v20+ / v24+
- **npm** or **pnpm** / **yarn**

### 2. Installation
```bash
# Clone or navigate into the project directory
cd seo-newsroom

# Install dependencies
npm install
```

### 3. Environment Setup
Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```
Default `.env` contents:
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="seonewsroom-secret-jwt-key-2026-production"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Database Setup & Seeding
```bash
# Push schema to SQLite
npx prisma db push

# Seed 25 realistic articles, Google update timelines, users, comments & analytics
npm run db:seed
```

### 5. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔑 Default Admin Credentials

- **URL**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Email**: `admin@seonewsroom.com`
- **Password**: `Admin@123456`
- **Role**: `ADMIN` (Full administrative governance)

*Editor Account:* `sarah.connor@seonewsroom.com` / `Author@123456`  
*Tamil Desk Author:* `rajesh.kumar@seonewsroom.com` / `Author@123456`  
*AI Search Author:* `elena.rostova@seonewsroom.com` / `Author@123456`  

---

## 🗺️ Project & Route Architecture

### Public Publication
- `/` — Homepage: masthead, live breaking marquee ticker (pauses on hover), hero lead story, 4 top stories, animated statistics counters, latest news grid with category filter chips & load more, "From the Blog" thought leadership section, Google Update Tracker teaser, newsletter signup.
- `/news` — News listing with category filter chips, sorting (latest vs. long reads), results count.
- `/blog` — Blog listing with tag filters, live search within blog, and pagination.
- `/category/[slug]` — Category landing pages (`google-updates`, `technical-seo`, `ai-search`, `content-on-page`, `tools`, `case-studies`, `blog`, `tamil`).
- `/tag/[slug]` — Tag archive pages.
- `/news/[slug]` & `/blog/[slug]` — Article view: sticky reading progress bar, auto Table of Contents with active-section tracking, author bio box, share buttons with clipboard toast, bookmark button, related articles, comments section with working moderation submission, next/prev navigation, JSON-LD `NewsArticle`/`BlogPosting` schema.
- `/updates` — Google Update Tracker: interactive timeline with year and type filters, status pills (Rolling out / Completed), and expandable forensic breakdowns.
- `/tools` — SEO Tools Hub with 7 working utilities:
  1. `/tools/seo-checker` — Live server-side crawler & page auditor (SSRF safe, scored 0-100 gauge, exportable PDF report).
  2. `/tools/meta-tag-length` — Title & description character & pixel length counter with desktop/mobile Google preview.
  3. `/tools/serp-preview` — SERP simulator with star ratings, timestamps, and sitelinks.
  4. `/tools/keyword-density` — 1-word, 2-word, and 3-word n-gram frequency calculator with stopword filter.
  5. `/tools/slug-generator` — Clean permalink slugifier with one-click copy.
  6. `/tools/robots-txt-validator` — Directives syntax validator & crawler path test simulator.
  7. `/tools/utm-builder` — Campaign UTM parameter builder for GA4.
- `/search` — Archive search with live query suggestions and `Cmd/Ctrl+K` command palette overlay.
- `/tamil` — Tamil language section with Noto Sans Tamil typography support.
- `/authors` & `/authors/[slug]` — Editorial staff profiles and authored dispatches.
- `/about` — Editorial mission, masthead, journalistic ethics, and methodology.
- `/contact` — Working contact form saving to database.
- `/write-for-us` — Contributor pitch submission form saving to database.
- `/saved` — Personal bookmarked reading list stored in client `localStorage`.
- `/newsletter/confirmed` — Confetti celebration confirmation page.
- `/feed.xml` — Dynamic RSS 2.0 XML feed.
- `/sitemap.xml` — Dynamic XML sitemap of all routes and articles.
- `/robots.txt` — Standard crawler directives.

### Admin Dashboard (`/admin`)
- `/admin` (Overview) — Animated stat cards, 30-day views line chart, category distribution donut chart, top performing articles table, recent activity feed.
- `/admin/posts` — Posts data table with search, format/category/status filters, bulk publish/unpublish/delete, row actions (edit, duplicate, preview, delete).
- `/admin/posts/new` & `[id]/edit` — Full Tiptap rich text editor, auto slug generator, featured image upload with preview, tag management, breaking/featured toggles, live SERP preview with character counters.
- `/admin/categories` — Editorial desk category manager (colors, ordering, post counts).
- `/admin/tags` — Topic tags manager.
- `/admin/media` — Media library with multi-image upload, URL copying, and alt text editing.
- `/admin/comments` — Moderation queue (approve, mark spam, staff reply, delete).
- `/admin/subscribers` — Subscriber manager with CSV export, CSV import, and simulated test newsletter broadcast.
- `/admin/updates` — Google Update Tracker CRUD manager.
- `/admin/tools` — Tool status manager (toggle active/inactive, view execution telemetry).
- `/admin/messages` — Inbox for contact inquiries and contributor pitches.
- `/admin/users` — Staff credentials and role permissions (Admin, Editor, Author).
- `/admin/analytics` — 30-day readership telemetry, device breakdown (desktop, mobile, tablet), top referrers, and CSV export.
- `/admin/settings` — Site name, tagline, breaking marquee ticker text, theme accent color picker, and maintenance mode.
- `/admin/activity` — System audit log.
