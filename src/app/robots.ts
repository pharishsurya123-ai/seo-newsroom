import { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();
  const disallowed = ["/admin/", "/api/", "/saved", "/search"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "Googlebot-News",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: "GPTBot",
        allow: ["/", "/llms.txt"],
        disallow: disallowed,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: ["/", "/llms.txt"],
        disallow: disallowed,
      },
      {
        userAgent: "ChatGPT-User",
        allow: ["/", "/llms.txt"],
        disallow: disallowed,
      },
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/llms.txt"],
        disallow: disallowed,
      },
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/llms.txt"],
        disallow: disallowed,
      },
      {
        userAgent: "Google-Extended",
        allow: ["/", "/llms.txt"],
        disallow: disallowed,
      },
      {
        userAgent: "Applebot-Extended",
        allow: "/",
        disallow: disallowed,
      },
    ],
    sitemap: [`${baseUrl}/sitemap.xml`, `${baseUrl}/news-sitemap.xml`],
  };
}
