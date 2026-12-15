const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const posts = await prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    select: { id: true, title: true, slug: true, type: true, status: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' }
  });
  console.log('Total Published Posts:', posts.length);
  posts.forEach((p, idx) => {
    const prefix = p.type === 'BLOG' ? 'blog' : 'news';
    console.log(`${idx + 1}. [${p.type}] https://seo-newsroom.vercel.app/${prefix}/${p.slug}`);
  });

  const categories = await prisma.category.findMany({ select: { slug: true } });
  console.log('\nCategories:', categories.length);
  categories.forEach(c => console.log(`- https://seo-newsroom.vercel.app/category/${c.slug}`));

  const tags = await prisma.tag.findMany({ select: { slug: true } });
  console.log('\nTags:', tags.length);
  tags.forEach(t => console.log(`- https://seo-newsroom.vercel.app/tag/${t.slug}`));
}

main().catch(console.error).finally(() => prisma.$disconnect());
