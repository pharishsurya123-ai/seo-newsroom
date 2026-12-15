import { db } from '../src/lib/db';
import { GOOGLE_SEO_TRENDS, SeoTrend } from '../src/lib/seo-trends';

async function checkTrends() {
  const existingPosts = await db.post.findMany({
    select: { title: true, slug: true },
  });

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
  console.log(`Total catalog trends: ${GOOGLE_SEO_TRENDS.length}`);
  console.log(`Already published: ${GOOGLE_SEO_TRENDS.length - freshTrends.length}`);
  console.log(`Remaining fresh trends ready to publish: ${freshTrends.length}`);
  if (freshTrends.length > 0) {
    console.log('\nNext 5 trends queued up:');
    freshTrends.slice(0, 5).forEach((t, i) => console.log(`${i + 1}. [${t.categorySlug}] ${t.topic}`));
  }
}

checkTrends().finally(() => db.$disconnect());
