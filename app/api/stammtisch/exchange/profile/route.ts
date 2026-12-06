import { stammtischWrite } from "../../../../../lib/domain/limits.ts";
import { body, exchangeGate, failed, PRIVATE, refuse, who } from "../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ born, adult, handle, avatar, city?, speaks, learns }`: opt in, or
 * change the profile. 18+ only: a date of birth AND the statement.
 *   200 `{ ok, profile }` · 400 `dob` | `minor` | `statement` | `handle` | `city` | `languages` · 403 `suspended`
 * PATCH `{ visible }`: one tap out of every list, or back.
 * DELETE: the profile and every conversation it is in, gone.
 */
export async function POST(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const given = await body(request);
  try {
    const [{ run }, { optIn }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    const result = await optIn(run, me.actorId, given, Date.now());
    return result.ok ? Response.json(result, { headers: PRIVATE }) : refuse(result.error, result.error === "suspended" ? 403 : 400);
  } catch (error) {
    return failed("profile", error);
  }
}

export async function PATCH(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { visible } = await body(request);
  if (typeof visible !== "boolean") return refuse("bad", 400);
  try {
    const [{ run }, { setVisible }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    return (await setVisible(run, me.actorId, visible, Date.now())) ? Response.json({ ok: true, visible }, { headers: PRIVATE }) : refuse("gone", 404);
  } catch (error) {
    return failed("visible", error);
  }
}

export async function DELETE(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  try {
    const [{ run }, { remove }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    await remove(run, me.actorId, Date.now());
    return Response.json({ ok: true }, { headers: PRIVATE });
  } catch (error) {
    return failed("delete", error);
  }
}
