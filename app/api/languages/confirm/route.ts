import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { CONFIRMED_PARAM } from "@/lib/config/languages";
import { confirmInterest } from "@/lib/domain/languages/interest";
import { allow, languageInterest as interestLimit, tooMany } from "@/lib/domain/limits";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

export const dynamic = "force-dynamic";

/** Back to the languages page, which says what happened. Relative: behind the proxy an absolute URL would name localhost. */
function back(locale: Locale, outcome: "ok" | "expired"): Response {
  return new Response(null, { status: 303, headers: { Location: `${href(locale, "languages")}?${CONFIRMED_PARAM}=${outcome}`, "cache-control": "no-store" } });
}

/**
 * GET /api/languages/confirm?t=…: the link in the confirmation mail.
 *
 * A GET that changes something, because a link in a mail can be nothing
 * else. It is safe to repeat (the token is used up by the first visit and a
 * second one lands on the same page with "this link no longer works"), and
 * the only thing it can ever do is mark one wish as confirmed.
 */
export async function GET(request: Request) {
  const allowed = await allow(interestLimit, request, "language-confirm");
  if (!allowed.allowed) return tooMany(allowed);
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!dbConfigured()) return back(DEFAULT_LOCALE, "expired");
  try {
    const confirmed = await confirmInterest(run, token);
    return confirmed ? back(confirmed.locale, "ok") : back(DEFAULT_LOCALE, "expired");
  } catch {
    return back(DEFAULT_LOCALE, "expired");
  }
}
