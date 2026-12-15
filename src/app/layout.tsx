import type { Metadata } from "next";
import Script from "next/script";
import nextDynamic from "next/dynamic";
import { Inter, Plus_Jakarta_Sans, Newsreader, JetBrains_Mono, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { SecretAdminTrigger } from "@/components/public/SecretAdminTrigger";

const CommandPalette = nextDynamic(
  () => import("@/components/public/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
  adjustFontFallback: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-noto-tamil",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://seonewsroom.in"),
  title: {
    default: "SEO News, Google Updates & Free SEO Audit | SEO Newsroom",
    template: "%s | SEO Newsroom",
  },
  description:
    "Latest SEO news, daily Google Core Update alerts, AI Overviews (GEO) & Technical SEO guides—plus a free website SEO audit checker with PDF export.",
  keywords: [
    "seo news",
    "google seo news",
    "google algorithm update tracker",
    "free website seo audit tool",
    "free seo checker online",
    "AI Overviews SEO",
    "Schema Markup",
    "Tamil SEO",
  ],
  authors: [{ name: "SEO Newsroom Editorial Team" }],
  creator: "SEO Newsroom",
  publisher: "SEO Newsroom Media",
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "SEO Newsroom",
    title: "SEO Newsroom | Google Search News, GEO & Audit Tools",
    description:
      "Daily Google Core Update alerts, Technical SEO playbooks, AI Overviews & ChatGPT Search (GEO) strategies, plus 9 free website SEO audit utilities.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "SEO Newsroom Masthead",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEO Newsroom | Google Search News, GEO & Audit Tools",
    description:
      "Daily Google Core Update alerts, Technical SEO playbooks, AI Overviews & ChatGPT Search (GEO) strategies, plus 9 free website SEO audit utilities.",
    site: "@seonewsroom",
    creator: "@seonewsroom",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "o3tj1mfnH_ySpGa5ZT4SMLdEMOa7mGhkBGfFkDWo_zg",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLdWebsite = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://seonewsroom.in/#website",
        url: "https://seonewsroom.in",
        name: "SEO Newsroom",
        description:
          "Daily SEO news, Google Core Update alerts, Technical SEO & AI Overviews (GEO) guides, and free website SEO audit tools.",
        inLanguage: ["en-US", "ta-IN"],
        publisher: {
          "@id": "https://seonewsroom.in/#organization",
        },
        potentialAction: {
          "@type": "SearchAction",
          target: "https://seonewsroom.in/search?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "NewsMediaOrganization",
        "@id": "https://seonewsroom.in/#organization",
        name: "SEO Newsroom",
        url: "https://seonewsroom.in",
        publishingPrinciples: "https://seonewsroom.in/about",
        knowsAbout: [
          "Search Engine Optimization",
          "Google Algorithm Updates",
          "Google AI Overviews",
          "Generative Engine Optimization (GEO)",
          "Answer Engine Optimization (AEO)",
          "ChatGPT Search Ranking",
          "Technical SEO",
          "Core Web Vitals",
          "Schema.org JSON-LD",
          "Tamil SEO",
        ],
        logo: {
          "@type": "ImageObject",
          url: "https://seonewsroom.in/icon-512.png",
          width: 512,
          height: 512,
          caption: "SEO Newsroom Official Logo",
        },
        image: "https://seonewsroom.in/icon-512.png",
        sameAs: [
          "https://twitter.com/seonewsroom",
          "https://linkedin.com/company/seonewsroom",
          "https://github.com/seonewsroom",
        ],
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable} ${newsreader.variable} ${jetbrainsMono.variable} ${notoSansTamil.variable}`}
    >
      <head>
        <meta
          name="google-site-verification"
          content="dLYgKqtknY7z6xbAjna3HqJl7qN1gEcuGbyQwj7n5QE"
        />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#C8102E" />
        <meta name="application-name" content="SEO Newsroom" />
        <meta name="apple-mobile-web-app-title" content="SEO Newsroom" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebsite) }}
        />
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1166331616465703');
fbq('track', 'PageView');`,
          }}
        />
        {/* End Meta Pixel Code */}
        {/* Google AdSense Verification & Auto Ads */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9757616826035837"
          crossOrigin="anonymous"
        />
        {/* Google Tag / GA4 (GTM-5T8MN66N) */}
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-5T8MN66N"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-background text-foreground relative">
        <noscript>
          <img
            height={1}
            width={1}
            style={{ display: "none" }}
            alt=""
            src="https://www.facebook.com/tr?id=1166331616465703&ev=PageView&noscript=1"
          />
        </noscript>
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        )}
        <SecretAdminTrigger />
        <ThemeProvider>
          <ToastProvider>
            {children}
            <CommandPalette />
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
