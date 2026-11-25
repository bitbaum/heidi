import { dbConfigured } from "@/lib/db";
import { isMailConfigured, sendMail } from "@bitbaum/mail-kit";
import { mailEnv } from "@/lib/auth/mail";
import { sender } from "@/lib/auth/sender";
import { SITE_URL } from "@/lib/config/site";
import { run } from "@/lib/db/run";
import { CONFIRM_ROUTE } from "@/lib/config/languages";
import { keepInterest, mailFailed, newToken, readInterest } from "@/lib/domain/languages/interest";
import { renderInterestMail } from "@/lib/mail/interest-mail";
import { allow, languageInterest as interestLimit, tooMany } from "@/lib/domain/limits";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";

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
  const allowed = await allow(interestLimit, request, "language-interest");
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

  // Double opt-in when this deployment can send mail; otherwise the wish is
  // kept as typed and the form says no mail will come (`confirm: false`).
  const mail = isMailConfigured(mailEnv(process.env));
  const link = mail ? newToken() : null;
  try {
    const kept = await keepInterest(run, read.value, link?.hash ?? null);
    if (kept === "send" && link) {
      const { locale, language } = read.value;
      const confirmUrl = `${SITE_URL}${CONFIRM_ROUTE}?t=${encodeURIComponent(link.token)}`;
      const message = renderInterestMail({ locale, language, confirmUrl });
      await sender.resolve();
      const result = await sendMail(
        { to: read.value.email, ...message },
        // The same From and Reply-To as account mail (`lib/auth/mail.ts`).
        { idempotencyKey: `interest:${link.hash.slice(0, 32)}`, env: mailEnv(process.env) },
      );
      if (!result.sent) {
        // Nothing arrived, so nothing is promised, and the next try may send.
        await mailFailed(run, link.hash);
        console.error("[heidi/languages] the confirmation was not sent", { error: result.error, retryable: result.retryable });
        return Response.json({ error: "unavailable" }, { status: 503 });
      }
    }
    // The same answer whether a mail went out now, went out earlier today or
    // the address had already confirmed: the form must not be a way to ask
    // whether somebody else's address is on the list.
    return Response.json({ ok: true, confirm: mail });
  } catch (error) {
    console.error("[heidi/languages] could not keep an interest", error instanceof Error ? error.message : String(error));
    void reportServerError("/api/languages/interest", error);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
