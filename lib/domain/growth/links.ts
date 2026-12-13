/**
 * A link that says where a visitor came from.
 *
 * Counting happens in ONE place, the product's own records (an organisation's
 * request keeps the campaign it arrived with), never by adding up what each
 * platform reports. So every link the back office hands out carries the
 * standard campaign parameters, and the page that takes a request reads them
 * back (`campaignOf`).
 */

export type Campaign = {
  /** Where the link is placed: `linkedin`, `x`, `mail`, `newsletter`. */
  source: string;
  /** What kind of placement: `social`, `email`, `referral`. */
  medium: string;
  /** The effort it belongs to: `care-pilot-2026-12`, `polite-words`. */
  campaign: string;
  /** Which variant: the post's or the mail step's id. */
  content?: string;
};

const SLUG = /[^a-z0-9._-]+/g;
const slug = (value: string) => value.toLowerCase().replace(SLUG, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export function tracked(url: string, c: Campaign): string {
  const u = new URL(url);
  u.searchParams.set("utm_source", slug(c.source));
  u.searchParams.set("utm_medium", slug(c.medium));
  u.searchParams.set("utm_campaign", slug(c.campaign));
  if (c.content) u.searchParams.set("utm_content", slug(c.content));
  return u.toString();
}

/**
 * The campaign a page was reached with, as one short string to keep with a
 * request (`source/medium/campaign/content`), or null when it carries none.
 * Only the four standard keys are read, each cut to its slug: nothing a
 * visitor types into a URL lands in the database as it was typed.
 */
export function campaignOf(search: string | URLSearchParams): string | null {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const parts = ["utm_source", "utm_medium", "utm_campaign", "utm_content"].map((k) => slug(params.get(k) ?? ""));
  if (!parts[0] && !parts[2]) return null;
  return parts.join("/").replace(/\/+$/, "");
}
