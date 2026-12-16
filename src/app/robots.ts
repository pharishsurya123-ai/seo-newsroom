import { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();
  const disallowed = ["/admin/", "/api/", "/saved", "/search"];
  const publicAllow = ["/", "/api/media/"];
  const aiAllow = ["/", "/api/media/", "/llms.txt"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: publicAllow,
        disallow: disallowed,
      },
      {
        userAgent: "Googlebot-News",
        allow: publicAllow,
        disallow: disallowed,
      },
      {
        userAgent: "GPTBot",
        allow: aiAllow,
        disallow: disallowed,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: aiAllow,
        disallow: disallowed,
      },
      {
        userAgent: "ChatGPT-User",
        allow: aiAllow,
        disallow: disallowed,
      },
      {
        userAgent: "PerplexityBot",
        allow: aiAllow,
        disallow: disallowed,
      },
      {
        userAgent: "ClaudeBot",
        allow: aiAllow,
        disallow: disallowed,
      },
      {
        userAgent: "Google-Extended",
        allow: aiAllow,
        disallow: disallowed,
      },
      {
        userAgent: "Applebot-Extended",
        allow: publicAllow,
        disallow: disallowed,
      },
    ],
    sitemap: [`${baseUrl}/sitemap.xml`, `${baseUrl}/news-sitemap.xml`],
  };
}
