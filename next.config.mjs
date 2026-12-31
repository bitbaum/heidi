import { execSync } from "node:child_process";
import { WIDTHS, mediaBase } from "./lib/media/variants.mjs";
import { securityHeaders } from "./lib/http/security-headers.mjs";

/** Short commit SHA baked in at build time so /api/health can say which build is live. */
function commitSha() {
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "unknown";
  }
}

/**
 * Same rule as `resolveSiteUrl` in lib/config/site.ts: SITE_URL, AUTH_URL,
 * NEXT_PUBLIC_SITE_URL, else the old host; https, or plain http on loopback.
 * A copy because this file cannot import TypeScript; `site.test.ts` holds the
 * two to the same answers (this copy alone kept refusing localhost after the
 * other was fixed, and the build inlined the production host).
 *
 * @param {Record<string, string | undefined>} [values]
 */
export function siteUrl(values = process.env) {
  const raw = [values.SITE_URL, values.AUTH_URL, values.NEXT_PUBLIC_SITE_URL].find((v) => v && v.trim());
  try {
    const url = new URL(raw.trim().replace(/\/+$/, ""));
    const loopback = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol === "https:" || loopback) && url.pathname === "/" && !url.search && !url.hash) return url.origin;
  } catch {
    // default below
  }
  return "https://heidi.orangecat.ch";
}

/**
 * How photographs are served (`lib/media/variants.mjs`). With
 * `NEXT_PUBLIC_MEDIA_BASE` set, `next/image` uses the custom loader, which
 * spells the bucket's address of a variant rendered at build time
 * (`lib/media/manifest.json`): the box does no image work, and its
 * `/_next/image` answers 404 — which is why the loader is on ONLY with a
 * base, never as a fallback. Unset, it is `next/image`'s own optimiser over
 * the files in `public/photos`, as before. A `NEXT_PUBLIC_` variable is read
 * when the site is built; on the box `scripts/media/ensure.mjs` sets it
 * (in `.env.production.local`) once the bucket is known to serve every variant.
 */
export function imagesConfig(base = process.env.NEXT_PUBLIC_MEDIA_BASE) {
  // 75 is the default; 85 is what a scene photograph is asked for at
  // (`SCENE_QUALITY` in shared/scene.tsx). Next 16 refuses any quality
  // not listed here.
  const qualities = [75, 85];
  if (mediaBase(base)) {
    // Variants rendered at build time, AVIF first: about half the bytes of
    // WebP, and the encoding cost was paid once, off the box. The widths are
    // the ones the variants are rendered at, so each srcset entry names the
    // width its file has.
    return { qualities, formats: ["image/avif", "image/webp"], loader: "custom", loaderFile: "./lib/media/loader.mjs", deviceSizes: [...WIDTHS] };
  }
  // The box's own optimiser: WebP only. AVIF encoding in sharp is several
  // times slower than WebP and holds far more native memory per image; at
  // 1920 and 3840 px it was the native growth (RSS 217 -> 345 MB in five
  // minutes, heap flat) behind the freeze of 2026-12-05 17:12.
  return { qualities, formats: ["image/webp"] };
}

/** @type {import('next').NextConfig} */
/** @type {import('next').NextConfig['redirects']} */
async function redirects() {
  return [
    {
      // `/:locale/check` was a real, indexed page until the checker became
      // evidence on the method page. Links to it exist in the wild and in
      // Google's index, so it moves permanently rather than 404s — a retired
      // URL that answers 404 throws away whatever standing it had.
      // The locale is spelled out rather than left as `:locale`. A bare
      // wildcard matches ANY first segment — including `api`, so `/api/check`
      // 308'd to `/api/method` and the checker silently stopped working while
      // the page around it still rendered perfectly. `lib/i18n/routes.test.ts`
      // asserts this list equals LOCALES so the two cannot drift.
      // Research merged into Method — the evidence is the argument FOR the
      // method rather than a peer of it. It was indexed and cited, so it moves
      // permanently and lands on the evidence section rather than the top.
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/research",
      destination: "/:locale/method#facts",
      permanent: true,
    },
    {
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/check",
      destination: "/:locale/method",
      permanent: true,
    },
    // The addresses people type for two pages that live elsewhere (QA walk,
    // 23 Dec 2026: both were 404). `/terms` without a language goes to
    // `/de/terms` first, so it needed this too.
    {
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/terms",
      destination: "/:locale/stammtisch/terms",
      permanent: true,
    },
    {
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/gifts",
      destination: "/:locale/gift",
      permanent: true,
    },
    // A menu heading's word typed as a URL (`GROUP_LANDING` in routes.ts):
    // the headings are not pages, so their URL lands on the group's centre
    // rather than a 404. Temporary: an index page may take the URL one day.
    {
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/learn",
      destination: "/:locale/situations",
      permanent: false,
    },
    {
      source: "/:locale(de|gsw|fr|it|rm|en|ru)/practise",
      destination: "/:locale/practice",
      permanent: false,
    },
  ];
}

/**
 * Security headers on every response, pages and API alike
 * (`lib/http/security-headers.mjs` says which are enforced and why the CSP is
 * report-only for now).
 */
async function headers() {
  return [
    { source: "/:path*", headers: securityHeaders() },
    // A course audio file is named by the hash of its words (`scripts/media/build-audio.ts`):
    // a changed line is a new name, so a file never changes and may be kept for a year.
    { source: "/audio/:course/:file([0-9a-f]{16}\\.m4a)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ];
}

const nextConfig = {
  redirects,
  headers,
  // `x-powered-by: Next.js` tells a stranger which framework's advisories to try.
  poweredByHeader: false,
  // The box's launch.sh looks for a server.js — see sync-infra.sh.
  output: "standalone",
  // The courses worked out before the build (`lib/course/prepared.ts`): read by path, so the trace cannot find them itself.
  outputFileTracingIncludes: { "/**": ["./prepared/*.bin"] },
  reactStrictMode: true,
  // A URL that matches no route at all (a typo, a removed page, `/xx/…`) used
  // to get Next's bare English «404 This page could not be found.» with no
  // header and no way home, because the root layout lives under `[locale]`.
  // See `app/global-not-found.tsx`.
  experimental: { globalNotFound: true },
  images: imagesConfig(),
  // The site address is read from the env by lib/config/site.ts on the server;
  // the browser build only sees NEXT_PUBLIC_*, so the resolved value goes there.
  env: { COMMIT_SHA: commitSha(), NEXT_PUBLIC_SITE_URL: siteUrl() },
};
export default nextConfig;
