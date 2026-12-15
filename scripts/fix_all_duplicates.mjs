import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  const webdouxDir = path.join(process.cwd(), 'public', 'images', 'webdoux');
  const webdouxFiles = fs.readdirSync(webdouxDir).filter(f => {
    const ext = path.extname(f).toLowerCase();
    return ['.webp', '.jpg', '.jpeg', '.png'].includes(ext);
  }).map(f => `/images/webdoux/${f}`);

  const studioDir = path.join(process.cwd(), 'public', 'images', 'posts');
  const studioFiles = fs.readdirSync(studioDir).filter(f => {
    const ext = path.extname(f).toLowerCase();
    return ['.webp', '.jpg', '.jpeg', '.png'].includes(ext);
  }).map(f => `/images/posts/${f}`);

  // Total available pool of unique images
  const allAvailableImages = [...webdouxFiles, ...studioFiles];
  console.log(`Total unique image pool available: ${allAvailableImages.length}`);

  const posts = await prisma.post.findMany({
    orderBy: { publishedAt: 'desc' }
  });
  console.log(`Total posts to assign: ${posts.length}`);

  // We need to assign 1 unique image per post. 68 posts < 89 available images!
  // Priority assignments for top 4 cards (from user's screenshot)
  const topPinned = [
    { match: 'scaling-ai-agents-for-aeo-technical-checks', img: '/images/webdoux/blog-2-img.webp' }, // User Screenshot #1
    { match: 'ecommerce-seo-checklist-product-schema', img: '/images/webdoux/webdoux-blog-1.webp' }, // User Screenshot #4
    { match: 'google-december-2026-core-update-preparation', img: '/images/webdoux/blog-6-1.webp' }, // User Screenshot #3
    { match: 'social-media-ugc-citations', img: '/images/webdoux/blog-imagee.png' }, // User Screenshot #2
  ];

  const assignedMap = new Map(); // postId -> image
  const usedImages = new Set();

  // Pin top cards first
  for (const pin of topPinned) {
    const post = posts.find(p => p.slug.includes(pin.match));
    if (post && !usedImages.has(pin.img)) {
      assignedMap.set(post.id, pin.img);
      usedImages.add(pin.img);
    }
  }

  // Next, for any post that already has a unique webdoux or studio image, keep it if it is not duplicated
  const counts = new Map();
  for (const p of posts) {
    const img = p.featuredImage;
    if (img && (img.startsWith('/images/webdoux/') || img.startsWith('/images/posts/'))) {
      counts.set(img, (counts.get(img) || 0) + 1);
    }
  }

  for (const post of posts) {
    if (assignedMap.has(post.id)) continue;
    const currentImg = post.featuredImage;
    // If this image was only used once and not claimed by topPinned, keep it!
    if (currentImg && counts.get(currentImg) === 1 && !usedImages.has(currentImg) && allAvailableImages.includes(currentImg)) {
      assignedMap.set(post.id, currentImg);
      usedImages.add(currentImg);
    }
  }

  // Now, find all unused images from the pool
  const unusedPool = allAvailableImages.filter(img => !usedImages.has(img));
  console.log(`Unassigned posts needing unique images: ${posts.length - assignedMap.size}`);
  console.log(`Fresh unused images remaining in pool: ${unusedPool.length}`);

  // Assign fresh unique image for each remaining unassigned post
  for (const post of posts) {
    if (!assignedMap.has(post.id)) {
      const nextImg = unusedPool.shift();
      if (!nextImg) {
        throw new Error("Pool exhausted! Not enough unique images.");
      }
      assignedMap.set(post.id, nextImg);
      usedImages.add(nextImg);
    }
  }

  // Apply updates to database
  for (const post of posts) {
    const finalImg = assignedMap.get(post.id);
    await prisma.post.update({
      where: { id: post.id },
      data: {
        featuredImage: finalImg,
        ogImage: finalImg
      }
    });
  }

  console.log(`Successfully updated all ${posts.length} posts.`);
  console.log(`Total unique images used: ${usedImages.size}`);
  console.log(`Verification: Total posts (${posts.length}) === Unique images (${usedImages.size}) -> ${posts.length === usedImages.size ? 'ZERO DUPLICATES!' : 'WARNING'}`);
}

main().finally(() => prisma.$disconnect());
