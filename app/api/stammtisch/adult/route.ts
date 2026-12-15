import { body, failed, PRIVATE, ready, refuse } from "../../../../lib/domain/stammtisch/http.ts";
import { stammtischWrite } from "../../../../lib/domain/limits.ts";
import { confirmAdult } from "../../../../lib/domain/stammtisch/store.ts";
import { adultGate } from "../../../../lib/domain/exchange/age.ts";

export const dynamic = "force-dynamic";

/**
 * POST { born, adult }: the person gives a date of birth and says they are 18
 * or older: the exchange's gate (X01, `exchange/age.ts`). Without both, and
 * 18 or older today, nobody is seated with a stranger; the date is checked
 * again on every seat.
 */
export async function POST(request: Request) {
  const ctx = await ready(request, stammtischWrite, "stammtisch-write");
  if (ctx instanceof Response) return ctx;
  const given = await body(request);
  const gate = adultGate({ born: given.born, adult: given.adult }, Date.now());
  // The exchange's codes: `dob` (no real date), `minor` (under 18), `statement` (not ticked).
  if (!gate.ok) return refuse(gate.error, 400);
  try {
    await confirmAdult(ctx.deps.run, ctx.who.actorId, gate.born, Date.now());
    return Response.json({ adult: true }, { headers: PRIVATE });
  } catch (error) {
    return failed("adult", error);
  }
}
