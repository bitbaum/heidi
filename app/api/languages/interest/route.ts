import { dbConfigured } from "@/lib/db";
import { keepInterest, readInterest } from "@/lib/domain/languages/interest";
import { callerKey, languageInterest as interestLimit, tooMany } from "@/lib/domain/limits";

export const dynamic = "force-dynamic";

/**
 * POST `{ email, language, region?, locale, consent: true }` — tell me when
 * this language is ready.
 *
 * Open to anyone, signed in or not, so it is rate-limited by address of the
 * caller and takes a small body. The answer is the same whether or not the
 * address was already on the list.
 */
export async function POST(request: Request) {
  const allowed = interestLimit.check(callerKey(request, "language-interest"));
  if (!allowed.allowed) return tooMany(allowed);

  const text = await request.text().catch(() => "");
  if (text.length > 2_000) return Response.json({ error: "too-large" }, { status: 413 });
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const read = readInterest(body);
  if (!read.ok) return Response.json({ error: read.problem }, { status: 400 });
  // Without a database there is nowhere to keep it, and saying "done" would
  // be a lie the person only discovers when no message ever comes.
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });

  try {
    await keepInterest(read.value);
  } catch (error) {
    console.error("[heidi/languages] could not keep an interest", error instanceof Error ? error.message : String(error));
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
  return Response.json({ ok: true });
}
