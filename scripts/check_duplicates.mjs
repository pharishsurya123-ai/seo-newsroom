import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function check() {
  const posts = await prisma.post.findMany({
    select: { id: true, title: true, slug: true, featuredImage: true },
    orderBy: { publishedAt: 'desc' }
  });

  const imgMap = new Map();
  const duplicates = [];

  for (const p of posts) {
    const img = p.featuredImage;
    if (imgMap.has(img)) {
      duplicates.push({ img, post1: imgMap.get(img), post2: p });
    } else {
      imgMap.set(img, p);
    }
  }

  console.log(`Total posts: ${posts.length}`);
  console.log(`Unique images: ${imgMap.size}`);
  console.log(`Duplicates found: ${duplicates.length}`);

  if (duplicates.length > 0) {
    console.log('\nDuplicates details:');
    duplicates.forEach((d, i) => {
      console.log(`${i + 1}. Image "${d.img}" shared by:`);
      console.log(`   - "${d.post1.title}" (${d.post1.slug})`);
      console.log(`   - "${d.post2.title}" (${d.post2.slug})`);
    });
  }
}

check().finally(() => prisma.$disconnect());
