async function check() {
  const res = await fetch('https://seo-newsroom.vercel.app/');
  const html = await res.text();
  const cssMatch = html.match(/href="(\/_next\/static\/css\/[^"]+\.css)"/);
  if (cssMatch) {
    const cssRes = await fetch('https://seo-newsroom.vercel.app' + cssMatch[1]);
    const css = await cssRes.text();
    console.log('Live CSS has 18s marquee animation:', css.includes('18s'));
  }
}
check();
