import { db } from "../src/lib/db";
import { GOOGLE_SEO_TRENDS, SeoTrend } from "../src/lib/seo-trends";
import { generateSeoArticle } from "../src/lib/groq-generator";
import { submitUrlsToIndexNow } from "../src/lib/indexing";

async function runDailyBatch() {
  console.log("==================================================");
  console.log(`[DAILY AUTO-PUBLISHER] Starting at: ${new Date().toISOString()}`);
  console.log("==================================================");

  // 1. Fetch existing articles to identify already-published topics
  const existingPosts = await db.post.findMany({
    select: { id: true, title: true, slug: true, publishedAt: true },
  });
  console.log(`Found ${existingPosts.length} existing articles in database.`);

  const isAlreadyPublished = (trend: SeoTrend) => {
    const lowerTopic = trend.topic.toLowerCase();
    const lowerKeyword = trend.keyword.toLowerCase();
    return existingPosts.some((p) => {
      const pTitle = p.title.toLowerCase();
      return (
        pTitle.includes(lowerKeyword) ||
        lowerTopic.includes(pTitle) ||
        pTitle === lowerTopic
      );
    });
  };

  // 2. Filter unpublished trends
  const freshTrends = GOOGLE_SEO_TRENDS.filter((t) => !isAlreadyPublished(t));
  console.log(`Available unpublished trends in catalog: ${freshTrends.length}`);

  const targetTrends = freshTrends.slice(0, 10);
  console.log(`Selected ${targetTrends.length} trends to generate and publish today:\n`);
  targetTrends.forEach((t, i) => {
    console.log(`  ${i + 1}. [${t.type}] [${t.categorySlug}] ${t.topic}`);
  });

  if (targetTrends.length === 0) {
    console.log("No new trends to publish. All trends are up to date!");
    return;
  }

  // 3. Authors
  const authors = await db.user.findMany();
  const adminAuthor = authors.find((a) => a.role === "ADMIN") || authors[0];
  const tamilAuthor = authors.find((a) => a.name.includes("Rajesh")) || adminAuthor;
  const techAuthor = authors.find((a) => a.name.includes("Elena")) || adminAuthor;

  const published = [];
  const now = new Date();

  // 4. Generate each article
  for (let i = 0; i < targetTrends.length; i++) {
    const trend = targetTrends[i];
    console.log(`\n[${i + 1}/${targetTrends.length}] Generating: "${trend.topic}"...`);
    console.log(`  - Focus Keyword: ${trend.keyword}`);
    console.log(`  - Category: ${trend.categorySlug}`);
    console.log(`  - Language: ${trend.isTamil ? "Tamil" : "English"}`);

    const author = trend.isTamil
      ? tamilAuthor
      : trend.categorySlug === "technical-seo"
      ? techAuthor
      : adminAuthor;

    try {
      const article = await generateSeoArticle({
        topic: trend.topic,
        focusKeyword: trend.keyword,
        categorySlug: trend.categorySlug,
        type: trend.type,
        isTamil: Boolean(trend.isTamil),
        authorId: author?.id,
        autoPublish: true,
        featured: false,
        breaking: trend.type === "NEWS",
      });

      console.log(`  ✓ PUBLISHED! Title: "${article.title}"`);
      console.log(`    Slug: ${article.slug}`);
      console.log(`    Word Count: ${article.wordCount} words (${article.readTime} min read)`);
      console.log(`    URL: ${article.liveUrl}`);

      published.push(article);
      // Cooldown to stay safely under Groq TPM limits
      console.log("  Waiting 12s cooldown for Groq TPM rate limits...");
      await new Promise((r) => setTimeout(r, 12000));
    } catch (err: any) {
      console.error(`  ✗ Failed to generate "${trend.topic}":`, err.message);
      await new Promise((r) => setTimeout(r, 15000));
    }
  }

  console.log("\n==================================================");
  console.log(`[SUMMARY] Successfully published ${published.length} articles!`);
  console.log("==================================================");

  // Submit to IndexNow
  if (published.length > 0) {
    const urls = published.map((a) => `https://seo-newsroom.vercel.app${a.liveUrl}`);
    console.log(`Submitting ${urls.length} URLs to IndexNow...`);
    await submitUrlsToIndexNow(urls).catch((e) => console.warn("IndexNow error:", e.message));
  }

  // Activity Log
  try {
    await db.activityLog.create({
      data: {
        userId: adminAuthor.id,
        action: "DAILY_10_BATCH_PUBLISHED",
        entityType: "BatchJob",
        entityId: "daily-10-batch",
        details: `Auto-published 10 high-impact SEO articles on ${now.toISOString()} with AEO/GEO optimization, structured tables, and internal links.`,
      },
    });
  } catch {}
}

runDailyBatch()
  .catch(console.error)
  .finally(() => db.$disconnect());
