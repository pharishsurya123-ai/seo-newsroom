import path from "path";
import { db } from "../src/lib/db";
import { renderTopicCoversWithChrome } from "../src/lib/topic-cover-generator";

async function main() {
  const posts = await db.post.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      content: true,
      type: true,
      isTamil: true,
      category: {
        select: {
          name: true,
          slug: true,
          color: true,
        },
      },
    },
    orderBy: { publishedAt: "desc" },
  });

  console.log(`Rendering bespoke 100% topic-matched covers for ${posts.length} published posts...`);
  const outputDir = path.resolve(process.cwd(), "public/images/posts");
  const mapping = await renderTopicCoversWithChrome(posts, outputDir);

  let updated = 0;
  for (const post of posts) {
    const newUrl = mapping.get(post.id);
    if (!newUrl) continue;
    await db.post.update({
      where: { id: post.id },
      data: { featuredImage: newUrl },
    });
    updated++;
  }

  console.log(`DONE: Rendered and linked ${updated}/${posts.length} topic-matched covers in ${outputDir}`);
}

main()
  .catch((err) => {
    console.error("Failed rendering topic covers:", err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
