import fs from "fs";
import path from "path";
import { db } from "../src/lib/db";
import { generateSeoArticle } from "../src/lib/groq-generator";
import { submitUrlsToIndexNow } from "../src/lib/indexing";

export interface DailyTopicSpec {
  topic: string;
  focusKeyword: string;
  secondaryKeywords?: string[];
  lsiKeywords?: string[];
  searchIntent?: string;
  keywordDifficulty?: string;
  categorySlug: string;
  type: "NEWS" | "BLOG";
  isTamil?: boolean;
  featuredImage?: string;
  imageAltText?: string;
  featured?: boolean;
  breaking?: boolean;
}

function getArg(flag: string): string | null {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  return null;
}

async function main() {
  const inputPath = getArg("--input");
  if (!inputPath) {
    console.error("Usage: npx tsx scripts/publish_trending_batch.ts --input <path-to-topics.json>");
    process.exit(1);
  }

  const resolvedPath = path.resolve(inputPath);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`Input file not found: ${resolvedPath}`);
    process.exit(1);
  }

  const topics: DailyTopicSpec[] = JSON.parse(fs.readFileSync(resolvedPath, "utf-8"));
  if (!Array.isArray(topics) || topics.length === 0) {
    console.error("Input JSON must be a non-empty array of topic objects.");
    process.exit(1);
  }

  const existingPosts = await db.post.findMany({
    select: { title: true, slug: true, featuredImage: true },
  });

  const authors = await db.user.findMany();
  const adminAuthor = authors.find((a) => a.role === "ADMIN") || authors[0];
  const tamilAuthor = authors.find((a) => a.name.includes("Rajesh")) || adminAuthor;
  const techAuthor = authors.find((a) => a.name.includes("Elena")) || adminAuthor;

  const published: { title: string; liveUrl: string; wordCount: number; featuredImage: string }[] = [];

  for (let i = 0; i < topics.length; i++) {
    const item = topics[i];
    const lowerTopic = item.topic.toLowerCase();
    const lowerKw = item.focusKeyword.toLowerCase();
    const kwSlug = lowerKw.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const duplicate = existingPosts.some((p) => {
      const pt = p.title.toLowerCase();
      return (
        pt === lowerTopic ||
        pt.includes(lowerKw) ||
        (kwSlug.length > 8 && p.slug.includes(kwSlug)) ||
        Boolean(item.featuredImage && p.featuredImage === item.featuredImage)
      );
    });

    if (duplicate) {
      console.log(`[SKIP ${i + 1}/${topics.length}] Already published similar topic: "${item.topic}"`);
      continue;
    }

    const author = item.isTamil
      ? tamilAuthor
      : item.categorySlug === "technical-seo"
      ? techAuthor
      : adminAuthor;

    console.log(`\n[${i + 1}/${topics.length}] Generating AEO/GEO Article: "${item.topic}"`);
    console.log(`  Primary KW: ${item.focusKeyword} (${item.keywordDifficulty || "Low-Medium KD"})`);
    console.log(`  Secondary KWs: ${(item.secondaryKeywords || []).join(", ")}`);
    console.log(`  LSI KWs: ${(item.lsiKeywords || []).join(", ")}`);
    console.log(`  Designer Image: ${item.featuredImage || "auto-matched"}`);

    try {
      const res = await generateSeoArticle({
        topic: item.topic,
        focusKeyword: item.focusKeyword,
        secondaryKeywords: item.secondaryKeywords,
        lsiKeywords: item.lsiKeywords,
        searchIntent: item.searchIntent,
        keywordDifficulty: item.keywordDifficulty,
        categorySlug: item.categorySlug,
        type: item.type || "BLOG",
        isTamil: Boolean(item.isTamil),
        authorId: author?.id,
        autoPublish: true,
        featured: Boolean(item.featured),
        breaking: Boolean(item.breaking ?? item.type === "NEWS"),
        featuredImage: item.featuredImage,
        imageAltText: item.imageAltText,
      });

      published.push({
        title: res.title,
        liveUrl: res.liveUrl,
        wordCount: res.wordCount,
        featuredImage: res.featuredImage || "",
      });
      console.log(`  ✓ Published (${res.wordCount} words): https://seo-newsroom.vercel.app${res.liveUrl}`);

      if (i < topics.length - 1) {
        console.log("  Waiting 20s Groq TPM cooldown...");
        await new Promise((r) => setTimeout(r, 20000));
      }
    } catch (err: any) {
      console.error(`  ✗ Failed "${item.topic}":`, err.message);
      await new Promise((r) => setTimeout(r, 20000));
    }
  }

  if (published.length > 0) {
    const urls = published.map((p) => `https://seo-newsroom.vercel.app${p.liveUrl}`);
    const indexReport = await submitUrlsToIndexNow(urls).catch((e) => ({
      success: false,
      message: e.message,
    }));
    console.log("\n=== AUTO-INDEXING DISPATCH REPORT ===");
    console.log(JSON.stringify(indexReport, null, 2));

    try {
      await db.activityLog.create({
        data: {
          userId: adminAuthor?.id || "admin-system-id",
          action: "ANTIGRAVITY_DAILY_TREND_PUBLISH",
          entityType: "BatchJob",
          entityId: "antigravity-automation",
          details: `Antigravity Automation published ${published.length} low-KD Primary/Secondary/LSI articles with bespoke designer graphics & auto-indexing.`,
        },
      });
    } catch {}
  }

  console.log(`\n=== BATCH COMPLETE: ${published.length} published ===`);
  console.log(JSON.stringify(published, null, 2));
}

main()
  .catch((err) => {
    console.error("Batch publisher fatal error:", err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
