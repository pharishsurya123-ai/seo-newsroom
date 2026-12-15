async function triggerIndexing() {
  const baseUrl = "https://seo-newsroom.vercel.app";
  const sitemapUrl = `${baseUrl}/sitemap.xml`;

  console.log("=== STARTING GOOGLE & SEARCH ENGINE INDEX DISPATCH ===");
  console.log("Target Sitemap:", sitemapUrl);

  // 1. Google Ping
  try {
    const googlePingUrl = `https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`;
    console.log("\n1. Pinging Google Sitemap endpoint:", googlePingUrl);
    const gRes = await fetch(googlePingUrl, { method: "GET" });
    console.log("Google Ping Status:", gRes.status, gRes.statusText);
  } catch (e) {
    console.log("Google Ping Notice:", e.message);
  }

  // 2. Bing Ping
  try {
    const bingPingUrl = `https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`;
    console.log("\n2. Pinging Bing Sitemap endpoint:", bingPingUrl);
    const bRes = await fetch(bingPingUrl, { method: "GET" });
    console.log("Bing Ping Status:", bRes.status, bRes.statusText);
  } catch (e) {
    console.log("Bing Ping Notice:", e.message);
  }

  // 3. IndexNow API for instant push of top blog posts
  try {
    console.log("\n3. Submitting batch URLs to IndexNow API (Bing, Yandex, Seznam, Naver)...");
    const smRes = await fetch(sitemapUrl);
    const xml = await smRes.text();
    const urls = (xml.match(/<loc>(.*?)<\/loc>/g) || []).map(u => u.replace(/<\/?loc>/g, ''));
    console.log(`Extracted ${urls.length} URLs from sitemap.`);

    const payload = {
      host: "seo-newsroom.vercel.app",
      key: "seonewsroom-indexnow-key-2026",
      keyLocation: `${baseUrl}/seonewsroom-indexnow-key-2026.txt`,
      urlList: urls.slice(0, 100)
    };

    const inRes = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload)
    });
    console.log("IndexNow API Response Status:", inRes.status, inRes.statusText);
    const inText = await inRes.text();
    console.log("IndexNow API Response Body:", inText || "(empty OK)");
  } catch (e) {
    console.log("IndexNow Notice:", e.message);
  }

  console.log("\n=== DISPATCH COMPLETE ===");
}

triggerIndexing();
