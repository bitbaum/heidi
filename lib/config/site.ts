import { brand } from "./brand.ts";

/** The hosts Heidi answers on while it moves to fragheidi.ch; both are trusted by sign-in. */
export const SITE_ORIGINS = ["https://heidi.orangecat.ch", "https://fragheidi.ch"] as const;

/** Used when no env value names the address, so a deploy with the old env changes nothing. */
const DEFAULT_SITE_URL = "https://heidi.orangecat.ch";

/**
 * The one place the deployed origin is decided: the first non-empty of
 * SITE_URL, AUTH_URL, NEXT_PUBLIC_SITE_URL, else the default. Trailing
 * slashes are dropped; anything that is not https (or plain http on loopback,
 * for a local or CI server) falls back to the default,
 * so no link is ever built from a bad value.
 *
 * Each is read by its literal name so the bundler can inline the public one
 * into the browser build; `next.config.mjs` copies the resolved value into
 * NEXT_PUBLIC_SITE_URL at build time, which is what client code sees.
 */
export function resolveSiteUrl(values: Record<string, string | undefined>): string {
  const raw = [values.SITE_URL, values.AUTH_URL, values.NEXT_PUBLIC_SITE_URL].find((v) => v && v.trim());
  const trimmed = raw?.trim().replace(/\/+$/, "") ?? "";
  try {
    const url = new URL(trimmed);
    // Plain http only for this machine itself (a dev or CI server): it never
    // leaves the box, and without it sign-in refuses the server's own pages.
    const loopback = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol === "https:" || loopback) && url.pathname === "/" && !url.search && !url.hash) return url.origin;
  } catch {
    // fall through to the default
  }
  return DEFAULT_SITE_URL;
}

export const SITE_URL = resolveSiteUrl({
  SITE_URL: process.env.SITE_URL,
  AUTH_URL: process.env.AUTH_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

/** The host alone, for words on a page ("Live at …"). */
export const SITE_HOST = new URL(SITE_URL).host;

/**
 * Origins sign-in trusts besides SITE_URL: both known hosts, plus any in
 * SITE_EXTRA_ORIGINS (comma-separated, https only).
 */
export function trustedSiteOrigins(extra: string | undefined = process.env.SITE_EXTRA_ORIGINS): string[] {
  const more = (extra ?? "")
    .split(",")
    .map((v) => v.trim())
    .flatMap((v) => {
      try {
        const u = new URL(v);
        return u.protocol === "https:" ? [u.origin] : [];
      } catch {
        return [];
      }
    });
  return [...new Set([...SITE_ORIGINS, ...more])];
}

/**
 * Where a page opened on the OTHER known host belongs, or null to stay.
 *
 * WHY. Sessions and the OrangeCat sign-in are tied to one host: cookies are
 * host-only, and OrangeCat returns a sign-in to the callback under SITE_URL.
 * On 2026-12-03 fragheidi.ch served pages while SITE_URL was still the old
 * host, so «Weiter mit OrangeCat» started there came back on the other host:
 * the sign-in failed, or the person was signed in where they were not
 * looking. One host serves pages; the other one forwards to it. When the env
 * value moves to the new host, the direction turns by itself.
 *
 * Only the known hosts forward. localhost, a preview or a test stays put.
 */
export function mainAddressFor(
  host: string | null | undefined,
  pathAndSearch: string,
  siteUrl: string = SITE_URL,
): string | null {
  const asked = (host ?? "").trim().toLowerCase();
  if (!asked || asked === new URL(siteUrl).host) return null;
  if (!SITE_ORIGINS.some((origin) => new URL(origin).host === asked)) return null;
  // One leading slash exactly: `//host/…` would name another host.
  return new URL(`/${pathAndSearch.replace(/^[/\\]+/, "")}`, siteUrl).toString();
}

/**
 * Where people write to — and it has to be an address that RECEIVES.
 *
 * THIS WAS `heidi@fleetcrown.orangecat.ch` AND IT WAS A BLACK HOLE.
 * `fleetcrown.orangecat.ch` is the fleet's verified SENDER domain: it has no
 * MX record at all, so nothing addressed to it is ever delivered. Check it
 * yourself — `dig MX fleetcrown.orangecat.ch` returns nothing, while
 * `dig MX orangecat.ch` returns Infomaniak.
 *
 * That address was published on the legal notice, the privacy page, the
 * contribute page and the data room. Every privacy request, every legal
 * enquiry and every offer to record a voice bounced silently, for months, on
 * the four pages where being reachable is the entire point.
 *
 * The apex is the only domain here that accepts mail, so the address is on
 * the apex. `site.test.ts` holds it there.
 *
 * Written once, in the brand file (`brand.ts`), rather than in each locale's dictionary: an address is not a
 * translation, and five copies of it would drift — which is separately what
 * happened, `organisations` and `roles` having each written a different one
 * out by hand.
 */
export const CONTACT_EMAIL: string = brand.contactEmail ?? "";

/**
 * Who operates the site, for the legal notice: the Heidi project, under
 * bitbaum. The owner decided that the notice names NO private person and NO
 * postal address, and neither is to be invented: there is no company and no
 * business address to give. What the notice owes a reader instead is a contact
 * that works, which is `CONTACT_EMAIL` above, held to a receiving domain by
 * `site.test.ts`.
 *
 * The words shown are each language's own (`impressum.operator` in the
 * dictionaries); this is the organisation they all name.
 */
export const OPERATOR_ORG = "bitbaum";

/**
 * The source, which is the strongest thing this notice can point at.
 *
 * The forge's public mirror, not GitHub: on 2026-11-28 github.com/bitbaum/heidi
 * answered 404 to anybody signed out (the org is restricted there), so the
 * link on the Impressum and in the investor room led nowhere. The mirror on
 * git.orangecat.ch is public and is the copy the forge merges and deploys from.
 */
export const SOURCE_URL = "https://git.orangecat.ch/bitbaum/heidi";

/**
 * What the assistant is called — the brand, not the language.
 *
 * Deliberately here and not in the variety pack: the pack describes what is
 * being taught, and a Lesya deployment would swap the pack while keeping a
 * name of its own. It is also not in the dictionaries, because a name is not
 * a translation and six copies of it would drift.
 *
 * Load-bearing in one specific place: in a group thread the assistant only
 * speaks when addressed, and people address it by this name.
 */
export const ASSISTANT_NAME = brand.name;

/**
 * Where this deployment is: the time zone a speaking round is scheduled in
 * when its host's browser names none, and the one a time without a zone is
 * read in. A fact about the deployment, so it is config; the schedule engine
 * takes a zone as a parameter and names none itself.
 */
export const SITE_TIME_ZONE = "Europe/Zurich";

/**
 * The city whose listings «what's on tonight?» searches (`domain/chat/live.ts`),
 * written as the listings write it. The same kind of fact as the time zone.
 */
export const SITE_CITY = "Zürich";
