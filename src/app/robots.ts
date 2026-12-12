import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// Personal, transactional and filtered URLs add nothing to any index.
const PRIVATE = ["/admin", "/api/", "/*/cart", "/*/checkout", "/*/account", "/*/search"];

/**
 * Search engines and the crawlers behind AI answers (ChatGPT, Claude, Gemini,
 * Perplexity) are named explicitly: some only crawl where they are invited by
 * name, and being quotable by them is a goal of the site.
 */
const NAMED_BOTS = [
  "Googlebot",
  "Bingbot",
  "YandexBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "Google-Extended",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: NAMED_BOTS, allow: "/", disallow: PRIVATE },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
