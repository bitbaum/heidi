import { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from "../../../lib/i18n/locales.ts";
import { decodeAnswer } from "../../../lib/domain/chat/answer.ts";
import { shareable, sharePagesOn } from "../../../lib/domain/share/phrase.ts";
import { postgresShareStore, type ShareStore } from "../../../lib/domain/share/store.ts";
import { sealHolds, sealSecret } from "../../../lib/domain/share/seal.ts";
import { looksRude } from "../../../lib/domain/exchange/tone.ts";
import { check } from "../../../lib/variety/check.ts";
import { packOf } from "../../../lib/variety/active.ts";
import { routeCourse } from "../../../lib/course/route.ts";
import { allow, sharePublish, tooMany } from "../../../lib/domain/limits.ts";
import { dbConfigured } from "../../../lib/db/index.ts";
import { run } from "../../../lib/db/run.ts";

export const dynamic = "force-dynamic";

/**
 * Publish a phrase page (PRD §11, SH02): the learner saw the preview and
 * confirmed. Everything is decided again here from the answer itself; the
 * browser's own "this can be shared" is never trusted.
 *
 *   404  share pages are off on this deployment (`HEIDI_SHARE_PAGES`)
 *   422  this answer may not become a page, and `reason` says why
 *        (`unsealed`: the server did not give this phrase and meaning)
 *   429  too many pages made today
 *   201  { slug, path }
 *
 * Nothing about the caller is stored: the rate limit counts them in its own
 * table and forgets them, and the page row has no account column (SH06).
 */
export async function publishShare(request: Request, deps: { store?: ShareStore; env?: Record<string, string | undefined> } = {}): Promise<Response> {
  if (!sharePagesOn(deps.env)) return Response.json({ error: "Not found." }, { status: 404 });
  const store = deps.store ?? (dbConfigured() ? postgresShareStore(run) : null);
  if (!store) return Response.json({ error: "Not found." }, { status: 404 });

  const allowed = await allow(sharePublish, request, "share");
  if (!allowed.allowed) return tooMany(allowed);

  let body: { answer?: unknown; asked?: unknown; locale?: unknown };
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ error: "Could not read that request." }, { status: 400 });
  }
  const answer = decodeAnswer(body.answer);
  if (!answer) return Response.json({ error: "No answer.", reason: "empty" }, { status: 422 });
  const asked = typeof body.asked === "string" ? body.asked.slice(0, 2000) : "";
  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;

  const verdict = shareable(answer, asked, looksRude);
  if (!verdict.ok) return Response.json({ error: "This answer cannot become a page.", reason: verdict.reason }, { status: 422 });
  // The phrase is checked again by the variety gate, as if nobody had: a
  // client could send any line in `dialect` with `dialectClean: true`. The
  // gate is the request's course's, never the deployment's default.
  const course = routeCourse(request);
  if (!check(verdict.phrase, packOf(course)).ok) return Response.json({ error: "This answer cannot become a page.", reason: "unchecked" }, { status: 422 });
  // And Heidi gave it, in this course: the chat route sealed this phrase and
  // meaning (`share/seal.ts`). Without the seal anybody could publish any
  // sentence under our address, and claim the one page a phrase gets (SH03).
  const secret = sealSecret(deps.env);
  if (!secret || !sealHolds(secret, course.id, verdict.phrase, verdict.meaning, answer.share)) {
    return Response.json({ error: "This answer cannot become a page.", reason: "unsealed" }, { status: 422 });
  }

  const meaningLang = answer.localIn && (LOCALES as readonly string[]).includes(answer.localIn.split("-")[0]) ? answer.localIn.split("-")[0] : locale;
  const page = await store.publish({ course: course.id, phrase: verdict.phrase, meaning: verdict.meaning, meaningLang, locale });
  return Response.json({ slug: page.slug, path: `/${locale}/sag/${page.slug}` }, { status: 201 });
}

export function POST(request: Request) {
  return publishShare(request);
}
