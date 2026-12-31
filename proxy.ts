import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES, isLocale, negotiate } from "./lib/i18n/locales";
import { mainAddressFor } from "./lib/config/site";
import { COURSE_COOKIE, LEARN_PARAM, linkedCourse } from "./lib/course/link";

/**
 * Every page lives under a locale segment, so a bare path has to pick one.
 *
 * The choice is the visitor's browser preference, falling back to German —
 * which is the point: this is a site about a German-speaking city, and
 * defaulting to English would quietly concede that you never really arrive.
 *
 * A visitor who has chosen a language gets that choice remembered, so the
 * Italian reader who lands on a shared `/` link is not thrown back to German
 * on every visit.
 */

const COOKIE = "heidi_locale";
const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * NOTHING HERE REWRITES. Read this before adding one.
 *
 * A rewrite of the locale root to the dashboard for signed-in visitors took
 * the site down in production, and every test passed — including a production
 * build exercised in a browser, because the failure needs a real reverse proxy
 * to appear.
 *
 * `request.nextUrl.clone()` inherits the EXTERNAL protocol behind Caddy, so
 * the cloned URL reads `https://localhost:4025/...` while the app itself
 * listens on plain http at that port. Next sees an origin it does not consider
 * its own, treats the rewrite as an external proxy target, and dials TLS at an
 * http socket:
 *
 *   Failed to proxy https://localhost:4025/de/portal
 *   EPROTO ... tls_validate_record_header: wrong version number
 *
 * Every signed-out visitor was fine, which is why it reached production: the
 * rewrite only ran when a session cookie was present, and neither CI nor a
 * local `pnpm start` has a reverse proxy in front of it.
 *
 * "Show a different page at the same address" is still the right idea — it is
 * just a decision for the PAGE to make, where no URL is reconstructed and no
 * protocol is guessed.
 */


export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // One host serves pages (`mainAddressFor`): a page opened on the other known
  // host goes to the same page on the main one, so a session and a sign-in
  // live in one place. The host is the one the visitor typed, which Caddy
  // passes on. 307: the main host changes when the site address does.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const main = mainAddressFor(host, `${pathname}${search}`);
  if (main) return NextResponse.redirect(main, 307);

  const first = pathname.split("/")[1] ?? "";
  // A short link somebody was sent (`lib/config/promote`, `goLink`): it knows its own language.
  if (first === "go") return NextResponse.next();
  if (isLocale(first)) {
    // A link that opens one course (`lib/course/link.ts`): keep the course, and
    // show the same page at its own address. A redirect, so the page is rendered
    // with the cookie and a reload does not choose again.
    if (request.nextUrl.searchParams.has(LEARN_PARAM)) {
      const url = request.nextUrl.clone();
      url.searchParams.delete(LEARN_PARAM);
      const response = NextResponse.redirect(url, 307);
      const course = linkedCourse(request.nextUrl.searchParams);
      if (course) response.cookies.set(COURSE_COOKIE, course, { maxAge: ONE_YEAR, sameSite: "lax", path: "/" });
      response.cookies.set(COOKIE, first, { maxAge: ONE_YEAR, sameSite: "lax", path: "/" });
      return response;
    }
    // Already localised. Remember it, so a later bare path lands here again.
    const response = NextResponse.next();
    if (request.cookies.get(COOKIE)?.value !== first) {
      response.cookies.set(COOKIE, first, { maxAge: ONE_YEAR, sameSite: "lax", path: "/" });
    }
    return response;
  }

  const remembered = request.cookies.get(COOKIE)?.value;
  const locale =
    remembered && isLocale(remembered) ? remembered : negotiate(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  // 307: the right locale for the next visitor may differ, so this must never
  // be cached as permanent by a proxy or a browser.
  return NextResponse.redirect(url, 307);
}

export const config = {
  // Everything except API routes, Next internals, and the crawler files that
  // must stay at the root — a redirected robots.txt is a robots.txt nobody reads.
  matcher: ["/((?!api|_next|favicon.ico|robots.txt|sitemap.xml|opengraph-image|.*\\..*).*)"],
};

export { LOCALES, DEFAULT_LOCALE };
