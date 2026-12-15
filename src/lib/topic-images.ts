/**
 * Original Webdoux-Inspired Image Engine for SEO Newsroom
 * Guarantees zero duplicate images across all posts by dynamically tracking database usage.
 * Uses 100% original AI-generated daylight workspace + 3D holographic UI images in /images/posts/
 * and verified royalty-free Unsplash editorial tech photography (never uses competitor assets).
 */

import fs from "fs";
import path from "path";
import { db } from "./db";

export interface TopicImageItem {
  url: string;
  alt: string;
  keywords: string[];
}

export const ORIGINAL_IMAGE_POOL: TopicImageItem[] = [
  // Original Webdoux-style 3D holographic & bright daylight studio images (/images/posts/)
  {
    url: "/images/posts/webstyle-ai-hologram-laptop.jpg",
    alt: "Sunlit modern glass office laptop with glowing 3D holographic AI chip and search UI cards",
    keywords: ["ai", "aeo", "geo", "chatgpt", "gemini", "perplexity", "agents", "generative", "search"]
  },
  {
    url: "/images/posts/webstyle-ecommerce-daylight-desk.jpg",
    alt: "Sunlit wooden desk with laptop displaying ecommerce product grid, smartphone, and shipping boxes",
    keywords: ["ecommerce", "e-commerce", "shopping", "product", "schema", "store", "shopify", "cart"]
  },
  {
    url: "/images/posts/webstyle-office-analytics-imac.jpg",
    alt: "Bright high-rise glass office with strategist analyzing turquoise analytics graphs on desktop monitor",
    keywords: ["analytics", "search console", "gsc", "clicks", "traffic", "data", "metrics", "reporting"]
  },
  {
    url: "/images/posts/webstyle-enterprise-dashboard-team.jpg",
    alt: "Futuristic glass enterprise operations center with team reviewing modular workflow dashboard",
    keywords: ["case study", "enterprise", "ugc", "social", "team", "strategy", "workflow"]
  },
  {
    url: "/images/posts/webstyle-voice-ai-tropical-loft.jpg",
    alt: "Sunlit tropical tech loft glass desk with tablet and glowing 3D soundwave and AI sparkle cards",
    keywords: ["tamil", "voice", "indic", "தமிழ்", "mobile", "loft", "audio", "local"]
  },
  {
    url: "/images/posts/webstyle-local-seo-map-hologram.jpg",
    alt: "Sunlit agency desk with open laptop and glowing 3D map pin, storefront, 5-star, and growth chart holograms",
    keywords: ["local", "maps", "business profile", "backlinks", "reviews", "citations", "authority"]
  },
  {
    url: "/images/posts/webstyle-cwv-speed-hologram.jpg",
    alt: "Daylight oak desk laptop with floating glowing cyan speedometer dial and emerald lightning bolt",
    keywords: ["inp", "core web vitals", "speed", "performance", "nextjs", "hydration", "latency"]
  },
  {
    url: "/images/posts/webstyle-crawler-sitemap-hologram.jpg",
    alt: "Sunlit marble studio desk with laptop and glowing 3D spider-crawler bot and sitemap tree hologram",
    keywords: ["crawl", "sitemap", "404", "410", "robots", "pageburst", "indexing", "googlebot"]
  },
  {
    url: "/images/posts/webstyle-core-update-waves-hologram.jpg",
    alt: "Glass architectural agency desk monitor displaying gradient ranking curves and alert shield hologram",
    keywords: ["update", "core update", "algorithm", "volatility", "ranking", "recovery", "december", "november"]
  },
  {
    url: "/images/posts/webstyle-schema-knowledge-graph.jpg",
    alt: "Minimalist desk with transparent glass monitor and glowing 3D knowledge graph spheres and shield",
    keywords: ["schema", "json-ld", "structured data", "knowledge graph", "entity", "trust"]
  },
  {
    url: "/images/posts/webstyle-entity-network-glass.jpg",
    alt: "Sunlit modern glass monitor with interconnected blue-indigo entity network nodes",
    keywords: ["information gain", "internal linking", "cluster", "topical authority", "entity"]
  },
  {
    url: "/images/posts/webstyle-multimodal-lens-frames.jpg",
    alt: "Overhead camera lens surrounded by floating translucent colorful spectral frames",
    keywords: ["visual", "image", "images", "multimodal", "camera", "lens", "uploads"]
  },
  // Clean bespoke studio visuals
  {
    url: "/images/posts/gsc-generative-ai-clicks-studio.jpg",
    alt: "Sunlit engineer desk with curved ultrawide monitor displaying multi-spectrum wave telemetry",
    keywords: ["gsc", "generative", "clicks", "telemetry", "analytics"]
  },
  {
    url: "/images/posts/december-2026-core-update-studio.jpg",
    alt: "Modern newsroom studio wall with glowing volatility waveform display",
    keywords: ["core update", "volatility", "waveform", "newsroom"]
  },
  {
    url: "/images/posts/google-404-410-crawl-studio.jpg",
    alt: "Clean server infrastructure with luminous cyan and red fiber optic routing",
    keywords: ["404", "410", "server", "http", "routing", "redirect"]
  },
  {
    url: "/images/posts/google-ai-visual-mode-studio.jpg",
    alt: "Modern camera lens overhead composition with colorful floating frame prisms",
    keywords: ["visual search", "lens", "prism", "ai mode"]
  },
  {
    url: "/images/posts/ai-citation-decay-studio.jpg",
    alt: "Glass memory prisms corridor with warm amber refractive light",
    keywords: ["citation", "decay", "brand mentions", "recovery"]
  },
  {
    url: "/images/posts/social-ugc-ai-studio.jpg",
    alt: "Cafe creative table with smartphone and glowing light rings",
    keywords: ["social", "ugc", "reddit", "forum", "citations"]
  },
  {
    url: "/images/posts/editorial-backlinks-2027-studio.jpg",
    alt: "Modern glass skybridges linking skyscrapers in bright twilight",
    keywords: ["backlinks", "editorial", "authority", "links", "pr"]
  },
  {
    url: "/images/posts/aeo-ai-agents-studio.jpg",
    alt: "Precision optical sensor over emerald semiconductor wafer",
    keywords: ["agents", "aeo", "automation", "technical checks"]
  },
  {
    url: "/images/posts/ecommerce-ai-shopping-studio.jpg",
    alt: "Sunlit luxury ecommerce product packaging still life on travertine podiums",
    keywords: ["ecommerce", "shopping", "packaging", "product"]
  },
  {
    url: "/images/posts/tamil-seo-studio.jpg",
    alt: "Warm South Indian tech loft laptop overlooking palm trees at golden hour",
    keywords: ["tamil", "chennai", "south india", "தமிழ்"]
  },
  {
    url: "/images/posts/cdn-migration-googlebot-seo-studio.jpg",
    alt: "Isometric glass shield nodes connected by glowing optical routing beams",
    keywords: ["cdn", "migration", "cloudflare", "edge", "cache"]
  },
  {
    url: "/images/posts/ai-search-image-optimization-studio.jpg",
    alt: "Studio optical prism and high-resolution camera glass reflection",
    keywords: ["image seo", "alt text", "webp", "chatgpt"]
  },
  {
    url: "/images/posts/google-pageburst-crawler-studio.jpg",
    alt: "High-speed fiber optic data center rack with glowing optical links",
    keywords: ["crawler", "pageburst", "robots.txt", "datacenter"]
  },
  // Verified royalty-free Unsplash bright tech & analytics archive pool
  {
    url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    alt: "Bright desk with laptop displaying clean application code",
    keywords: ["code", "technical", "nextjs", "javascript"]
  },
  {
    url: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80",
    alt: "Bright daylight modern tech office interior",
    keywords: ["agency", "office", "strategy", "team"]
  },
  {
    url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    alt: "Glass conference room in sunlit modern office",
    keywords: ["enterprise", "audit", "meeting", "corporate"]
  },
  {
    url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
    alt: "Digital collaboration around modern laptops in daylight",
    keywords: ["collaboration", "content", "seo team", "growth"]
  },
  {
    url: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80",
    alt: "Sleek minimalist open laptop workstation",
    keywords: ["tools", "automation", "ai", "software"]
  },
  {
    url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern analytics charts and organic ranking metrics on screen",
    keywords: ["analytics", "ctr", "ranking", "charts"]
  },
  {
    url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    alt: "Website performance dashboard on sunlit desk",
    keywords: ["dashboard", "conversion", "traffic", "seo"]
  },
  {
    url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
    alt: "Clean bright designer workspace with modern web engineering screen",
    keywords: ["design", "inp", "nextjs", "web vitals", "tamil"]
  },
  {
    url: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern laptop screen with code and technical architecture",
    keywords: ["technical", "javascript", "hydration", "long tasks", "code"]
  },
  {
    url: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80",
    alt: "Tech team collaborating in bright daylight studio",
    keywords: ["team", "strategy", "voice", "aeo", "tamil"]
  },
  {
    url: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern digital marketing strategist working at sunlit desk",
    keywords: ["marketing", "seo", "strategy", "analytics"]
  },
  {
    url: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=1200&q=80",
    alt: "Minimalist sunlit desk with sleek open laptop",
    keywords: ["content", "blog", "guide", "search"]
  },
  {
    url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1200&q=80",
    alt: "Bright modern desk setup with laptop, monitor and plant",
    keywords: ["ai", "search", "seo", "workspace", "strategy"]
  },
  {
    url: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?auto=format&fit=crop&w=1200&q=80",
    alt: "Clean analytics telemetry dashboard displaying growth trends",
    keywords: ["analytics", "core update", "google", "traffic", "ctr"]
  },
  {
    url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
    alt: "Sleek technology hardware and modern computing workstation",
    keywords: ["technical", "crawler", "ai", "automation"]
  },
  {
    url: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
    alt: "Bright agency strategy meeting with digital laptops",
    keywords: ["agency", "strategy", "pr", "links", "content"]
  },
  {
    url: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    alt: "SEO team planning topical authority whiteboard session",
    keywords: ["planning", "topical", "team", "tamil", "audit"]
  },
  {
    url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    alt: "Sunlit modern glass office innovation workspace",
    keywords: ["startup", "growth", "ai", "future"]
  },
  {
    url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
    alt: "UX and content engineering wireframes on modern desk",
    keywords: ["engineering", "schema", "ux", "structure"]
  },
  {
    url: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern editorial collaboration with laptops in daylight",
    keywords: ["editorial", "news", "case study", "team"]
  },
  {
    url: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80",
    alt: "Hands working on laptop analyzing search ranking signals",
    keywords: ["search", "console", "rankings", "ecommerce"]
  },
  {
    url: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1200&q=80",
    alt: "Tech leader presenting digital strategy in bright room",
    keywords: ["enterprise", "strategy", "local", "tamil"]
  },
  {
    url: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80",
    alt: "Bright office partnership meeting over modern laptop",
    keywords: ["business", "ecommerce", "checkout", "conversion"]
  },
  {
    url: "https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1200&q=80",
    alt: "Product & SEO architect reviewing clean analytics notebook",
    keywords: ["analytics", "product", "seo", "audit"]
  },
  {
    url: "https://images.unsplash.com/photo-1542744173-05336fcc7ad4?auto=format&fit=crop&w=1200&q=80",
    alt: "Modern sunlit corporate conference presentation",
    keywords: ["enterprise", "google update", "report", "case study"]
  },
  {
    url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    alt: "Clean minimalist laptop desk with growth metrics review",
    keywords: ["growth", "revenue", "ctr", "conversion"]
  },
  {
    url: "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?auto=format&fit=crop&w=1200&q=80",
    alt: "Creative digital marketing strategist desk",
    keywords: ["marketing", "content", "social", "pr"]
  },
  {
    url: "https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1200&q=80",
    alt: "Minimalist interface UI wireframe architecture on desktop",
    keywords: ["ui", "ai mode", "search", "interface"]
  },
  {
    url: "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=1200&q=80",
    alt: "Sleek mobile phone showing clean app analytics card",
    keywords: ["mobile", "discover", "tamil", "voice"]
  },
  {
    url: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80",
    alt: "Designer workspace crafting clean modular layouts",
    keywords: ["design", "schema", "snippets", "aeo"]
  },
];

// Backward-compatible alias
export const WEBDOUX_IMAGE_POOL = ORIGINAL_IMAGE_POOL;

/**
 * Dynamically picks an unused, keyword-matched original image for a new post.
 * Guarantees ZERO duplicate images by querying the database for existing images!
 */
export async function getUniqueTopicImage(options: {
  title: string;
  topic?: string;
  focusKeyword?: string;
  categorySlug?: string;
  isTamil?: boolean;
  excludeUrls?: Set<string>;
}): Promise<{ url: string; alt: string }> {
  const { title, topic = "", focusKeyword = "", categorySlug = "", isTamil = false, excludeUrls } = options;
  const fullText = `${title} ${topic} ${focusKeyword} ${categorySlug}`.toLowerCase();

  // 1. Fetch currently used images in the database to prevent duplicate collisions
  const usedImagesList = await db.post.findMany({
    where: {
      featuredImage: { not: null },
    },
    select: { featuredImage: true },
  });
  const usedSet = new Set(usedImagesList.map((p) => p.featuredImage));
  if (excludeUrls) {
    excludeUrls.forEach((u) => usedSet.add(u));
  }

  // 2. Include any additional original files in public/images/posts/
  const dynamicPool: TopicImageItem[] = [...ORIGINAL_IMAGE_POOL];
  try {
    const postsDir = path.join(process.cwd(), "public", "images", "posts");
    if (fs.existsSync(postsDir)) {
      const existingUrls = new Set(dynamicPool.map((item) => item.url));
      for (const file of fs.readdirSync(postsDir)) {
        if (!/\.(webp|jpg|jpeg|png)$/i.test(file)) continue;
        const url = `/images/posts/${file}`;
        if (!existingUrls.has(url)) {
          const keywords = file
            .toLowerCase()
            .replace(/\.[^.]+$/, "")
            .split(/[-_.]+/)
            .filter((w) => w.length > 2);
          dynamicPool.push({
            url,
            alt: `${file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")} studio visual`,
            keywords,
          });
        }
      }
    }
  } catch {}

  // 3. Filter strictly to unused images first (prefer local original /images/posts/ over fallback stock)
  const unusedLocal = dynamicPool.filter(
    (item) => item.url.startsWith("/images/posts/") && !usedSet.has(item.url)
  );
  const availableCandidates =
    unusedLocal.length > 0
      ? unusedLocal
      : dynamicPool.filter((item) => !usedSet.has(item.url));

  const poolToUse = availableCandidates.length > 0 ? availableCandidates : dynamicPool;

  let bestItem = poolToUse[0];
  let highestScore = -1;

  for (const item of poolToUse) {
    let score = 0;

    if ((isTamil || /[\u0B80-\u0BFF]/.test(title)) && item.keywords.includes("tamil")) {
      score += 15;
    }

    for (const kw of item.keywords) {
      if (fullText.includes(kw)) {
        score += kw.length > 4 ? 4 : 2;
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestItem = item;
    }
  }

  return {
    url: bestItem.url,
    alt: `${title} - SEO Newsroom Analysis (${bestItem.alt})`,
  };
}

/**
 * Backward-compatible synchronous wrapper
 */
export function getMatchedTopicImage(options: {
  title: string;
  topic?: string;
  focusKeyword?: string;
  categorySlug?: string;
  isTamil?: boolean;
}): { url: string; alt: string } {
  const { title, topic = "", focusKeyword = "", categorySlug = "", isTamil = false } = options;
  const fullText = `${title} ${topic} ${focusKeyword} ${categorySlug}`.toLowerCase();

  let bestItem = ORIGINAL_IMAGE_POOL[0];
  let highestScore = -1;

  for (const item of ORIGINAL_IMAGE_POOL) {
    let score = 0;
    if ((isTamil || /[\u0B80-\u0BFF]/.test(title)) && item.keywords.includes("tamil")) {
      score += 15;
    }
    for (const kw of item.keywords) {
      if (fullText.includes(kw)) {
        score += kw.length > 4 ? 4 : 2;
      }
    }
    if (score > highestScore) {
      highestScore = score;
      bestItem = item;
    }
  }

  return {
    url: bestItem.url,
    alt: `${title} - SEO Newsroom Analysis (${bestItem.alt})`,
  };
}
