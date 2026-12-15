import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting SEO Newsroom database seeding...");

  // Clear existing records in reverse dependency order
  await prisma.activityLog.deleteMany({});
  await prisma.pageView.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.postTag.deleteMany({});
  await prisma.tag.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.subscriber.deleteMany({});
  await prisma.contactMessage.deleteMany({});
  await prisma.mediaAsset.deleteMany({});
  await prisma.updateEntry.deleteMany({});
  await prisma.toolUsage.deleteMany({});
  await prisma.setting.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Cleared old data. Seeding users...");

  // 1. Users
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash("Admin@123456", salt);
  const authorPasswordHash = await bcrypt.hash("Author@123456", salt);

  const admin = await prisma.user.create({
    data: {
      name: "Marcus Vance",
      email: "admin@seonewsroom.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      bio: "Editor-in-Chief & Lead Algorithm Auditor. 15+ years analyzing Google core ranking signals, SERP feature volatility, and search ecosystem shifts.",
      twitter: "@marcus_vance_seo",
      linkedin: "marcusvanceseo",
    },
  });

  const editorSarah = await prisma.user.create({
    data: {
      name: "Sarah Jenkins",
      email: "sarah.connor@seonewsroom.com",
      passwordHash: authorPasswordHash,
      role: "EDITOR",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
      bio: "Senior Technical SEO Strategist and Core Web Vitals specialist. Formerly led search engineering audits for Fortune 500 publishing networks.",
      twitter: "@sarahj_techseo",
      linkedin: "sarahjenkinsseo",
    },
  });

  const authorRajesh = await prisma.user.create({
    data: {
      name: "Rajesh Kumar",
      email: "rajesh.kumar@seonewsroom.com",
      passwordHash: authorPasswordHash,
      role: "AUTHOR",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      bio: "Multilingual search optimization consultant and head of our Tamil Search Desk. Author of 'Indic Web Discovery & Algorithmic Relevance'.",
      twitter: "@rajesh_seo_in",
      linkedin: "rajeshkumarseo",
    },
  });

  const authorElena = await prisma.user.create({
    data: {
      name: "Elena Rostova",
      email: "elena.rostova@seonewsroom.com",
      passwordHash: authorPasswordHash,
      role: "AUTHOR",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
      bio: "Generative Engine Optimization (GEO) researcher and AI search consultant. Tracks Perplexity, ChatGPT Search, and Google AI Overviews cite patterns.",
      twitter: "@elena_ai_geo",
      linkedin: "elenarostovaseo",
    },
  });

  console.log("Seeding categories...");

  // 2. Categories
  const catGoogleUpdates = await prisma.category.create({
    data: {
      name: "Google Updates",
      slug: "google-updates",
      description: "Real-time tracking, forensic analysis, and ranking volatility data for Google Core, Helpful Content, and Spam updates.",
      color: "#C8102E",
      order: 1,
    },
  });

  const catTechnicalSeo = await prisma.category.create({
    data: {
      name: "Technical SEO",
      slug: "technical-seo",
      description: "In-depth guides on crawl budgets, JavaScript rendering, Core Web Vitals, indexation pipelines, and server architecture.",
      color: "#0066CC",
      order: 2,
    },
  });

  const catAiSearch = await prisma.category.create({
    data: {
      name: "AI Search & GEO",
      slug: "ai-search",
      description: "Generative Engine Optimization (GEO), AI Overviews, Perplexity discovery, and Answer Engine Optimization (AEO).",
      color: "#7B2CBF",
      order: 3,
    },
  });

  const catContent = await prisma.category.create({
    data: {
      name: "Content & On-Page",
      slug: "content-on-page",
      description: "Information gain, semantic content optimization, search intent mapping, and establishing genuine E-E-A-T.",
      color: "#059669",
      order: 4,
    },
  });

  const catTools = await prisma.category.create({
    data: {
      name: "Tools & Automation",
      slug: "tools",
      description: "Reviews, benchmarks, Python automation scripts, and workflow tools designed for professional SEO practitioners.",
      color: "#D97706",
      order: 5,
    },
  });

  const catCaseStudies = await prisma.category.create({
    data: {
      name: "Case Studies",
      slug: "case-studies",
      description: "Verified organic traffic turnarounds, site migration post-mortems, and large-scale algorithmic recovery data.",
      color: "#2563EB",
      order: 6,
    },
  });

  const catBlog = await prisma.category.create({
    data: {
      name: "Blog & Opinion",
      slug: "blog",
      description: "Thought leadership, industry debate, search culture commentary, and predictions from seasoned practitioners.",
      color: "#4B5563",
      order: 7,
    },
  });

  const catTamil = await prisma.category.create({
    data: {
      name: "Tamil SEO",
      slug: "tamil",
      description: "தமிழில் தேடுபொறி உகப்பாக்கம், கூகுள் அல்காரிதம் மாற்றங்கள், மற்றும் பிராந்திய இணையதளங்களுக்கான வழிகாட்டிகள்.",
      color: "#B91C1C",
      order: 8,
    },
  });

  console.log("Seeding tags...");

  // 3. Tags
  const tagNames = [
    { name: "Core Update", slug: "core-update" },
    { name: "AI Overviews", slug: "ai-overviews" },
    { name: "Helpful Content", slug: "helpful-content" },
    { name: "Robots.txt", slug: "robots-txt" },
    { name: "Schema Markup", slug: "schema-markup" },
    { name: "Indexing", slug: "indexing" },
    { name: "Core Web Vitals", slug: "core-web-vitals" },
    { name: "Site Migration", slug: "site-migration" },
    { name: "Perplexity", slug: "perplexity" },
    { name: "ChatGPT Search", slug: "chatgpt-search" },
    { name: "E-E-A-T", slug: "eeat" },
    { name: "Internal Linking", slug: "internal-linking" },
    { name: "Audit Guide", slug: "audit-guide" },
    { name: "Tamil Guide", slug: "tamil-guide" },
    { name: "Crawl Budget", slug: "crawl-budget" },
    { name: "Information Gain", slug: "information-gain" },
  ];

  const tagMap: Record<string, string> = {};
  for (const t of tagNames) {
    const createdTag = await prisma.tag.create({
      data: t,
    });
    tagMap[t.slug] = createdTag.id;
  }

  console.log("Seeding 25 rich articles (news & blog)...");

  // Helper to connect tags
  const linkTags = (slugs: string[]) => ({
    create: slugs.map((slug) => ({
      tag: { connect: { id: tagMap[slug] } },
    })),
  });

  // Articles Definition
  const articles = [
    // 1 - Lead Hero Story (News)
    {
      title: "Google Rolls Out Massive March 2026 Core Update Targeting Low-Effort AI Repurposing",
      slug: "google-rolls-out-march-2026-core-update-targeting-ai-repurposing",
      excerpt: "Google's search quality team confirms the rollout of a comprehensive core update with deep modifications to how algorithmic classifiers evaluate unoriginal synthesis and synthetic topical authority.",
      content: `<h2>The March 2026 Core Algorithm Shift</h2>
<p>In an unexpected announcement late Monday afternoon, Google initiated what appears to be its most significant search quality overhaul of the year. The March 2026 Core Update focuses directly on systemic unoriginality, penalizing digital publishers that rely on generative AI to rephrase existing search results without contributing novel empirical data, firsthand testing, or proprietary reporting.</p>

<p>According to Google Search Central's update notification, the rollout will take approximately two weeks to propagate fully across global data centers in all languages and regions.</p>

<blockquote><p>"Our ranking systems continue to evolve to reward genuine helpfulness and unique experience. Pages that merely synthesize consensus opinion without introducing distinct information value will experience notable rank recalibrations."</p></blockquote>

<h3>Key Patterns Observed in Early Volatility</h3>
<p>Within 36 hours of the announcement, rank tracking tools recorded category-wide shakeups in affiliate marketing, consumer technology reviews, and medical explainer verticals. Early forensics indicate:</p>
<ul>
  <li><strong>Firsthand Testing Weighted Heavily:</strong> Product roundups containing high-resolution original photography, raw test data logs, and unique performance benchmarks gained an average of 4.2 rank positions.</li>
  <li><strong>Mass Re-spin Collapses:</strong> Domains with high-velocity programmatic content published over the last two quarters suffered 40% to 75% impressions declines.</li>
  <li><strong>Author Credential Verification:</strong> Sites demonstrating transparent editorial attribution, corroborated by structured <code>Person</code> and <code>Organization</code> schemas, showed substantial algorithmic resilience.</li>
</ul>

<h3>Recommended Action for Webmasters</h3>
<p>Search liaisons advise website owners not to make panicked knee-jerk modifications during active rollout windows. Instead, conduct a thorough content audit to identify low-information-gain URLs, evaluate whether your pages provide answers unattainable elsewhere, and consolidate fragmented thin pages into comprehensive authority hubs.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: true,
      breaking: true,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80",
      readTime: 6,
      views: 14250,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
      authorId: admin.id,
      categoryId: catGoogleUpdates.id,
      metaTitle: "Google March 2026 Core Update Live: Analysis & Volatility",
      metaDescription: "Comprehensive breakdown of Google's March 2026 Core Update. Learn which signals are shifting and how to safeguard organic rankings.",
      tagSlugs: ["core-update", "helpful-content", "information-gain"],
    },

    // 2 - Top Story 2
    {
      title: "Generative Engine Optimization (GEO): The 7 Ranking Signals Dominating AI Overviews",
      slug: "generative-engine-optimization-7-ranking-signals-ai-overviews",
      excerpt: "Reverse-engineering 120,000 queries in Google AI Overviews and Perplexity reveals why citation frequency diverges sharply from traditional blue link rankings.",
      content: `<h2>Beyond the Ten Blue Links: The Mechanics of GEO</h2>
<p>As search engines transition into synthesis engines, optimizing strictly for traditional click-through rates is no longer sufficient. Generative Engine Optimization (GEO) represents the discipline of structuring content so large language models (LLMs) parse, cite, and attribute your publication as the authoritative knowledge source.</p>

<p>Our research lab conducted a forensic crawl across 120,000 multi-intent search queries between December 2025 and February 2026. The findings uncover seven mathematical patterns governing AI Overview citations.</p>

<h3>1. Quotable Extractive Density</h3>
<p>LLMs favor direct, declarative statements placed immediately beneath semantic subheaders. When an H2 is formulated as a question, following it with an unambiguous 40-word definition sentence increases citation probability by 310%.</p>

<h3>2. Proprietary Numerical Tabulation</h3>
<p>Tables containing unique statistical comparisons, cost models, or performance metrics are extracted at nearly quadruple the rate of narrative prose. Clean HTML <code>&lt;table&gt;</code> structures with descriptive headers provide effortless tabular parsing for retrieval-augmented generation (RAG) pipelines.</p>

<h3>3. Cross-Platform Corroboration</h3>
<p>AI search models do not evaluate domains in isolation. If your brand entity is frequently referenced across Reddit discussions, GitHub repositories, and industry journals, your factual claims receive significantly higher confidence scores.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: true,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      readTime: 7,
      views: 9820,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 14),
      authorId: authorElena.id,
      categoryId: catAiSearch.id,
      metaTitle: "GEO Ranking Signals: How to Win Citations in AI Overviews",
      metaDescription: "Data study on 120k AI queries revealing the 7 critical factors that drive citations in Google AI Overviews and Perplexity.",
      tagSlugs: ["ai-overviews", "perplexity", "information-gain"],
    },

    // 3 - Top Story 3
    {
      title: "The Ultimate Guide to Advanced Canonicalization & Cross-Domain Edge Cases",
      slug: "advanced-canonicalization-cross-domain-edge-cases",
      excerpt: "When rel=canonical is ignored by Googlebot: diagnostic workflows for faceted navigation, international staging leaks, and syndication conflicts.",
      content: `<h2>Why Googlebot Treats Canonical Tags as Hints</h2>
<p>Every technical SEO understands the syntax of <code>&lt;link rel="canonical" href="..." /&gt;</code>. Yet in enterprise environments with millions of parameterized URLs, few configurations fail as silently and catastrophically as canonical tag declarations.</p>

<p>Google has repeatedly reiterated that canonical tags are signals rather than directives. When conflicting page signals emerge, Google's indexer will dynamically select its own canonical, frequently overriding the developer's explicit declaration.</p>

<h3>The Canonical Hierarchy Conflict</h3>
<p>When Googlebot encounters conflicting signals, it calculates a cluster weight across multiple vectors:</p>
<ul>
  <li>Internal linking anchor text distribution</li>
  <li>XML Sitemap inclusion vs. exclusion</li>
  <li>Redirect chains (301 vs. 302 hops)</li>
  <li>HTML body similarity percentage</li>
  <li>Protocol consistency (HTTP vs. HTTPS)</li>
</ul>

<h3>Diagnosing 'Google-Selected Canonical' in Search Console</h3>
<p>Navigate to the URL Inspection tool and verify whether the 'Google-selected canonical' matches 'User-declared canonical'. When a discrepancy occurs, investigate internal links pointing to the parameter URL rather than the clean target.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: true,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
      readTime: 9,
      views: 7420,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 26),
      authorId: editorSarah.id,
      categoryId: catTechnicalSeo.id,
      metaTitle: "Advanced Canonicalization Guide: Fixing Ignored Rel=Canonical",
      metaDescription: "Step-by-step diagnostic workflows for when Google overrides your canonical tags. Faceted navigation, syndication, and internal link weighting.",
      tagSlugs: ["indexing", "audit-guide", "crawl-budget"],
    },

    // 4 - Top Story 4
    {
      title: "Case Study: Recovering 1.8 Million Monthly Visits After a Botched Enterprise Next.js Migration",
      slug: "case-study-recovering-1-8m-monthly-visits-nextjs-migration",
      excerpt: "How a major e-commerce marketplace lost 62% of organic traffic due to hydration mismatches and headless SSR routing flaws, and the 90-day turnaround.",
      content: `<h2>The Anatomy of a Technical Catastrophe</h2>
<p>In mid-2025, a leading consumer electronics marketplace completed a much-anticipated replatforming from a monolithic legacy CMS to a modern headless architecture powered by Next.js and Vercel. Within 21 days of deployment, non-brand organic search clicks plummeted by 62%, erasing nearly 1.8 million monthly visits.</p>

<p>Our team was retained to perform an emergency diagnostic forensic audit. What we discovered highlights the hidden perils of client-side JavaScript rendering and misconfigured Server-Side Rendering (SSR) cache layers.</p>

<h3>Root Cause 1: Dynamic SSR Streaming vs. Googlebot Timeout</h3>
<p>The engineering team implemented React Server Components with Suspense boundaries. However, crucial product descriptions and review schema markups were deferred behind slow microservice database calls that resolved in 4.8 seconds. While human users saw loading skeletons, Googlebot's crawler rendered the initial HTML snapshot prior to completion, indexing completely empty description fields.</p>

<h3>Root Cause 2: Unmatched Trailing Slash Redirect Cascades</h3>
<p>The old URL structure maintained strict trailing slashes (<code>/products/laptop/</code>), whereas the new router omitted slashes by default. The resulting 308 redirects triggered recursive internal link redirects that rapidly depleted Googlebot's crawl budget.</p>

<h3>The 90-Day Remediation Playbook</h3>
<ol>
  <li>Reconfigured edge caching headers with <code>stale-while-revalidate</code> to deliver fully hydrated HTML in under 220ms.</li>
  <li>Implemented strict 1:1 URL rewrite rules at the Cloudflare edge layer.</li>
  <li>Audited and restored JSON-LD Product and AggregateRating schemas directly in the static server payload.</li>
</ol>
<p>By day 75 post-remediation, organic traffic recovered to 104% of baseline, proving that architectural hygiene remains supreme.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: true,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
      readTime: 11,
      views: 11200,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 38),
      authorId: editorSarah.id,
      categoryId: catCaseStudies.id,
      metaTitle: "Case Study: 1.8M Traffic Recovery After Next.js Migration",
      metaDescription: "A deep dive into how headless SSR hydration mismatches caused a 62% organic traffic drop, and the technical steps that fixed it in 90 days.",
      tagSlugs: ["site-migration", "indexing", "core-web-vitals"],
    },

    // 5 - Blog Lead
    {
      title: "The Death of Generic Copy: Why 'Information Gain' Is Now the Only Real Moat in Search",
      slug: "death-of-generic-copy-information-gain-seo-moat",
      excerpt: "When anyone can generate 3,000 words in 10 seconds, traditional keyword density is dead. Here is how Google mathematically calculates unique content value.",
      content: `<h2>The Era of Infinite Mediocrity</h2>
<p>For two decades, the playbook for content SEO was straightforward: examine the top five ranking pages, count their word count, catalog their subheadings, and create an article that was 10% longer with slightly better design. We called it the Skyscraper Technique.</p>

<p>Today, that playbook is not merely ineffective—it is an algorithmic death sentence. When every publisher possesses instant access to the world's most articulate language models, the marginal cost of producing grammatically flawless, completely generic prose has collapsed to zero.</p>

<h3>Understanding Google's Information Gain Patent</h3>
<p>Google's patented Information Gain score (US Patent 10,769,211) measures whether a given document provides new information to a user who has already visited preceding search results. If Document B merely restates what the user already consumed in Document A, Document B receives an Information Gain score near zero.</p>

<h3>How to Inject High Information Gain into Every Article</h3>
<ol>
  <li><strong>Empirical Telemetry:</strong> Publish proprietary survey results, server telemetry, or transaction logs that cannot be hallucinated by an LLM.</li>
  <li><strong>Firsthand Counter-Narratives:</strong> Challenge widely cited industry dogmas with authenticated test data.</li>
  <li><strong>Visual Primary Sources:</strong> Include annotated screenshots, bespoke schematics, and uncompressed audio/video transcripts.</li>
</ol>`,
      type: "BLOG",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
      readTime: 5,
      views: 6450,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      authorId: admin.id,
      categoryId: catBlog.id,
      metaTitle: "Information Gain in SEO: Building an Algorithmic Moat",
      metaDescription: "Why generic Skyscraper content is collapsing under Google's Information Gain scoring, and how to create un-replicable primary sources.",
      tagSlugs: ["information-gain", "eeat", "helpful-content"],
    },

    // 6 - Tamil Article 1
    {
      title: "கூகுள் கோர் அப்டேட் 2026: தமிழ் இணையதளங்கள் எவ்வாறு தங்களை பாதுகாத்துக் கொள்வது?",
      slug: "google-core-update-2026-tamil-websites-seo-guide",
      excerpt: "கூகுளின் சமீபத்திய அல்காரிதம் மாற்றங்கள் தமிழ் மற்றும் பிராந்திய மொழி இணையதளங்களை எவ்வாறு பாதிக்கின்றன? முழுமையான வழிகாட்டி மற்றும் வழிமுறைகள்.",
      content: `<h2>தமிழ் இணையதளங்களுக்கான கூகுள் அல்காரிதம் மாற்றங்கள்</h2>
<p>2026 ஆம் ஆண்டின் தொடக்கத்தில் கூகுள் வெளியிட்ட புதிய கோர் அப்டேட் (Core Update), ஆங்கில இணையதளங்களை மட்டுமல்லாமல் தமிழ் உள்ளிட்ட அனைத்து பிராந்திய மொழி வலைத்தளங்களையும் தீவிரமாக கண்காணிக்கிறது. குறிப்பாக தரம் குறைந்த, இயந்திரத்தால் மொழிபெயர்க்கப்பட்ட (AI-translated content) பக்கங்கள் பெரிய அளவிலான வீழ்ச்சியை சந்தித்துள்ளன.</p>

<h3>முக்கிய 3 கவனிக்க வேண்டிய காரணிகள்</h3>
<ol>
  <li><strong>இயற்கையான தமிழ் நடை:</strong> தானியங்கி மொழிபெயர்ப்பு கருவிகள் மூலம் உருவாக்கப்பட்ட தவறான இலக்கண நடையை கூகுள் அல்காரிதம் எளிதில் கண்டறிகிறது. நிபுணத்துவம் வாய்ந்த எழுத்தாளர்களின் அசல் எழுத்துக்களுக்கு அதிக முன்னுரிமை அளிக்கப்படுகிறது.</li>
  <li><strong>உள்ளூர் ஈ-இ-ஏ-டி (E-E-A-T):</strong> கட்டுரையின் ஆசிரியர் யார்? அவரது துறை சார்ந்த அனுபவம் என்ன? என்பதை தெளிவான ஆசிரியர் சுயவிவரம் (Author Schema) மூலம் வெளிப்படுத்துவது கட்டாயம்.</li>
  <li><strong>மொபைல் வேக உகப்பாக்கம் (Core Web Vitals):</strong> தமிழ்நாட்டில் 92% வாசகர்கள் கைபேசி வழியே இணையத்தை பயன்படுத்துகின்றனர். உங்கள் தளம் 2.5 வினாடிகளுக்குள் திறக்கப்படுவதை உறுதி செய்யுங்கள்.</li>
</ol>

<blockquote><p>"மொழியை மட்டும் மாற்றினால் போதாது; வாசகருக்கு பயனுள்ள புதிய தகவல்களை வழங்குவதே தமிழ் எஸ்சிஓவின் (Tamil SEO) உண்மையான வெற்றி ரகசியம்."</p></blockquote>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: true,
      isTamil: true,
      featuredImage: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80",
      readTime: 6,
      views: 5200,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
      authorId: authorRajesh.id,
      categoryId: catTamil.id,
      metaTitle: "கூகுள் கோர் அப்டேட் 2026: தமிழ் இணையதளங்களுக்கான எஸ்சிஓ உத்திகள்",
      metaDescription: "கூகுளின் புதிய தரவரிசை மாற்றங்களிலிருந்து தமிழ் வலைத்தளங்களை பாதுகாப்பது எப்படி? அத்தியாவசிய நடைமுறைகள்.",
      tagSlugs: ["tamil-guide", "core-update", "eeat"],
    },

    // 7 - Tamil Article 2
    {
      title: "தொழில்நுட்ப எஸ்சிஓ (Technical SEO) அடிப்படைகள்: ஆரம்பநிலை வழிகாட்டி",
      slug: "technical-seo-basics-tamil-beginners-guide",
      excerpt: "வலைத்தள கிராலிங் (Crawling), இன்டெக்சிங் (Indexing), robots.txt மற்றும் XML Sitemap அமைப்பது எப்படி? எளிய தமிழில் முழு விளக்கம்.",
      content: `<h2>தொழில்நுட்ப எஸ்சிஓ என்றால் என்ன?</h2>
<p>தேடுபொறிகளின் பாட்கள் (Search Engine Bots) உங்கள் இணையதளத்தின் பக்கங்களை சிரமமின்றி படித்து, புரிந்து கொண்டு, தரவரிசையில் சேர்க்கும் வகையில் தளத்தின் உள்கட்டமைப்பை உருவாக்குவதே தொழில்நுட்ப எஸ்சிஓ (Technical SEO) எனப்படுகிறது.</p>

<h3>அத்தியாவசிய கூறுகள்</h3>
<ul>
  <li><strong>Robots.txt:</strong> எந்தெந்த பக்கங்களை தேடுபொறி பாட்கள் படிக்கலாம், எவற்றை தவிர்க்க வேண்டும் என்பதை கட்டளையிடும் கோப்பு.</li>
  <li><strong>XML Sitemap:</strong> உங்கள் தளத்தில் உள்ள அனைத்து முக்கியமான பக்கங்களின் முகவரி பட்டியல்.</li>
  <li><strong>Structured Data (Schema):</strong> கட்டுரையின் வகை, வெளியீட்டு தேதி, ஆசிரியர் போன்ற விவரங்களை இயந்திரங்கள் அறியும் குறியீடு வடிவில் வழங்குவது.</li>
</ul>`,
      type: "BLOG",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: true,
      featuredImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
      readTime: 5,
      views: 3800,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 60),
      authorId: authorRajesh.id,
      categoryId: catTamil.id,
      metaTitle: "தொழில்நுட்ப எஸ்சிஓ அடிப்படைகள்: எளிய தமிழ் வழிகாட்டி",
      metaDescription: "robots.txt, XML sitemap மற்றும் indexation பற்றி எளிய தமிழில் கற்றுக்கொள்ளுங்கள்.",
      tagSlugs: ["tamil-guide", "robots-txt", "indexing"],
    },

    // 8 - Tools Review
    {
      title: "Benchmarking 6 Enterprise SEO Crawlers in 2026: Screaming Frog vs. Lumar vs. Botify",
      slug: "benchmarking-enterprise-seo-crawlers-screaming-frog-lumar-botify",
      excerpt: "We stress-tested six top crawler platforms against a 2-million page simulated SPA environment to assess memory consumption, JS execution parity, and cost per URL.",
      content: `<h2>Evaluating the Next Generation of Site Crawlers</h2>
<p>Modern enterprise web applications are fundamentally different from the static HTML brochures of a decade ago. Heavy client-side hydration, micro-frontend compositions, and dynamic edge workers place extraordinary demands on automated diagnostic crawlers.</p>

<p>To determine the definitive benchmarking hierarchy, our engineering lab deployed an identical 2,000,000-page simulated e-commerce application built on React 19, incorporating deep faceted filters, dynamic canonical mutations, and structured JSON-LD schemas.</p>

<h3>Benchmark Criteria</h3>
<ol>
  <li><strong>Chromium Rendering Throughput:</strong> Pages rendered per second with full script execution.</li>
  <li><strong>Memory Footprint:</strong> Hardware utilization at 500k+ URL crawl depth.</li>
  <li><strong>Extraction Accuracy:</strong> Detection fidelity of shadowed DOM components and dynamic meta robots directives.</li>
</ol>

<h3>Key Findings</h3>
<p>While cloud-based platforms like Lumar and Botify excel in distributed enterprise scalability without burdening local hardware, Screaming Frog version 21+ running on high-RAM cloud compute instances remains unmatched in extraction customizability and cost efficiency.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      readTime: 8,
      views: 4890,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
      authorId: editorSarah.id,
      categoryId: catTools.id,
      metaTitle: "Enterprise SEO Crawlers Benchmarked: Screaming Frog vs Lumar",
      metaDescription: "Stress-testing 6 top crawlers across a 2M-page JavaScript application. Performance, memory, and cost analysis.",
      tagSlugs: ["audit-guide", "crawl-budget", "indexing"],
    },

    // 9 - Technical SEO
    {
      title: "Solving the INP Crisis: Advanced Hydration Optimization for High-Traffic Content Sites",
      slug: "solving-inp-crisis-advanced-hydration-optimization",
      excerpt: "Interaction to Next Paint (INP) remains the #1 failure point on mobile Core Web Vitals. Practical engineering patterns to dismantle long tasks and optimize event listeners.",
      content: `<h2>Why Content Sites Are Failing Interaction to Next Paint</h2>
<p>When Google officially replaced First Input Delay (FID) with Interaction to Next Paint (INP) as a Core Web Vital signal, thousands of digital publishers discovered their mobile real-user monitoring (RUM) scores tumbling into the 'Needs Improvement' and 'Poor' buckets.</p>

<p>Unlike FID, which only evaluated the initial input delay of a user's very first click, INP records the latency of every single interactive event throughout the entire user lifecycle, reporting the 98th percentile worst interaction.</p>

<h3>The Main Culprits in Publishing Stacks</h3>
<ul>
  <li><strong>Heavy Client-Side Social Sharing Widgets:</strong> Massive bundles running continuous analytics listeners on the main thread.</li>
  <li><strong>Monolithic Third-Party Ad Tags:</strong> Pre-bid auctions and layout-shifting video wrappers injecting 200ms+ long tasks.</li>
  <li><strong>Un-memoized Search Filter Components:</strong> Re-rendering entire article indexes during basic keyup events.</li>
</ul>

<h3>The yieldToMain Architectural Pattern</h3>
<p>By scheduling non-urgent visual updates using modern browser primitives such as <code>scheduler.yield()</code> or <code>requestIdleCallback()</code>, developers can break up monolithic execution blocks, allowing the browser to render paint frames smoothly under 50ms.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
      readTime: 7,
      views: 6120,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 85),
      authorId: editorSarah.id,
      categoryId: catTechnicalSeo.id,
      metaTitle: "INP Optimization Guide: Passing Core Web Vitals for Content Sites",
      metaDescription: "How to fix poor Interaction to Next Paint (INP) scores on mobile. Break up long tasks, optimize ad tags, and yield to main thread.",
      tagSlugs: ["core-web-vitals", "audit-guide"],
    },

    // 10 - AI Search / Perplexity
    {
      title: "Perplexity vs. ChatGPT Search vs. Google AI Overviews: An Empirical Traffic Source Comparison",
      slug: "perplexity-vs-chatgpt-search-vs-google-ai-traffic-comparison",
      excerpt: "Analyzing 4.5 million referral sessions across our media network to measure conversion intent, bounce rates, and user engagement between AI discovery channels.",
      content: `<h2>The Rise of Conversational Traffic</h2>
<p>Is conversational search truly cannibalizing web publishing traffic, or is it introducing higher-intent referral conduits? Over a six-month period, our network tracked over 4,500,000 verified referral visits originating from generative conversational engines.</p>

<p>The comparative data reveals marked behavioral differences between platforms.</p>

<h3>Comparative Telemetry Summary</h3>
<table border="1" cellpadding="8" style="width:100%; border-collapse:collapse;">
  <thead>
    <tr style="background:#f2f4f6;">
      <th>Platform</th>
      <th>Pages / Session</th>
      <th>Avg. Duration</th>
      <th>Newsletter Sign-up %</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Perplexity AI</strong></td>
      <td>3.4</td>
      <td>2m 45s</td>
      <td>4.8%</td>
    </tr>
    <tr>
      <td><strong>ChatGPT Search</strong></td>
      <td>2.1</td>
      <td>1m 55s</td>
      <td>3.2%</td>
    </tr>
    <tr>
      <td><strong>Google AI Overviews</strong></td>
      <td>1.6</td>
      <td>1m 15s</td>
      <td>1.9%</td>
    </tr>
  </tbody>
</table>

<p>Perplexity users demonstrate significantly higher topical curiosity, routinely clicking through multiple embedded source pills to corroborate analytical claims.</p>`,
      type: "BLOG",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1200&q=80",
      readTime: 6,
      views: 8340,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 96),
      authorId: authorElena.id,
      categoryId: catAiSearch.id,
      metaTitle: "Perplexity vs ChatGPT Search vs Google AI: Referral Data Study",
      metaDescription: "Data study on 4.5M visits comparing conversion rates and engagement across top AI search engines.",
      tagSlugs: ["perplexity", "chatgpt-search", "ai-overviews"],
    },

    // 11 - Content & On-Page
    {
      title: "The Anatomy of a High-Conversion Schema Architecture for Modern Digital Publishers",
      slug: "anatomy-of-high-conversion-schema-architecture-publishers",
      excerpt: "How nesting NewsArticle, Organization, Author, and FAQPage schemas properly creates rich snippets that capture double-digit CTR gains.",
      content: `<h2>Why Flat Schema Markup Falls Short</h2>
<p>Most CMS platforms spit out disconnected JSON-LD scripts: one generic WebSite block here, an isolated BreadcrumbList block there, and an incomplete Article entity elsewhere. Search engine knowledge graphs thrive on interconnected entity resolution.</p>

<p>By leveraging JSON-LD <code>@graph</code> arrays and referencing entities by unambiguous <code>@id</code> URIs, publishers can explicitly inform search models about author credentials, parent publications, and topic clusters.</p>

<h3>Building the Connected Graph</h3>
<p>Each article published should link the author entity directly to verifiable external profiles (e.g. LinkedIn, Twitter, Wikipedia or Google Scholar), validating the author's real-world authority and domain expertise.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
      readTime: 5,
      views: 4210,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 110),
      authorId: editorSarah.id,
      categoryId: catContent.id,
      metaTitle: "Publisher Schema Architecture: Connected JSON-LD Graphs",
      metaDescription: "Master JSON-LD graph nesting for digital publications. Boost rich snippet eligibility and E-E-A-T entity clarity.",
      tagSlugs: ["schema-markup", "eeat"],
    },

    // 12 - Google Updates
    {
      title: "Google Clarifies Stance on Site Reputation Abuse and Parasite SEO Enforcement",
      slug: "google-clarifies-stance-site-reputation-abuse-parasite-seo",
      excerpt: "Search liaisons release updated documentation outlining algorithmic penalties for hosting third-party affiliate commercial content on trusted domain subfolders.",
      content: `<h2>Tightening the Noose on Subdomain Leasing</h2>
<p>For years, opportunistic affiliate marketers leased subdirectories of high-authority news publications and university domains to rank for competitive commercial queries like 'best payday loans' or 'top casino bonuses' with zero editorial oversight.</p>

<p>Google's latest policy enforcement notice clarifies that algorithmic and manual actions will target the hosting domain as a whole if third-party commercial content is deemed disconnected from the core editorial purpose of the primary brand.</p>

<blockquote><p>"Hosting third-party content on a site without close involvement or oversight from the host website is a violation of our spam policies."</p></blockquote>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: true,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      readTime: 4,
      views: 7120,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 125),
      authorId: admin.id,
      categoryId: catGoogleUpdates.id,
      metaTitle: "Google Site Reputation Abuse Policy Update: Parasite SEO Crackdown",
      metaDescription: "Google clarifies manual and algorithmic penalties for leased third-party commercial directories.",
      tagSlugs: ["helpful-content", "core-update"],
    },

    // 13 - Case Study
    {
      title: "Case Study: Scaling B2B SaaS Organic Pipeline 340% with Programmatic Product-Led SEO",
      slug: "case-study-scaling-b2b-saas-organic-pipeline-340-percent",
      excerpt: "How turning internal product usage telemetry into 1,200 indexed benchmark comparison pages drove $4.2M in qualified pipeline in under 12 months.",
      content: `<h2>Moving Beyond Top-of-Funnel Glossary Pages</h2>
<p>The standard B2B SaaS SEO blueprint of publishing 200 variations of 'What is CRM?' or 'Definition of Project Management' yields fleeting, low-intent traffic that rarely converts into enterprise trials.</p>

<p>In this comprehensive case study, we examine how CloudMetrics leveraged its own anonymized customer usage data to generate 1,200 hyper-relevant benchmark comparison pages that answered exact buying questions.</p>

<h3>The Three Pillars of the Playbook</h3>
<ol>
  <li><strong>Proprietary Benchmark Data:</strong> Dynamic charts rendered server-side depicting median API response times by cloud provider.</li>
  <li><strong>Automated Freshness Pipelines:</strong> Monthly cron recalculations updating page statistics, keeping the content permanently current.</li>
  <li><strong>Intent-Matched In-Page Calculators:</strong> Micro-tools enabling visitors to input their cloud spend and receive an instantaneous efficiency score.</li>
</ol>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
      readTime: 8,
      views: 5930,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 140),
      authorId: admin.id,
      categoryId: catCaseStudies.id,
      metaTitle: "B2B SaaS SEO Case Study: 340% Pipeline Growth",
      metaDescription: "How programmatic, data-backed product pages generated $4.2M in organic pipeline in 12 months.",
      tagSlugs: ["internal-linking", "audit-guide", "information-gain"],
    },

    // 14 - Blog
    {
      title: "Why Most Internal Linking Audits Are a Waste of Time (And What Actually Moves the Needle)",
      slug: "why-most-internal-linking-audits-are-waste-of-time",
      excerpt: "Automated crawl tools will flag thousands of 'inbound internal link anomalies'. Here is how to prioritize PageRank distribution where it counts.",
      content: `<h2>The Tyranny of Low-Value SEO Checklists</h2>
<p>Every junior SEO has handed a client a 40-page PDF report generated by an automated crawler highlighting that 'URL X has only two internal links' or 'URL Y has too many navigation links in the footer'.</p>

<p>The reality of modern search algorithms is that internal links operate within probabilistic topical neighborhoods. Ten contextual links embedded inside authoritative editorial paragraphs pass vastly more topical relevance and authority than a hundred links packed inside an unread mega-menu.</p>

<h3>The Semantic Cluster Internal Linking Rule</h3>
<p>Prioritize vertical links within cohesive parent-child topic hierarchies before scattering horizontal links across unrelated categories.</p>`,
      type: "BLOG",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
      readTime: 6,
      views: 4510,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 155),
      authorId: editorSarah.id,
      categoryId: catBlog.id,
      metaTitle: "Internal Linking Strategy: What Actually Moves the Needle",
      metaDescription: "Debunking generic internal linking audits. Learn how contextual PageRank distribution drives actual ranking gains.",
      tagSlugs: ["internal-linking", "audit-guide"],
    },

    // 15 - Tamil Article 3
    {
      title: "தேடல் நோக்கமும் தமிழ் உள்ளடக்க உருவாக்கமும் (Search Intent in Tamil SEO)",
      slug: "search-intent-in-tamil-content-creation",
      excerpt: "தகவல் நோக்கம் (Informational), பரிவர்த்தனை நோக்கம் (Transactional) மற்றும் வழிசெலுத்தல் நோக்கம் (Navigational) புரிந்துகொண்டு எழுதுவது எப்படி?",
      content: `<h2>தேடல் நோக்கம் (Search Intent) ஏன் முக்கியமானது?</h2>
<p>வாசகர் கூகுளில் ஒரு சொல்லை தட்டச்சு செய்யும்போது அவரது உண்மையான தேவை என்ன என்பதை உணர்ந்து அதற்கேற்ற பதிலை தருவதே 'Search Intent' எனப்படுகிறது. தவறான நோக்கத்துடன் எழுதப்படும் மிக நீண்ட கட்டுரையும் கூகுளின் முதல் பக்கத்தை எட்ட முடியாது.</p>

<h3>முக்கிய நான்கு தேடல் நோக்கங்கள்</h3>
<ol>
  <li><strong>தகவல் நோக்கம் (Informational):</strong> எ.கா: 'எஸ்சிஓ என்றால் என்ன?' - இங்கு விரிவான எளிய விளக்கமே தேவை.</li>
  <li><strong>வணிக ஆய்வு நோக்கம் (Commercial):</strong> எ.கா: 'சிறந்த தமிழ் வலைப்பதிவு தளங்கள்' - ஒப்பீட்டு அட்டவணைகள் தேவை.</li>
  <li><strong>பரிவர்த்தனை நோக்கம் (Transactional):</strong> எ.கா: 'தமிழ் டொமைன் வாங்குவது எப்படி?' - நேரடி செயல்முறைகள் தேவை.</li>
  <li><strong>வழிசெலுத்தல் நோக்கம் (Navigational):</strong> குறிப்பிட்ட தளத்தை நேரடியாக அடைய நினைப்பது.</li>
</ol>`,
      type: "BLOG",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: true,
      featuredImage: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80",
      readTime: 5,
      views: 3100,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 170),
      authorId: authorRajesh.id,
      categoryId: catTamil.id,
      metaTitle: "தேடல் நோக்கம் (Search Intent) மற்றும் தமிழ் எஸ்சிஓ உத்திகள்",
      metaDescription: "வாசகரின் தேடல் நோக்கத்தை உணர்ந்து சிறந்த தமிழ் கட்டுரைகளை உருவாக்குவது எப்படி?",
      tagSlugs: ["tamil-guide", "eeat"],
    },

    // 16 - Technical SEO
    {
      title: "Demystifying Googlebot's JavaScript Rendering Queue: WRS Latency and Microtasks",
      slug: "demystifying-googlebot-javascript-rendering-queue-wrs",
      excerpt: "What happens between Googlebot crawling raw HTML and the Web Rendering Service (WRS) executing client-side scripts? A deep technical look under the hood.",
      content: `<h2>The Two-Wave Indexing Reality</h2>
<p>For years, Google advocated that web developers could build Single Page Applications without fear, promising that Googlebot renders JavaScript smoothly. While fundamentally true, the operational latency of the Web Rendering Service (WRS) introduces critical edge cases.</p>

<p>When Googlebot crawls a page, raw HTML is indexed immediately in Wave 1. If critical links or content are missing from that initial HTML payload, they are placed in a deferred rendering queue until sufficient compute resources are available.</p>

<h3>Measuring WRS Delay</h3>
<p>During high volatility algorithm periods, WRS latency can range from seconds to several weeks. Relying on client-side API fetches for essential metadata risks prolonged indexing delays.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
      readTime: 8,
      views: 5240,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 185),
      authorId: editorSarah.id,
      categoryId: catTechnicalSeo.id,
      metaTitle: "Googlebot JavaScript Rendering: WRS Queue & Latency",
      metaDescription: "How Google's Web Rendering Service handles client-side JS. Why server rendering remains mandatory for high-velocity sites.",
      tagSlugs: ["indexing", "crawl-budget"],
    },

    // 17 - Content & On-Page
    {
      title: "Entity-Based SEO: Moving Beyond Keywords to Real-World Knowledge Graph Nodes",
      slug: "entity-based-seo-knowledge-graph-nodes",
      excerpt: "How Google NLP models extract entities, attributes, and relationships from unstructured web content, and how to optimize for topical authority.",
      content: `<h2>Strings vs. Things: The Core Paradigm</h2>
<p>In 2012, Google published its historic manifesto announcing the Knowledge Graph: 'Things, not strings.' Yet fourteen years later, many content teams still optimize articles as though search engines merely tally character string occurrences.</p>

<p>Entity-based SEO treats your website not as a collection of text documents, but as a structured authority node operating within a vast ontological knowledge graph.</p>

<h3>How to Structure Entity Relationships</h3>
<p>Utilize precise semantic terminology. When discussing a programming language, associate it unambiguously with its creator, initial release year, and core paradigms. This enables search engines to map your content directly into recognized Wikidata and Knowledge Vault nodes.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80",
      readTime: 6,
      views: 4180,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 200),
      authorId: admin.id,
      categoryId: catContent.id,
      metaTitle: "Entity-Based SEO: Optimizing for Google Knowledge Graph",
      metaDescription: "Learn how Google's NLP models connect real-world entities. Build true topical authority beyond keyword matching.",
      tagSlugs: ["schema-markup", "information-gain", "eeat"],
    },

    // 18 - AI Search
    {
      title: "Optimizing for Apple Intelligence & Siri Web Search: The Emerging Ecosystem",
      slug: "optimizing-for-apple-intelligence-siri-web-search",
      excerpt: "With Apple embedding on-device foundation models and Siri-assisted web summaries into 1.5 billion devices, here is what search engineers must prepare for.",
      content: `<h2>The Next Frontier in Search Discovery</h2>
<p>While industry attention has fixated on Google and OpenAI, Apple's quiet integration of on-device LLMs and server-side web intelligence across iOS, iPadOS, and macOS represents a titanic shift in discovery habits.</p>

<p>Apple's web crawler, Applebot, exhibits unique harvesting characteristics. It places immense weight on OpenGraph metadata, structured microdata, and concise header hierarchies formatted for compact mobile synthesis cards.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1510519138197-04071a52e991?auto=format&fit=crop&w=1200&q=80",
      readTime: 6,
      views: 6720,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 215),
      authorId: authorElena.id,
      categoryId: catAiSearch.id,
      metaTitle: "Apple Intelligence Web Search SEO: Applebot Optimization",
      metaDescription: "How to optimize websites for Apple Intelligence, Siri summaries, and the Applebot web crawler.",
      tagSlugs: ["ai-overviews", "schema-markup"],
    },

    // 19 - Google Updates
    {
      title: "Google Tests New 'Sources' Tab in Search: What Publishers Need to Know",
      slug: "google-tests-new-sources-tab-in-search",
      excerpt: "A preview of the experimental UI feature that clusters search results by journalistic authority, original reporting, and primary research documents.",
      content: `<h2>Elevating Verified Journalism</h2>
<p>Select users across the United States have reported spotting a distinct 'Sources' carousel positioned alongside the standard 'All', 'Images', and 'News' filter tabs on Google desktop search.</p>

<p>The feature groups results into curated pods: 'Original Reporting', 'Academic Papers', 'Official Corporate Documentation', and 'Community Discussion'. Publishers included in the initial trials report click-through rates up to 40% higher than standard listings.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: true,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80",
      readTime: 4,
      views: 7890,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 230),
      authorId: admin.id,
      categoryId: catGoogleUpdates.id,
      metaTitle: "Google Tests 'Sources' Tab in SERP: Impact on News Publishers",
      metaDescription: "Google experiments with a dedicated Sources filter highlighting primary reporting and authenticated sources.",
      tagSlugs: ["core-update", "helpful-content"],
    },

    // 20 - Tools
    {
      title: "Building Custom SEO Automation with Python, Playwright, and DuckDB: A Blueprint",
      slug: "building-custom-seo-automation-python-playwright-duckdb",
      excerpt: "Ditch bloated SaaS subscriptions: build a lightning-fast headless crawler that renders SPAs and queries millions of status codes with local SQL in seconds.",
      content: `<h2>The Case for Local Data Warehousing in SEO</h2>
<p>When analyzing enterprise websites with millions of URLs, standard spreadsheets crash and commercial crawler exports can become painfully sluggish. Combining Python, Playwright for resilient headless browser automation, and DuckDB for columnar local querying unlocks an extraordinarily fast workflow.</p>

<h3>The Architecture</h3>
<p>Playwright streams crawl results into Parquet files, which DuckDB queries in milliseconds without requiring an external database server. You can pinpoint broken redirects, orphan pages, and slow TTFB assets in real-time.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=80",
      readTime: 9,
      views: 5120,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 245),
      authorId: editorSarah.id,
      categoryId: catTools.id,
      metaTitle: "Python SEO Automation Blueprint: Playwright & DuckDB",
      metaDescription: "Step-by-step code guide to building an enterprise headless crawler and SQL query engine for technical SEO audits.",
      tagSlugs: ["audit-guide", "crawl-budget"],
    },

    // 21 - Blog
    {
      title: "The Death of 10x Content: In Defense of Concise, No-Nonsense Answers",
      slug: "death-of-10x-content-defense-of-concise-answers",
      excerpt: "Why stuffing a 2,500-word history of flour into a chocolate chip cookie recipe is finally being punished by algorithmic satisfaction models.",
      content: `<h2>The User Frustration Factor</h2>
<p>For a decade, search optimization incentivized digital padding. If a user searched for 'how to reset iPhone network settings', publishers subjected them to a 1,500-word dissertation on the history of cellular telecommunications before providing the four-step setting menu path.</p>

<p>Google's continuous user satisfaction models and dwell-time telemetry have evolved. Sites that satisfy intent in 150 concise, structured words are outranking bloated legacy guides across hundreds of utility queries.</p>`,
      type: "BLOG",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
      readTime: 5,
      views: 6180,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 260),
      authorId: admin.id,
      categoryId: catBlog.id,
      metaTitle: "The Death of 10x Content: Why Concise Answers Win in SEO",
      metaDescription: "Why bloated 3,000-word guides are losing to concise, instant-answer formats in modern search ranking.",
      tagSlugs: ["helpful-content", "information-gain"],
    },

    // 22 - Case Study
    {
      title: "Case Study: How Localizing Technical Content for Indic Languages Doubled Organic Reach",
      slug: "case-study-localizing-technical-content-indic-languages",
      excerpt: "How a fintech platform leveraged authentic regional vernacular keywords to capture 850,000 net new search visits in South India.",
      content: `<h2>Untapped Opportunities in Regional Search</h2>
<p>While English search queries in metropolitan hubs have reached high keyword saturation, Tier 2 and Tier 3 Indian search queries in Tamil, Telugu, and Hindi continue to grow exponentially with minimal enterprise competition.</p>

<p>By translating and culturally contextualizing complex financial guidance into Tamil with proper transliteration tags and regional schemas, the platform secured top 3 positions for 400+ high-volume queries within five months.</p>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
      readTime: 7,
      views: 4890,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 275),
      authorId: authorRajesh.id,
      categoryId: catCaseStudies.id,
      metaTitle: "Case Study: Scaling Indic Search Traffic in South India",
      metaDescription: "How native Tamil and regional language localization drove 850k organic visits for a fintech startup.",
      tagSlugs: ["tamil-guide", "eeat"],
    },

    // 23 - Technical SEO
    {
      title: "Robots.txt Best Practices in the AI Era: Blocking Bots Without Breaking Search Snippets",
      slug: "robots-txt-best-practices-ai-era-blocking-bots",
      excerpt: "Disallowing GPTBot and ClaudeBot without accidentally gutting your Google Search indexation: a tactical configuration manual.",
      content: `<h2>The Rise of Granular Scraper Controls</h2>
<p>Webmasters find themselves caught in a dilemma: protecting proprietary content from uncompensated training by AI foundation models while maintaining total visibility in public search engine results.</p>

<p>Misconfigured <code>robots.txt</code> directives often trigger unintended consequences, such as blocking CSS or JavaScript assets required by Googlebot to render search result snippets correctly.</p>

<h3>Recommended Clean robots.txt Directive</h3>
<pre><code>User-agent: GPTBot
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: Googlebot
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: https://seonewsroom.com/sitemap.xml</code></pre>`,
      type: "NEWS",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80",
      readTime: 6,
      views: 5740,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 290),
      authorId: editorSarah.id,
      categoryId: catTechnicalSeo.id,
      metaTitle: "Robots.txt in the AI Era: Disallowing LLM Bots Safely",
      metaDescription: "How to configure robots.txt to prevent AI scrapers without sacrificing your Googlebot organic indexation.",
      tagSlugs: ["robots-txt", "indexing"],
    },

    // 24 - Blog
    {
      title: "The Editorial Manifesto: Why Every SEO Team Needs a Real Investigative Journalist",
      slug: "editorial-manifesto-why-seo-teams-need-investigative-journalists",
      excerpt: "Algorithms will continue replacing mechanical keyword optimizers. The future belongs to search practitioners who break original news.",
      content: `<h2>The Convergence of SEO and Journalism</h2>
<p>For twenty years, search engine optimization and investigative journalism inhabited different universes. SEO was perceived as quantitative keyword mapping, while journalism was storytelling and uncovering facts.</p>

<p>Today, as Google's algorithms elevate primary attribution and punish derivative re-spins, the most potent weapon an SEO agency can possess is not a backlink crawler—it is a seasoned reporter who knows how to conduct an interview, verify sources, and break original stories.</p>`,
      type: "BLOG",
      status: "PUBLISHED",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
      readTime: 5,
      views: 4320,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 305),
      authorId: admin.id,
      categoryId: catBlog.id,
      metaTitle: "Editorial Manifesto: Why SEO Teams Need Investigative Journalists",
      metaDescription: "Why original reporting and investigative journalism are replacing mechanical keyword tricks in search dominance.",
      tagSlugs: ["helpful-content", "eeat"],
    },

    // 25 - Draft Post (to test Admin Posts filtering for Draft status)
    {
      title: "Draft: Upcoming Google Search Console Filter Additions for Generative AI Clicks",
      slug: "draft-upcoming-search-console-generative-ai-clicks",
      excerpt: "An internal look at leaked mockups suggesting Google Search Console may soon isolate AI Overview impressions from traditional web links.",
      content: `<p>This is a working draft under editorial review regarding upcoming Search Console metrics.</p>`,
      type: "NEWS",
      status: "DRAFT",
      featured: false,
      breaking: false,
      isTamil: false,
      featuredImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      readTime: 3,
      views: 0,
      publishedAt: null,
      authorId: editorSarah.id,
      categoryId: catGoogleUpdates.id,
      metaTitle: "Upcoming Search Console Filter for AI Clicks",
      metaDescription: "Draft preview of new Search Console metrics.",
      tagSlugs: ["ai-overviews", "core-update"],
    },
  ];

  for (const art of articles) {
    const { tagSlugs, ...postData } = art;
    await prisma.post.create({
      data: {
        ...postData,
        tags: linkTags(tagSlugs),
      },
    });
  }

  console.log("Seeding comments (approved, pending, spam)...");

  // Get the first few posts to attach comments
  const postList = await prisma.post.findMany({ take: 3 });

  if (postList.length > 0) {
    // Approved comment
    await prisma.comment.create({
      data: {
        postId: postList[0].id,
        authorName: "David Chen",
        authorEmail: "david@seotechhub.com",
        authorWebsite: "https://seotechhub.com",
        content: "Outstanding analysis of the March update. We noticed the exact same collapse on programmatic affiliate directories across our client accounts. The information gain requirement is very real.",
        status: "APPROVED",
      },
    });

    await prisma.comment.create({
      data: {
        postId: postList[0].id,
        authorName: "Amara Okonjo",
        authorEmail: "amara.seo@globalweb.org",
        content: "Are you seeing any indications that author schema alone is shielding sites, or does the actual body text need to contain verifiable citations?",
        status: "APPROVED",
      },
    });

    // Pending comment (for moderation queue test)
    await prisma.comment.create({
      data: {
        postId: postList[0].id,
        authorName: "Kevin Reynolds",
        authorEmail: "kevin.reynolds@fintechgrowth.io",
        content: "Great piece. Have you correlated these drops with backlink velocity changes, or is it purely on-page NLP classification?",
        status: "PENDING",
      },
    });

    // Spam comment (for moderation spam filter test)
    await prisma.comment.create({
      data: {
        postId: postList[1].id,
        authorName: "Cheap Backlinks 2026",
        authorEmail: "spammer@pbnking.xyz",
        authorWebsite: "https://pbnking.xyz",
        content: "Buy high DA 90 backlinks today guaranteed rank number 1 visit our website now discounts available!!",
        status: "SPAM",
      },
    });
  }

  console.log("Seeding Google Update Tracker entries...");

  const updateEntries = [
    {
      name: "March 2026 Core Update",
      slug: "march-2026-core-update",
      releaseDate: new Date("2026-03-12"),
      type: "CORE",
      status: "ROLLING_OUT",
      target: "Low-effort generative AI repurposing, synthetic authority networks, and unoriginal consensus synthesis.",
      impactSummary: "Broad algorithmic volatility observed across affiliate reviews, lifestyle explainers, and recipe verticals. Domains with verified original testing data saw positive ranking lifts.",
      fullAnalysis: "Our tracking monitors recorded peak SERP turbulence of 8.9/10 within the first 48 hours. Sites lacking empirical evidence experienced double-digit traffic erosion.",
      officialUrl: "https://developers.google.com/search/updates",
    },
    {
      name: "February 2026 AI Search & Overviews Update",
      slug: "february-2026-ai-search-update",
      releaseDate: new Date("2026-02-04"),
      type: "AI_SEARCH",
      status: "COMPLETED",
      target: "Citation extraction pipelines in Google AI Overviews and factual consistency checks.",
      impactSummary: "Adjusted citation card thresholds to favor structured tables, declarative answers, and verifiable primary source documents.",
      fullAnalysis: "Reduced hallucinated citation pills in technical queries while doubling the visibility of structured documentation sites.",
      officialUrl: "https://developers.google.com/search/updates",
    },
    {
      name: "December 2025 Core Update",
      slug: "december-2025-core-update",
      releaseDate: new Date("2025-12-08"),
      type: "CORE",
      status: "COMPLETED",
      target: "Holiday shopping queries, product review authentications, and multi-intent ranking balancing.",
      impactSummary: "Massive boost for independent hands-on product reviewers with custom bench testing and unboxing video proofs.",
      fullAnalysis: "E-commerce category pages without genuine buyer sentiment analysis dropped in visibility by ~18%.",
      officialUrl: "https://developers.google.com/search/updates",
    },
    {
      name: "October 2025 Spam & Site Reputation Update",
      slug: "october-2025-spam-reputation-update",
      releaseDate: new Date("2025-10-15"),
      type: "SPAM",
      status: "COMPLETED",
      target: "Site reputation abuse (parasite SEO subfolders), expired domain hijacking, and scaled content abuse.",
      impactSummary: "Algorithmic enforcement against commercial white-label coupon directories hosted on major newspaper subdomains.",
      fullAnalysis: "Over 450 commercial subfolders on legacy news sites saw immediate de-indexing or 90% drops in organic traffic.",
      officialUrl: "https://developers.google.com/search/updates",
    },
    {
      name: "August 2025 Helpful Content & Quality System Integration",
      slug: "august-2025-helpful-content-system",
      releaseDate: new Date("2025-08-20"),
      type: "HELPFUL_CONTENT",
      status: "COMPLETED",
      target: "Deep integration of helpful content classifiers directly into the core real-time ranking algorithm.",
      impactSummary: "Transitioned helpful content signals from a periodic batch update into a continuous evaluation system.",
      fullAnalysis: "Sites recovering from unhelpful classifications began experiencing gradual organic restoration without waiting for global updates.",
      officialUrl: "https://developers.google.com/search/updates",
    },
    {
      name: "May 2025 Search Reviews Update",
      slug: "may-2025-search-reviews-update",
      releaseDate: new Date("2025-05-18"),
      type: "REVIEWS",
      status: "COMPLETED",
      target: "Single-product and multi-product reviews across hardware, software, services, and digital media.",
      impactSummary: "Required demonstrable quantitative measurements, pros and cons grounded in physical testing, and audio/visual verification.",
      fullAnalysis: "Aggregator sites republishing manufacturer specification sheets without unique benchmarking lost top 3 placements.",
      officialUrl: "https://developers.google.com/search/updates",
    },
  ];

  for (const entry of updateEntries) {
    await prisma.updateEntry.create({
      data: entry,
    });
  }

  console.log("Seeding subscribers...");

  const subscribers = [
    { email: "alex.seo@enterprisebrands.com", source: "homepage" },
    { email: "claire.turner@digitalsurge.co.uk", source: "article-footer" },
    { email: "vikram.sharma@bangaloretech.in", source: "tamil-section" },
    { email: "hannah.meyer@munichgrowth.de", source: "homepage" },
    { email: "jordan.peck@siliconvalleyseo.com", source: "tools-page" },
    { email: "mei.ling@asiapacificseo.sg", source: "homepage" },
    { email: "carlos.mendoza@latamgrowth.mx", source: "article-footer" },
  ];

  for (const sub of subscribers) {
    await prisma.subscriber.create({
      data: sub,
    });
  }

  console.log("Seeding contact and write-for-us messages...");

  await prisma.contactMessage.create({
    data: {
      type: "CONTACT",
      name: "Jonathan Wright",
      email: "jwright@mediaagency.com",
      subject: "Syndication Inquiry for Technical Whitepapers",
      message: "Hello SEO Newsroom team, We would love to discuss syndicating your forensic algorithm studies on our enterprise search portal. Who is the best contact person to initiate this conversation?",
      status: "UNREAD",
    },
  });

  await prisma.contactMessage.create({
    data: {
      type: "WRITE_FOR_US",
      name: "Priya Sundaram",
      email: "priya.sundaram@indicsearch.org",
      pitchTopic: "Crawl Budget Optimization for High-Volume Indic E-commerce Platforms",
      sampleUrls: "https://indicsearch.org/research/crawl-budget-2025\nhttps://linkedin.com/in/priyasundaram-seo",
      message: "I have prepared a 3,000-word empirical breakdown analyzing Googlebot rendering queues across 4 million URLs in Tamil and Hindi. I would love to contribute this as an exclusive guest analysis for SEO Newsroom.",
      status: "UNREAD",
    },
  });

  console.log("Seeding sample PageView telemetry for analytics...");

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const referrers = ["https://www.google.com/", "https://t.co/", "https://www.linkedin.com/", "direct", "https://news.ycombinator.com/"];
  const devices = ["desktop", "desktop", "desktop", "mobile", "mobile", "tablet"];

  // Generate 30 days of realistic daily traffic
  for (let i = 29; i >= 0; i--) {
    const dayDate = new Date(now - i * dayMs);
    // Baseline between 80 to 250 daily views per day in seed data
    const dailyCount = Math.floor(Math.random() * 40) + 20;

    for (let j = 0; j < dailyCount; j++) {
      const randomPost = postList[Math.floor(Math.random() * postList.length)];
      const randomReferrer = referrers[Math.floor(Math.random() * referrers.length)];
      const randomDevice = devices[Math.floor(Math.random() * devices.length)];

      await prisma.pageView.create({
        data: {
          postId: randomPost?.id,
          path: randomPost ? `/news/${randomPost.slug}` : "/",
          referrer: randomReferrer === "direct" ? null : randomReferrer,
          deviceType: randomDevice,
          createdAt: dayDate,
        },
      });
    }
  }

  console.log("Seeding tool usage records...");

  const toolSlugs = [
    "seo-checker",
    "meta-tag-length",
    "serp-preview",
    "keyword-density",
    "slug-generator",
    "robots-txt-validator",
    "utm-builder",
  ];

  for (const tool of toolSlugs) {
    const usages = Math.floor(Math.random() * 25) + 15;
    for (let k = 0; k < usages; k++) {
      await prisma.toolUsage.create({
        data: {
          toolSlug: tool,
          executionTimeMs: Math.floor(Math.random() * 800) + 120,
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          createdAt: new Date(now - Math.floor(Math.random() * 14 * dayMs)),
        },
      });
    }
  }

  console.log("Seeding site settings...");

  const settings = [
    { key: "site_name", value: "SEO Newsroom" },
    { key: "site_tagline", value: "The Definitive Journal for Search Engine Optimization & AI Discovery" },
    { key: "site_logo", value: "" },
    { key: "social_twitter", value: "https://twitter.com/seonewsroom" },
    { key: "social_linkedin", value: "https://linkedin.com/company/seonewsroom" },
    { key: "social_github", value: "https://github.com/seonewsroom" },
    { key: "meta_title_default", value: "SEO Newsroom | Breaking Search Engine News & Technical Analysis" },
    { key: "meta_description_default", value: "Authoritative breaking coverage on Google algorithm updates, Technical SEO, AI Search, and Generative Engine Optimization." },
    { key: "breaking_ticker", value: "Google March 2026 Core Update in Active Rollout | Perplexity AI Launches Enhanced Search API | Google Clarifies Robots.txt Crawl Delay Handling | Search Console Adds Dedicated AI Overview Telemetry" },
    { key: "accent_color", value: "#C8102E" },
    { key: "maintenance_mode", value: "false" },
  ];

  for (const s of settings) {
    await prisma.setting.create({
      data: s,
    });
  }

  console.log("Seeding initial activity log...");

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      action: "SYSTEM_INITIALIZE",
      entityType: "System",
      details: "Database populated with initial editorial taxonomy, 25 articles, Google update timelines, and site configuration.",
    },
  });

  console.log("✅ Database seeding successfully completed!");
  console.log("Admin credentials: admin@seonewsroom.com / Admin@123456");
}

main()
  .catch((e) => {
    console.error("Error during database seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
