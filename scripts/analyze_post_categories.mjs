import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const posts = await prisma.post.findMany({
    select: { id: true, title: true, slug: true, featuredImage: true, category: { select: { name: true } }, isTamil: true },
    orderBy: { publishedAt: 'desc' },
  });
  console.log(`Total posts: ${posts.length}`);
  const catCounts = {};
  posts.forEach(p => {
    const c = p.category?.name || 'Uncategorized';
    catCounts[c] = (catCounts[c] || 0) + 1;
  });
  console.log('Categories:', catCounts);
}

main().finally(() => prisma.$disconnect());
