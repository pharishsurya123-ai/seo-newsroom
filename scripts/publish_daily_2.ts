import { db } from "../src/lib/db";
import { GOOGLE_SEO_TRENDS, SeoTrend } from "../src/lib/seo-trends";
import { generateSeoArticle } from "../src/lib/groq-generator";
import { submitUrlsToIndexNow } from "../src/lib/indexing";

async function runDaily2() {
  console.log("==================================================");
  console.log(`[DAILY 6PM AUTO-PUBLISHER] Starting at: ${new Date().toISOString()}`);
  console.log("==================================================");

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

  const freshTrends = GOOGLE_SEO_TRENDS.filter((t) => !isAlreadyPublished(t));
  console.log(`Available unpublished trends in catalog: ${freshTrends.length}`);

  const targetTrends = freshTrends.slice(0, 2);
  console.log(`Selected ${targetTrends.length} trends to generate and publish:\n`);
  targetTrends.forEach((t, i) => {
    console.log(`  ${i + 1}. [${t.type}] [${t.categorySlug}] ${t.topic}`);
  });

  if (targetTrends.length === 0) {
    console.log("No new trends to publish.");
    return;
  }

  const authors = await db.user.findMany();
  const adminAuthor = authors.find((a) => a.role === "ADMIN") || authors[0];
  const tamilAuthor = authors.find((a) => a.name.includes("Rajesh")) || adminAuthor;
  const techAuthor = authors.find((a) => a.name.includes("Elena")) || adminAuthor;

  const published = [];
  for (let i = 0; i < targetTrends.length; i++) {
    const trend = targetTrends[i];
    console.log(`\n[${i + 1}/${targetTrends.length}] Generating: "${trend.topic}"...`);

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
      console.log(`    Image: ${article.featuredImage}`);
      console.log(`    URL: ${article.liveUrl}`);
      published.push(article);

      if (i < targetTrends.length - 1) {
        console.log("  Waiting 12s cooldown for Groq TPM limits...");
        await new Promise((r) => setTimeout(r, 12000));
      }
    } catch (err: any) {
      console.error(`  ✗ Failed to generate "${trend.topic}":`, err.message);
    }
  }

  if (published.length > 0) {
    const urls = published.map((a) => `https://seo-newsroom.vercel.app${a.liveUrl}`);
    console.log(`Submitting ${urls.length} URLs to IndexNow...`);
    await submitUrlsToIndexNow(urls).catch((e) => console.warn("IndexNow error:", e.message));

    try {
      await db.activityLog.create({
        data: {
          userId: adminAuthor.id,
          action: "DAILY_6PM_BATCH_PUBLISHED",
          entityType: "BatchJob",
          entityId: "daily-6pm-batch",
          details: `Auto-published ${published.length} SEO articles at ${new Date().toISOString()} with unique Webdoux visuals.`,
        },
      });
    } catch {}
  }

  console.log(`\n[SUMMARY] Published ${published.length} new articles!`);
}

runDaily2()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
