import { db } from "../src/lib/db";

async function main() {
  const total = await db.post.count();
  const published = await db.post.count({ where: { status: "PUBLISHED" } });
  const draft = await db.post.count({ where: { status: "DRAFT" } });
  
  const posts = await db.post.findMany({
    select: {
      id: true,
      title: true,
      type: true,
      status: true,
      publishedAt: true,
      createdAt: true,
      slug: true,
    },
    orderBy: { publishedAt: "desc" },
  });

  console.log("=== DB SUMMARY ===");
  console.log({ total, published, draft });
  console.log(`\n=== ALL POSTS (${posts.length}) ===`);
  posts.forEach((p, i) => {
    console.log(`${i + 1}. [${p.status}] [${p.type}] [${p.publishedAt?.toISOString() || "NO DATE"}] ${p.title} (/blog/${p.slug})`);
  });
}

main().catch(console.error).finally(() => db.$disconnect());
