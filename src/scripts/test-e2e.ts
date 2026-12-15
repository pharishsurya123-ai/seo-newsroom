import { db } from '../lib/db';

async function runTests() {
  console.log('=== STARTING SEO NEWSROOM END-TO-END VERIFICATION ===\n');
  const baseUrl = 'http://localhost:3000';
  let passed = 0;
  let failed = 0;

  async function testRoute(name: string, url: string, expectedStatus = 200) {
    try {
      const res = await fetch(url);
      if (res.status === expectedStatus) {
        console.log(`[PASS] ${name} -> ${url} (HTTP ${res.status})`);
        passed++;
        return await res.text();
      } else {
        console.error(`[FAIL] ${name} -> ${url} (Expected ${expectedStatus}, got ${res.status})`);
        failed++;
        return null;
      }
    } catch (err: any) {
      console.error(`[FAIL] ${name} -> ${url} (Error: ${err.message})`);
      failed++;
      return null;
    }
  }

  // 1. Test Key Public Pages
  console.log('--- 1. Testing Public Pages ---');
  await testRoute('Homepage', `${baseUrl}/`);
  await testRoute('News Index', `${baseUrl}/news`);
  await testRoute('Blog Index', `${baseUrl}/blog`);
  await testRoute('Updates Radar', `${baseUrl}/updates`);
  await testRoute('Tamil Section', `${baseUrl}/tamil`);
  await testRoute('Tools Hub', `${baseUrl}/tools`);
  await testRoute('Search Page', `${baseUrl}/search?q=google`);
  await testRoute('Authors Index', `${baseUrl}/authors`);
  await testRoute('About Page', `${baseUrl}/about`);
  await testRoute('Contact Page', `${baseUrl}/contact`);
  await testRoute('Write For Us', `${baseUrl}/write-for-us`);
  await testRoute('Saved Articles', `${baseUrl}/saved`);
  await testRoute('Privacy Policy', `${baseUrl}/privacy`);
  await testRoute('Terms of Service', `${baseUrl}/terms`);

  // 2. Test All 7 Tools Routes
  console.log('\n--- 2. Testing 7 Interactive SEO Tools ---');
  await testRoute('SEO Checker Tool', `${baseUrl}/tools/seo-checker`);
  await testRoute('Meta Tag Length Tool', `${baseUrl}/tools/meta-tag-length`);
  await testRoute('SERP Preview Tool', `${baseUrl}/tools/serp-preview`);
  await testRoute('Keyword Density Tool', `${baseUrl}/tools/keyword-density`);
  await testRoute('Slug Generator Tool', `${baseUrl}/tools/slug-generator`);
  await testRoute('Robots Validator Tool', `${baseUrl}/tools/robots-txt-validator`);
  await testRoute('UTM Builder Tool', `${baseUrl}/tools/utm-builder`);

  // 3. Technical SEO endpoints
  console.log('\n--- 3. Testing Technical SEO Endpoints ---');
  await testRoute('Sitemap XML', `${baseUrl}/sitemap.xml`);
  await testRoute('Robots TXT', `${baseUrl}/robots.txt`);
  await testRoute('RSS Feed XML', `${baseUrl}/feed.xml`);

  // 4. Test Sample Article Pages
  console.log('\n--- 4. Testing Dynamic Post Routes ---');
  const sampleNews = await db.post.findFirst({ where: { type: 'NEWS', status: 'PUBLISHED' } });
  if (sampleNews) {
    await testRoute(`News Article (${sampleNews.slug})`, `${baseUrl}/news/${sampleNews.slug}`);
  }
  const sampleBlog = await db.post.findFirst({ where: { type: 'BLOG', status: 'PUBLISHED' } });
  if (sampleBlog) {
    await testRoute(`Blog Article (${sampleBlog.slug})`, `${baseUrl}/blog/${sampleBlog.slug}`);
  }

  // 5. Test Live APIs
  console.log('\n--- 5. Testing Public API Endpoints ---');
  
  // Search API
  try {
    const searchRes = await fetch(`${baseUrl}/api/search?q=core`);
    const searchData = await searchRes.json();
    if (searchRes.ok && Array.isArray(searchData.results) && searchData.results.length > 0) {
      console.log(`[PASS] Live Search API: found ${searchData.results.length} articles matching "core"`);
      passed++;
    } else {
      console.error('[FAIL] Live Search API did not return results:', searchData);
      failed++;
    }
  } catch (e: any) {
    console.error('[FAIL] Search API error:', e.message);
    failed++;
  }

  // Newsletter Subscribe API
  try {
    const subEmail = `verifier-${Date.now()}@example.com`;
    const subRes = await fetch(`${baseUrl}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: subEmail, source: 'E2E_VERIFY' }),
    });
    const subData = await subRes.json();
    if (subRes.ok && subData.success) {
      console.log(`[PASS] Newsletter Subscribe API: successfully subscribed ${subEmail}`);
      passed++;
    } else {
      console.error('[FAIL] Newsletter Subscribe API failed:', subData);
      failed++;
    }
  } catch (e: any) {
    console.error('[FAIL] Subscribe API error:', e.message);
    failed++;
  }

  // Contact Form Submission API
  try {
    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sarah Connor',
        email: 'sarah@skynet.ai',
        subject: 'Press Inquiry regarding AEO',
        message: 'Hello SEO Newsroom team, love your in-depth GEO coverage! Interested in syndicated partnership.',
        type: 'CONTACT',
      }),
    });
    const contactData = await contactRes.json();
    if (contactRes.ok && contactData.success) {
      console.log(`[PASS] Contact Form API: message received, id=${contactData.data?.id}`);
      passed++;
    } else {
      console.error('[FAIL] Contact Form API failed:', contactData);
      failed++;
    }
  } catch (e: any) {
    console.error('[FAIL] Contact API error:', e.message);
    failed++;
  }

  // Comment Submission API
  try {
    if (sampleNews) {
      const commentRes = await fetch(`${baseUrl}/api/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: sampleNews.id,
          authorName: 'Alex Technical',
          authorEmail: 'alex@searchengine.test',
          content: 'This analysis of search ranking factors is incredibly accurate and thorough. Great work!',
        }),
      });
      const commentData = await commentRes.json();
      if (commentRes.ok && commentData.success && commentData.comment?.status === 'PENDING') {
        console.log(`[PASS] Comment API: submitted to moderation queue with id=${commentData.comment?.id}`);
        passed++;
      } else {
        console.error('[FAIL] Comment API failed:', commentData);
        failed++;
      }
    }
  } catch (e: any) {
    console.error('[FAIL] Comment API error:', e.message);
    failed++;
  }

  // Track View API
  try {
    if (sampleNews) {
      const viewRes = await fetch(`${baseUrl}/api/track-view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: sampleNews.id, path: `/news/${sampleNews.slug}` }),
      });
      const viewData = await viewRes.json();
      if (viewRes.ok && viewData.success) {
        console.log(`[PASS] Track View API: successfully recorded view`);
        passed++;
      } else {
        console.error('[FAIL] Track View API failed:', viewData);
        failed++;
      }
    }
  } catch (e: any) {
    console.error('[FAIL] Track View API error:', e.message);
    failed++;
  }

  // 6. Test Safe SSRF Protection in SEO Checker Tool
  console.log('\n--- 6. Testing SEO Checker Tool & SSRF Security Defense ---');
  try {
    // Attack test 1: Localhost SSRF attempt
    const ssrfRes = await fetch(`${baseUrl}/api/tools/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'http://127.0.0.1:3000/admin' }),
    });
    const ssrfData = await ssrfRes.json();
    if (!ssrfRes.ok && ssrfData.error) {
      console.log(`[PASS] SSRF Protection: blocked loopback address (127.0.0.1:3000) with msg: "${ssrfData.error}"`);
      passed++;
    } else {
      console.error('[FAIL] SSRF Protection did not block loopback address!');
      failed++;
    }
  } catch (e: any) {
    console.error('[FAIL] SSRF test error:', e.message);
    failed++;
  }

  try {
    // Attack test 2: Private network IP attempt
    const privateRes = await fetch(`${baseUrl}/api/tools/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'http://192.168.1.1/secret' }),
    });
    const privateData = await privateRes.json();
    if (!privateRes.ok && privateData.error) {
      console.log(`[PASS] SSRF Protection: blocked private network IP (192.168.1.1) with msg: "${privateData.error}"`);
      passed++;
    } else {
      console.error('[FAIL] SSRF Protection did not block private network!');
      failed++;
    }
  } catch (e: any) {
    console.error('[FAIL] Private network SSRF test error:', e.message);
    failed++;
  }

  // Legitimate audit test
  try {
    const auditRes = await fetch(`${baseUrl}/api/tools/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://example.com' }),
    });
    const auditData = await auditRes.json();
    if (auditRes.ok && auditData.success && typeof auditData.data?.overallScore === 'number') {
      console.log(`[PASS] SEO Checker Audit: successfully analyzed https://example.com (Overall Score: ${auditData.data.overallScore}/100, Title: "${auditData.data.title?.text}")`);
      passed++;
    } else {
      console.error('[FAIL] SEO Checker Audit failed:', auditData);
      failed++;
    }
  } catch (e: any) {
    console.error('[FAIL] SEO Checker Audit error:', e.message);
    failed++;
  }

  // 7. Verify Admin Login Page & Middleware Protection
  console.log('\n--- 7. Testing Admin Authentication & Middleware Guard ---');
  try {
    const adminGuardRes = await fetch(`${baseUrl}/admin/posts`, { redirect: 'manual' });
    if (adminGuardRes.status === 307 || adminGuardRes.status === 302) {
      const redirectLocation = adminGuardRes.headers.get('location');
      console.log(`[PASS] Middleware Guard: unauthenticated request to /admin/posts redirected to ${redirectLocation}`);
      passed++;
    } else {
      console.error(`[FAIL] Middleware Guard did not redirect unauthenticated user to /admin/posts (status: ${adminGuardRes.status})`);
      failed++;
    }
  } catch (e: any) {
    console.error('[FAIL] Middleware guard test error:', e.message);
    failed++;
  }

  await testRoute('Admin Login Page', `${baseUrl}/admin/login`);

  console.log(`\n=== VERIFICATION COMPLETE: ${passed} PASSED, ${failed} FAILED ===\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
