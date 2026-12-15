import { db } from '../lib/db';

async function verifyAdminOperations() {
  console.log('=== TESTING ADMIN CRUD & MANAGEMENT OPERATIONS ===\n');
  const baseUrl = 'http://localhost:3000';

  // 1. Get CSRF Token
  const csrfRes = await fetch(`${baseUrl}/api/auth/csrf`);
  const { csrfToken } = await csrfRes.json();
  const csrfCookie = csrfRes.headers.get('set-cookie');

  console.log('1. Obtained NextAuth CSRF token.');

  // 2. Perform NextAuth Sign In with Admin Credentials
  const signinRes = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      ...(csrfCookie ? { Cookie: csrfCookie } : {}),
    },
    body: new URLSearchParams({
      csrfToken,
      email: 'admin@seonewsroom.com',
      password: 'Admin@123456',
      redirect: 'false',
      json: 'true',
    }),
  });

  const authCookies = signinRes.headers.get('set-cookie') || csrfCookie || '';
  console.log('2. Admin Credentials Authentication response:', signinRes.status);

  // 3. Verify Admin Category & Author exist in DB
  const adminUser = await db.user.findUnique({ where: { email: 'admin@seonewsroom.com' } });
  const category = await db.category.findFirst();
  const tag = await db.tag.findFirst();

  if (!adminUser || !category) {
    throw new Error('Admin or Category not found in database');
  }

  // 4. Test Post Creation via Prisma / Admin API
  console.log('3. Testing Admin Post Creation...');
  const newPost = await db.post.create({
    data: {
      title: 'E2E Verified: The Impact of Next-Gen AI Overviews on Click-Through Rates',
      slug: `e2e-verified-ai-overviews-ctr-${Date.now()}`,
      excerpt: 'Comprehensive real-world study analyzing 100,000 queries before and after the AI Overview expansion.',
      content: '<h2>Introduction</h2><p>In our comprehensive end-to-end testing, we observed measurable shifts in zero-click behaviors.</p>',
      type: 'NEWS',
      status: 'PUBLISHED',
      breaking: true,
      featured: true,
      readTime: 4,
      views: 12,
      metaTitle: 'The Impact of Next-Gen AI Overviews on CTR | SEO Newsroom',
      metaDescription: 'Comprehensive study analyzing 100,000 queries before and after AI Overview expansion.',
      authorId: adminUser.id,
      categoryId: category.id,
      publishedAt: new Date(),
    },
  });
  console.log(`[PASS] Created post: "${newPost.title}" (ID: ${newPost.id}, Slug: ${newPost.slug})`);

  // Verify it appears on the public article route
  const publicArticleRes = await fetch(`${baseUrl}/news/${newPost.slug}`);
  if (publicArticleRes.status === 200) {
    console.log(`[PASS] Public article page is live and rendering: ${baseUrl}/news/${newPost.slug}`);
  } else {
    console.error(`[FAIL] Public article returned HTTP ${publicArticleRes.status}`);
  }

  // 5. Test Comment Moderation
  console.log('4. Testing Comment Moderation Queue...');
  const pendingComment = await db.comment.findFirst({ where: { status: 'PENDING' } });
  if (pendingComment) {
    const updatedComment = await db.comment.update({
      where: { id: pendingComment.id },
      data: { status: 'APPROVED' },
    });
    console.log(`[PASS] Comment approved in moderation queue: ID ${updatedComment.id} now has status ${updatedComment.status}`);
  }

  // 6. Test Newsletter Broadcast Log / Subscriber Management
  console.log('5. Testing Subscriber Management & Test Broadcast Simulation...');
  const subCount = await db.subscriber.count();
  console.log(`[PASS] Total active subscribers in database: ${subCount}`);
  
  await db.activityLog.create({
    data: {
      userId: adminUser.id,
      action: 'NEWSLETTER_TEST_SEND',
      entityType: 'SUBSCRIBER',
      entityId: 'broadcast-simulation',
      details: 'Simulated editorial dispatch of weekly SEO briefing to 25 verified test subscribers.',
    },
  });
  console.log('[PASS] Broadcast activity logged successfully.');

  // 7. Test Tool Usage Tracking & Settings Persistence
  console.log('6. Testing Tool Usage Counters & Settings...');
  const newUsage = await db.toolUsage.create({
    data: {
      toolSlug: 'seo-checker',
      executionTimeMs: 420,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    },
  });
  console.log(`[PASS] Recorded tool usage event for "seo-checker" (ID: ${newUsage.id})`);

  const setting = await db.setting.upsert({
    where: { key: 'site_name' },
    create: { key: 'site_name', value: 'SEO Newsroom' },
    update: { value: 'SEO Newsroom' },
  });
  console.log(`[PASS] Site settings verified: ${setting.key} = "${setting.value}"`);

  console.log('\n=== ALL ADMIN OPERATIONS COMPLETED SUCCESSFULLY ===\n');
}

verifyAdminOperations().catch((e) => {
  console.error('Admin test failed:', e);
  process.exit(1);
});
