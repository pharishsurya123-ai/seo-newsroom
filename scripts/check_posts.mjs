import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const posts = await prisma.post.findMany({
    select: { id: true, title: true, slug: true, featuredImage: true, category: true, isTamil: true },
    orderBy: { publishedAt: 'desc' },
    take: 30
  });
  console.log(`Top ${posts.length} posts:`);
  posts.forEach((p, i) => console.log(`${i + 1}. [${p.category?.name || 'NoCat'}] "${p.title}" => ${p.featuredImage}`));
}

main().finally(() => prisma.$disconnect());
