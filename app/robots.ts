import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/config/site.ts";
import { LOCALES } from "../lib/i18n/locales.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner reads this
// file directly (`lib/http/robots.test.ts`), and the alias only resolves in Next.

/**
 * Pages for one person or for the operator, never for a search engine: the
 * owner's and organisers' screens, a reader's own portal and settings, and
 * the API. They also refuse strangers or set noindex; this keeps crawlers
 * from spending their visits on them at all.
 */
const PRIVATE = ["owner", "manage", "portal", "account", "settings"];

export function disallowed(): string[] {
  return ["/api/", ...LOCALES.flatMap((locale) => PRIVATE.map((page) => `/${locale}/${page}`))];
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: disallowed() },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
