/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "pixabay.com",
      },
      {
        protocol: "https",
        hostname: "cdn.pixabay.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "seo-newsroom.vercel.app",
          },
        ],
        destination: "https://seonewsroom.in/:path*",
        permanent: true,
      },
      // Consolidate duplicate / cannibalizing posts via 301 permanent redirects
      {
        source: "/blog/enterprise-crawl-budget-faceted-navigation-2",
        destination: "/blog/enterprise-crawl-budget-faceted-navigation",
        permanent: true,
      },
      {
        source: "/blog/enterprise-crawl-budget-faceted-navigation-3",
        destination: "/blog/enterprise-crawl-budget-faceted-navigation",
        permanent: true,
      },
      {
        source: "/blog/enterprise-crawl-budget-optimization-faceted-navigation-324300",
        destination: "/blog/enterprise-crawl-budget-faceted-navigation",
        permanent: true,
      },
      {
        source: "/blog/enterprise-crawl-budget-optimization-faceted-navigation-6902357",
        destination: "/blog/enterprise-crawl-budget-faceted-navigation",
        permanent: true,
      },
      {
        source: "/blog/google-information-gain-seo-ranking-signal-unique-data-356704",
        destination: "/blog/google-information-gain-seo-ranking-signal",
        permanent: true,
      },
      {
        source: "/blog/google-information-gain-seo-signal-807511",
        destination: "/blog/google-information-gain-seo-ranking-signal",
        permanent: true,
      },
      {
        source: "/blog/crawled-currently-not-indexed-fix-2026",
        destination: "/blog/crawled-currently-not-indexed-fix",
        permanent: true,
      },
      {
        source: "/blog/discovered-currently-not-indexed-fix-2026",
        destination: "/blog/discovered-currently-not-indexed-fix",
        permanent: true,
      },
      {
        source: "/blog/shared-ai-training-control-710769",
        destination: "/news/shared-ai-training-control-seo",
        permanent: true,
      },
      {
        source: "/blog/tamil-seo-voice-search-aeo-optimization-571659",
        destination: "/blog/tamil-seo-voice-search-aeo-optimization-2026",
        permanent: true,
      },
      {
        source: "/blog/tamil-seo-voice-search-aeo-guide-5689345",
        destination: "/blog/tamil-seo-voice-search-aeo-optimization-2026",
        permanent: true,
      },
      {
        source: "/news/google-ai-click-data-dashboard-955398",
        destination: "/news/google-ai-click-data-search-console-354491",
        permanent: true,
      },
      {
        source: "/news/site-reputation-abuse-policy-penalty-google-585849",
        destination: "/news/site-reputation-abuse-policy-penalty-google-parasite-seo-enforcement-786647",
        permanent: true,
      },
      {
        source: "/news/site-reputation-abuse-parasite-seo-google-suppression-5943630",
        destination: "/news/site-reputation-abuse-policy-penalty-google-parasite-seo-enforcement-786647",
        permanent: true,
      },
      {
        source: "/news/seo-google-december-2026-core-update-eco-volatility-synthetic-reviews-696795",
        destination: "/news/google-december-2026-core-update-ecommerce-volatility-synthetic-reviews-169219",
        permanent: true,
      },
      {
        source: "/news/google-december-2026-core-update-preparation-638984",
        destination: "/news/google-december-2026-core-update-rollout-begins",
        permanent: true,
      },
      {
        source: "/news/google-november-2026-core-update-forensic-ai-citation-winners-losers-3294589",
        destination: "/news/google-november-2026-core-update-full-forensic-analysis",
        permanent: true,
      },
      {
        source: "/news/google-november-2026-core-update-recovery-guide-757794",
        destination: "/news/google-november-2026-core-update-full-forensic-analysis",
        permanent: true,
      },
      {
        source: "/authors/harish-p",
        destination: "/authors/harish-seo",
        permanent: true,
      },
      {
        source: "/authors/elena-rostova",
        destination: "/authors/harish-seo",
        permanent: true,
      },
      {
        source: "/authors/marcus-vance",
        destination: "/authors/harish-seo",
        permanent: true,
      },
      {
        source: "/authors/rajesh-kumar",
        destination: "/authors/harish-seo",
        permanent: true,
      },
      {
        source: "/authors/sarah-jenkins",
        destination: "/authors/harish-seo",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
