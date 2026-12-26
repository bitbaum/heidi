import { stammtischWrite } from "../../../../../lib/domain/limits.ts";
import { body, exchangeGate, failed, PRIVATE, refuse, who } from "../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ profile, conversation?, reason?, block? }`: report a profile (and
 * the messages of that conversation), block it, or both. A report hides the
 * profile from the reporter and goes to the owner's Stammtisch reports.
 *   200 `{ ok }` · 400 `bad` · 404 `gone`
 */
export async function POST(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { profile, conversation, reason, block, note } = await body(request);
  try {
    const [{ run }, { report }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    const result = await report(run, me.actorId, { profile, conversation, reason, block, note }, Date.now());
    return result.ok ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse(result.error, result.error === "gone" ? 404 : 400);
  } catch (error) {
    return failed("report", error);
  }
}

/** PATCH `{ profile }`: show a person I reported again; the report stays. 200 `{ ok }` · 404 `gone` */
export async function PATCH(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { profile } = await body(request);
  try {
    const [{ run }, { showAgain }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    return (await showAgain(run, me.actorId, profile, Date.now())) ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse("gone", 404);
  } catch (error) {
    return failed("show again", error);
  }
}

/** DELETE `{ profile }`: take my block of that profile back. 200 `{ ok }` · 404 `gone` */
export async function DELETE(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { profile } = await body(request);
  try {
    const [{ run }, { unblock }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    return (await unblock(run, me.actorId, profile, Date.now())) ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse("gone", 404);
  } catch (error) {
    return failed("unblock", error);
  }
}
