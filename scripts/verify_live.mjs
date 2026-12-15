async function test() {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  const res = await fetch('https://seo-newsroom.vercel.app/');
  console.log('Homepage status:', res.status);
  const text = await res.text();
  const matches = [...text.matchAll(/\/images\/webdoux\/[a-zA-Z0-9._-]+/g)].map(m => m[0]);
  console.log('Webdoux image references on homepage:', matches.length);
  console.log('Sample images:', [...new Set(matches)].slice(0, 10));

  const blogRes = await fetch('https://seo-newsroom.vercel.app/blog');
  console.log('/blog status:', blogRes.status);
  const blogText = await blogRes.text();
  const blogMatches = [...blogText.matchAll(/\/images\/webdoux\/[a-zA-Z0-9._-]+/g)].map(m => m[0]);
  console.log('Webdoux images on /blog:', blogMatches.length);

  // Test an actual image directly:
  const imgRes = await fetch('https://seo-newsroom.vercel.app/images/webdoux/blog-2-img.webp');
  console.log('Image /images/webdoux/blog-2-img.webp status:', imgRes.status, 'size:', imgRes.headers.get('content-length'));
}
test();
