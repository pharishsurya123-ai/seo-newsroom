import * as cheerio from "cheerio";
import {
  getAuthorPublicSlug,
  normalizeLinkedinHref,
  normalizeTwitterHref,
} from "./author-utils";

interface ArticleSchemaInput {
  post: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    isTamil: boolean;
    publishedAt?: Date | null;
    updatedAt: Date;
    author: {
      id: string;
      name: string;
      bio?: string | null;
      role?: string | null;
      twitter?: string | null;
      linkedin?: string | null;
    };
    category: { name: string; slug: string };
  };
  routeType: "blog" | "news";
  resolvedImage: string;
}

const BASE_URL = "https://seonewsroom.in";

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${BASE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

/**
 * Extracts question-and-answer pairs from HTML headings (H2/H3 ending with '?' or inside FAQ sections)
 * so articles automatically emit valid FAQPage JSON-LD alongside BlogPosting/NewsArticle & BreadcrumbList.
 */
function extractFaqPairs(html: string): { question: string; answer: string }[] {
  try {
    const $ = cheerio.load(html || "");
    const faqs: { question: string; answer: string }[] = [];
    const seen = new Set<string>();

    $("h2, h3").each((_, el) => {
      if (faqs.length >= 6) return;
      const q = $(el).text().replace(/\s+/g, " ").trim();
      if (!q || !q.includes("?") || q.length < 12) return;

      const key = q.toLowerCase();
      if (seen.has(key)) return;

      const answerParts: string[] = [];
      let nextEl = $(el).next();
      while (nextEl.length > 0 && !nextEl.is("h1, h2, h3")) {
        const text = nextEl.text().replace(/\s+/g, " ").trim();
        if (text) answerParts.push(text);
        if (answerParts.join(" ").length > 350) break;
        nextEl = nextEl.next();
      }

      const answer = answerParts.join(" ").trim();
      if (answer.length >= 25) {
        seen.add(key);
        faqs.push({ question: q, answer });
      }
    });

    return faqs;
  } catch {
    return [];
  }
}

export function buildArticleSchemaGraph({ post, routeType, resolvedImage }: ArticleSchemaInput) {
  const articleUrl = `${BASE_URL}/${routeType}/${post.slug}`;
  const isNews = routeType === "news";

  const plainText = (post.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;

  const sameAs: string[] = [];
  const tw = normalizeTwitterHref(post.author.twitter);
  const li = normalizeLinkedinHref(post.author.linkedin);
  if (tw) sameAs.push(tw);
  if (li) sameAs.push(li);

  const authorSlug = getAuthorPublicSlug(post.author.name);
  const authorNode: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${BASE_URL}/authors/${authorSlug}#person`,
    name: post.author.name,
    url: `${BASE_URL}/authors/${authorSlug}`,
    jobTitle: post.author.role === "ADMIN" ? "Founder & Managing SEO Editor" : "SEO Analyst & Contributor",
    knowsAbout: ["Search Engine Optimization", "Google Core Updates", "Technical SEO", "Answer Engine Optimization", "Generative Engine Optimization"],
  };
  if (post.author.bio) authorNode.description = post.author.bio;
  if (sameAs.length > 0) authorNode.sameAs = sameAs;

  const articleNode: Record<string, unknown> = {
    "@type": isNews ? "NewsArticle" : "BlogPosting",
    "@id": `${articleUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    image: [resolvedImage],
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    inLanguage: post.isTamil ? "ta" : "en",
    articleSection: post.category.name,
    isAccessibleForFree: true,
    ...(wordCount > 0 ? { wordCount } : {}),
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".article-tldr", ".article-prose > p:first-of-type"],
    },
    author: authorNode,
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": `${BASE_URL}/#organization`,
      name: "SEO Newsroom",
      url: BASE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/icon-512.png`,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  };

  const breadcrumbItems = isNews
    ? [
        { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
        { "@type": "ListItem", position: 2, name: "News", item: `${BASE_URL}/news` },
        {
          "@type": "ListItem",
          position: 3,
          name: post.category.name,
          item: `${BASE_URL}/category/${post.category.slug}`,
        },
        { "@type": "ListItem", position: 4, name: post.title, item: articleUrl },
      ]
    : [
        { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog & Opinion", item: `${BASE_URL}/blog` },
        {
          "@type": "ListItem",
          position: 3,
          name: post.category.name,
          item: `${BASE_URL}/category/${post.category.slug}`,
        },
        { "@type": "ListItem", position: 4, name: post.title, item: articleUrl },
      ];

  const graph: Record<string, unknown>[] = [
    articleNode,
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems,
    },
  ];

  const faqs = extractFaqPairs(post.content);
  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
