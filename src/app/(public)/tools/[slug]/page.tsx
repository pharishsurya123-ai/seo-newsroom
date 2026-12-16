import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { SeoCheckerTool } from "@/components/tools/SeoCheckerTool";
import { MetaTagLengthTool } from "@/components/tools/MetaTagLengthTool";
import { SerpPreviewTool } from "@/components/tools/SerpPreviewTool";
import { KeywordDensityTool } from "@/components/tools/KeywordDensityTool";
import { SlugGeneratorTool } from "@/components/tools/SlugGeneratorTool";
import { RobotsValidatorTool } from "@/components/tools/RobotsValidatorTool";
import { UtmBuilderTool } from "@/components/tools/UtmBuilderTool";
import { SchemaGeneratorTool } from "@/components/tools/SchemaGeneratorTool";
import { RedirectCheckerTool } from "@/components/tools/RedirectCheckerTool";
import { KeywordResearchTool } from "@/components/tools/KeywordResearchTool";
import { DomainAgeCheckerTool } from "@/components/tools/DomainAgeCheckerTool";
import { DnsHostingCheckerTool } from "@/components/tools/DnsHostingCheckerTool";
import { BrokenLinkCheckerTool } from "@/components/tools/BrokenLinkCheckerTool";
import { XmlSitemapGeneratorTool } from "@/components/tools/XmlSitemapGeneratorTool";
import { OpenGraphCheckerTool } from "@/components/tools/OpenGraphCheckerTool";
import { AiContentToolsSuite } from "@/components/tools/AiContentToolsSuite";
import { TechnicalInspectorTool } from "@/components/tools/TechnicalInspectorTool";
import { ImageOptimizerTool } from "@/components/tools/ImageOptimizerTool";
import { RobotsGeneratorTool } from "@/components/tools/RobotsGeneratorTool";
import { TextUtilitiesTool } from "@/components/tools/TextUtilitiesTool";
import { DevFormattersTool } from "@/components/tools/DevFormattersTool";
import { CalculatorsAndEmojiTool } from "@/components/tools/CalculatorsAndEmojiTool";
import { AuthorityAndBacklinksTool } from "@/components/tools/AuthorityAndBacklinksTool";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";

interface Props {
  params: { slug: string };
}

const NON_SEO_TOOL_SLUGS = new Set([
  "paraphrasing-tool",
  "ai-humanizer",
  "ai-content-detector",
  "binary-text-converter",
  "age-hours-calculator",
  "emoji-picker",
  "citation-generator",
]);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = TOOLS_CATALOG.find((t) => t.slug === params.slug);
  if (!tool) return { title: "Tool Not Found" };

  const isIndexable = !NON_SEO_TOOL_SLUGS.has(params.slug);

  return {
    title: { absolute: tool.metaTitle },
    description: tool.desc,
    alternates: { canonical: `/tools/${params.slug}` },
    robots: { index: isIndexable, follow: true },
    openGraph: {
      type: "website",
      url: `/tools/${params.slug}`,
      title: tool.metaTitle,
      description: tool.desc,
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: tool.metaTitle,
      description: tool.desc,
      images: ["/opengraph-image"],
    },
  };
}

export default function ToolPage({ params }: Props) {
  const tool = TOOLS_CATALOG.find((t) => t.slug === params.slug);
  if (!tool) {
    notFound();
  }

  const meta = {
    title: tool.metaTitle,
    h1: tool.h1,
    desc: tool.desc,
    keywords: tool.keywords,
  };

  const renderTool = () => {
    switch (params.slug) {
      case "seo-checker":
        return <SeoCheckerTool />;
      case "meta-tag-length":
        return <MetaTagLengthTool />;
      case "serp-preview":
        return <SerpPreviewTool />;
      case "keyword-density":
        return <KeywordDensityTool />;
      case "slug-generator":
        return <SlugGeneratorTool />;
      case "robots-txt-validator":
        return <RobotsValidatorTool />;
      case "utm-builder":
        return <UtmBuilderTool />;
      case "schema-generator":
        return <SchemaGeneratorTool />;
      case "redirect-checker":
        return <RedirectCheckerTool />;
      case "keyword-research":
        return <KeywordResearchTool />;
      case "domain-age-checker":
        return <DomainAgeCheckerTool />;
      case "dns-hosting-checker":
        return <DnsHostingCheckerTool />;
      case "broken-link-checker":
        return <BrokenLinkCheckerTool />;
      case "xml-sitemap-generator":
        return <XmlSitemapGeneratorTool />;
      case "open-graph-checker":
        return <OpenGraphCheckerTool />;
      case "ai-content-tools":
        return <AiContentToolsSuite defaultMode="grammar" />;
      case "paraphrasing-tool":
        return <AiContentToolsSuite defaultMode="rewrite" />;
      case "ai-humanizer":
        return <AiContentToolsSuite defaultMode="humanize" />;
      case "ai-content-detector":
        return <AiContentToolsSuite defaultMode="ai-detect" />;
      case "ai-writer":
        return <AiContentToolsSuite defaultMode="ai-write" />;
      case "server-status-checker":
        return <TechnicalInspectorTool defaultMode="server" />;
      case "mobile-friendly-test":
        return <TechnicalInspectorTool defaultMode="mobile" />;
      case "website-page-snooper":
        return <TechnicalInspectorTool defaultMode="snooper" />;
      case "online-ping-website-tool":
        return <TechnicalInspectorTool defaultMode="ping" />;
      case "robots-txt-generator":
        return <RobotsGeneratorTool />;
      case "word-counter-case-converter":
        return <TextUtilitiesTool defaultTab="counter" />;
      case "citation-generator":
        return <TextUtilitiesTool defaultTab="citation" />;
      case "binary-text-converter":
        return <TextUtilitiesTool defaultTab="binary" />;
      case "image-compressor":
        return <ImageOptimizerTool defaultTab="compress" />;
      case "image-converter":
        return <ImageOptimizerTool defaultTab="convert" />;
      case "favicon-generator":
        return <ImageOptimizerTool defaultTab="favicon" />;
      case "json-html-viewer":
        return <DevFormattersTool defaultTab="json" />;
      case "age-hours-calculator":
        return <CalculatorsAndEmojiTool defaultTab="age" />;
      case "emoji-picker":
        return <CalculatorsAndEmojiTool defaultTab="emoji" />;
      case "domain-authority-checker":
        return <AuthorityAndBacklinksTool defaultTab="authority" />;
      case "backlink-checker":
        return <AuthorityAndBacklinksTool defaultTab="backlinks" />;
      default:
        return null;
    }
  };

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Free SEO Tools", path: "/tools" },
    { name: meta.h1, path: `/tools/${params.slug}` },
  ]);

  const toolJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: meta.h1,
    applicationCategory: "WebApplication",
    operatingSystem: "Any",
    url: `https://seonewsroom.in/tools/${params.slug}`,
    description: meta.desc,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: { "@id": "https://seonewsroom.in/#organization" },
  };

  return (
    <div className="py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              { "@type": breadcrumbJsonLd["@type"], itemListElement: breadcrumbJsonLd.itemListElement },
              {
                "@type": toolJsonLd["@type"],
                name: toolJsonLd.name,
                applicationCategory: toolJsonLd.applicationCategory,
                operatingSystem: toolJsonLd.operatingSystem,
                url: toolJsonLd.url,
                description: toolJsonLd.description,
                offers: toolJsonLd.offers,
                publisher: toolJsonLd.publisher,
              },
            ],
          }),
        }}
      />
      <div className="container mx-auto px-4 max-w-5xl space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link href="/tools" className="hover:text-foreground">Tools Suite</Link>
          <span>/</span>
          <span className="text-foreground font-medium">{meta.h1}</span>
        </nav>

        {/* Server-rendered Tool H1 Header */}
        <header className="space-y-2 border-b border-border pb-5">
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight leading-tight">
            {meta.h1}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
            {meta.desc}
          </p>
        </header>

        {/* Dynamic Tool Component */}
        {renderTool()}
      </div>
    </div>
  );
}
