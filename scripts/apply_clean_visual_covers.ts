import fs from "fs";
import path from "path";
import { db } from "../src/lib/db";
import { getMatchedTopicImage } from "../src/lib/topic-images";

const BRAIN_DIR = "C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\7eb60dc2-c2ad-468e-bc71-840529a3cd35";
const POSTS_IMG_DIR = path.resolve(process.cwd(), "public/images/posts");

// Curated zero-text studio & photorealistic editorial covers mapped strictly by post index/slug
const BESPOKE_STUDIO_COVERS: { matchSlug: RegExp; sourceFile: string; destFile: string }[] = [
  {
    matchSlug: /google-search-console-generative-ai-click-data/,
    sourceFile: "sunlit_engineer_desk_1796037956308.jpg",
    destFile: "gsc-generative-ai-clicks-studio.jpg",
  },
  {
    matchSlug: /google-december-2026-core-update-preparation/,
    sourceFile: "newsroom_waveform_wall_jpg_1796038035829.jpg",
    destFile: "december-2026-core-update-studio.jpg",
  },
  {
    matchSlug: /google-404-vs-410-status-code-crawl-frequency/,
    sourceFile: "fiber_optic_rack_editorial_jpg_1796038059915.jpg",
    destFile: "google-404-410-crawl-studio.jpg",
  },
  {
    matchSlug: /google-ai-mode-multiple-image-uploads-seo/,
    sourceFile: "apple_keynote_lens_overhead_jpg_1796038096752.jpg",
    destFile: "google-ai-visual-mode-studio.jpg",
  },
  {
    matchSlug: /ai-citation-decay-seo-recovery-guide/,
    sourceFile: "amber_memory_corridor_1796038052732.jpg",
    destFile: "ai-citation-decay-studio.jpg",
  },
  {
    matchSlug: /social-media-ugc-citations-google-ai-vs-chatgpt/,
    sourceFile: "cafe_smartphone_bokeh_jpg_1796038163603.jpg",
    destFile: "social-ugc-ai-studio.jpg",
  },
  {
    matchSlug: /how-to-build-high-authority-editorial-backlinks-2027/,
    sourceFile: "skybridges_twilight_1796038168941.jpg",
    destFile: "editorial-backlinks-2027-studio.jpg",
  },
  {
    matchSlug: /scaling-ai-agents-for-aeo-technical-checks/,
    sourceFile: "precision_robotics_emerald_wafer_1796038174840.jpg",
    destFile: "aeo-ai-agents-studio.jpg",
  },
  {
    matchSlug: /ecommerce-seo-checklist-product-schema-ai-shopping/,
    sourceFile: "luxury_packaging_still_life_jpg_1796038182296.jpg",
    destFile: "ecommerce-ai-shopping-studio.jpg",
  },
  {
    matchSlug: /google-search-console-ai-clicks-404-410-tamil-seo/,
    sourceFile: "south_indian_tech_studio_jpg_1796038188644.jpg",
    destFile: "tamil-seo-studio.jpg",
  },
  {
    matchSlug: /cdn-migration-googlebot-crawl-budget-tamil-seo/,
    sourceFile: "cdn_migration_googlebot_seo_cover_1795782820391.jpg",
    destFile: "cdn-migration-googlebot-seo-studio.jpg",
  },
  {
    matchSlug: /how-to-optimize-images-for-ai-search-chatgpt/,
    sourceFile: "camera_lens_prism_editorial_jpg_1796038046908.jpg",
    destFile: "ai-search-image-optimization-studio.jpg",
  },
  {
    matchSlug: /google-pageburst-crawler-ignores-robots-txt/,
    sourceFile: "fiber_optic_server_rack_jpg_1796038039972.jpg",
    destFile: "google-pageburst-crawler-studio.jpg",
  },
];

// Additional verified 200 OK topic photography fallback pool to maximize visual variety across archive posts
const EXTRA_TOPIC_PHOTOS: { keywords: RegExp; url: string }[] = [
  { keywords: /internal link|pagerank|cluster/i, url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /information gain|unique data|research/i, url: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /crawl budget|faceted|server|bot/i, url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /schema|json-ld|entity|knowledge/i, url: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /inp|core web vitals|next\.js|javascript|speed/i, url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /ecommerce|review|holiday|shopping/i, url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /local|maps|business profile/i, url: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /tamil|indic|voice|தமிழ்/i, url: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /journalis|editorial|manifesto|writer/i, url: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80" },
  { keywords: /conference|update|recovery|volatility/i, url: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80" },
];

async function main() {
  fs.mkdirSync(POSTS_IMG_DIR, { recursive: true });

  // Remove old title-text card renders in public/images/posts so none accidentally stay
  for (const fname of fs.readdirSync(POSTS_IMG_DIR)) {
    if (fname.endsWith("-cover.jpg")) {
      fs.unlinkSync(path.join(POSTS_IMG_DIR, fname));
    }
  }

  // Copy bespoke zero-text studio assets into public/images/posts/
  for (const item of BESPOKE_STUDIO_COVERS) {
    const src = path.join(BRAIN_DIR, item.sourceFile);
    const dst = path.join(POSTS_IMG_DIR, item.destFile);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing source studio image: ${src}`);
    }
    fs.copyFileSync(src, dst);
  }

  const posts = await db.post.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      slug: true,
      isTamil: true,
      category: { select: { slug: true } },
    },
    orderBy: { publishedAt: "desc" },
  });

  const usageCount = new Map<string, number>();
  const allVerifiedUrls = [
    "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
  ];

  let studioCount = 0;
  let archiveCount = 0;

  for (const post of posts) {
    const bespoke = BESPOKE_STUDIO_COVERS.find((b) => b.matchSlug.test(post.slug));
    if (bespoke) {
      const targetUrl = `/images/posts/${bespoke.destFile}`;
      await db.post.update({ where: { id: post.id }, data: { featuredImage: targetUrl } });
      studioCount++;
      continue;
    }

    // Topic match first, balancing usage counts so adjacent posts don't repeat photos
    const matched = getMatchedTopicImage({
      title: post.title,
      categorySlug: post.category.slug,
      isTamil: post.isTamil,
    });
    const extraMatch = EXTRA_TOPIC_PHOTOS.find((e) => e.keywords.test(post.title + " " + post.slug));

    const candidates = [extraMatch?.url, matched.url, ...allVerifiedUrls].filter(Boolean) as string[];
    // Pick candidate with lowest current usage count (prefers topic-specific URLs first when unused!)
    let bestUrl = candidates[0];
    let lowestUses = usageCount.get(bestUrl) ?? 0;
    for (const c of candidates) {
      const u = usageCount.get(c) ?? 0;
      if (u < lowestUses) {
        bestUrl = c;
        lowestUses = u;
        if (u === 0) break;
      }
    }

    usageCount.set(bestUrl, (usageCount.get(bestUrl) ?? 0) + 1);
    await db.post.update({ where: { id: post.id }, data: { featuredImage: bestUrl } });
    archiveCount++;
  }

  console.log({ total: posts.length, bespokeStudio: studioCount, verifiedPhotography: archiveCount });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
