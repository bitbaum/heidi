/**
 * The headers every response carries, read by `next.config.mjs` (which is why
 * this is plain JavaScript: that file cannot import TypeScript).
 *
 * Until 2026-12-16 Heidi sent none of them. A curl of https://fragheidi.ch/de
 * showed no HSTS, no CSP, no frame or sniffing rule — and `x-powered-by`.
 *
 * TWO KINDS, ON PURPOSE.
 *
 * - Headers that cannot break a working page go out enforced: HSTS, nosniff,
 *   the referrer rule, the frame rule, the permissions rule.
 * - The Content-Security-Policy goes out as REPORT-ONLY. It names every origin
 *   the code was seen to use (the list below says where each came from), but
 *   reading the source is exactly how a layout or a microphone fact gets
 *   missed in this repo (AGENTS.md). So the browser reports what it WOULD have
 *   blocked to `/api/csp-report`, those reports land in the owner's error list,
 *   and the policy is enforced only once a week of real traffic reports
 *   nothing that is ours.
 *
 * REPORTS GO OUT OF BAND. The first deploy of this policy (#529) was rolled
 * back by the fleet's phone check: «new script errors in the browser (0 → 1)».
 * With only `report-uri`, every report is a request from the page itself, and
 * one that fails (the box had restarted a second earlier) is logged as a
 * console error — what the check counts. So the policy names a Reporting API
 * endpoint (`report-to`, `Reporting-Endpoints`): Chrome then ignores
 * `report-uri` and delivers reports itself, batched, outside the page, where a
 * failed delivery is nobody's console error. `report-uri` stays for browsers
 * without the Reporting API.
 *
 * AND NORMAL PAGES RAISE NONE. Measured 2026-12-16 on the live pages with this
 * policy, there were two per load: the Loki widget (`script-src-elem
 * https://loki.orangecat.ch/widget.js`, app/[locale]/layout.tsx — now listed)
 * and zod 4 probing whether it may compile validators (`Function("")`, now
 * skipped: `jitless`, set before any bundle by lib/browser/zod-jitless.ts). Any
 * report in the error list is news.
 *
 * `'unsafe-inline'` for scripts stays until Next's inline scripts carry a
 * nonce; the policy still closes plugins, `<base>` hijacking, foreign form
 * posts and framing.
 */

/** One rule per directive; the origins with their reason. */
export const CSP_DIRECTIVES = {
  "default-src": ["'self'"],
  // The theme script in app/[locale]/layout.tsx and Next's own inline
  // payloads; the YouTube player API (app/[locale]/_components/channels/youtube-player.tsx).
  // The Loki feedback widget (app/[locale]/layout.tsx, privacy.ts names it).
  "script-src": ["'self'", "'unsafe-inline'", "https://www.youtube.com", "https://s.ytimg.com", "https://loki.orangecat.ch"],
  "style-src": ["'self'", "'unsafe-inline'"],
  // Photographs may come from the media bucket (NEXT_PUBLIC_MEDIA_BASE), video
  // thumbnails from i.ytimg.com (lib/channels/youtube.ts), avatars from
  // wherever an account's picture lives: any https image, never http.
  "img-src": ["'self'", "data:", "blob:", "https:"],
  // Recorded takes and spoken lines play from blob: URLs and from the media bucket.
  "media-src": ["'self'", "data:", "blob:", "https:"],
  "font-src": ["'self'", "data:"],
  // Every model and speech call goes through Heidi's own API; https: covers
  // the media bucket's manifest and a reader's own-key check.
  "connect-src": ["'self'", "https:"],
  "frame-src": ["'self'", "https://www.youtube-nocookie.com", "https://www.youtube.com", "https://checkout.stripe.com", "https://js.stripe.com"],
  "worker-src": ["'self'", "blob:"],
  "manifest-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'", "https://checkout.stripe.com"],
  "frame-ancestors": ["'none'"],
};

export const CSP_REPORT_PATH = "/api/csp-report";

/** The Reporting API group the policy reports to (`Reporting-Endpoints`). */
export const CSP_REPORT_GROUP = "csp";

/** The policy as a header value, with both report addresses. */
export function contentSecurityPolicy(directives = CSP_DIRECTIVES) {
  const parts = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  parts.push(`report-uri ${CSP_REPORT_PATH}`, `report-to ${CSP_REPORT_GROUP}`);
  return parts.join("; ");
}

/** The headers for every route, in the shape `next.config.mjs` `headers()` wants. */
export function securityHeaders() {
  return [
    // Two years, subdomains included: fragheidi.ch is served only over https,
    // and http:// already 308s there (Caddy). No `preload`: that is a
    // commitment to a browser list that is slow to undo, and a decision for
    // the owner, not a header default.
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Heidi listens (speaking, dictation): the microphone for this site only.
    // Nothing in the code asks for the camera, a position or payment APIs.
    { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Reporting-Endpoints", value: `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"` },
    { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy() },
  ];
}
