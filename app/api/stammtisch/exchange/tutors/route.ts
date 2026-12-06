import { exchangeRead, stammtischWrite } from "../../../../../lib/domain/limits.ts";
import { body, failed, PRIVATE, refuse, tutorsGate, who } from "../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * Unpaid tutors, behind `HEIDI_TUTORS_ENABLED` (off: 404 for everything here).
 * GET: the tutors I may see with their ratings and tables, and my own tutoring.
 * POST `{ adult: true, conduct: true, about? }`: become a tutor. Needs an adult exchange
 *   profile, the 18+ statement and a verified email address. 400 `profile` | `adult` | `email` | `conduct` | `about` | `contact` · 403 `suspended`
 * DELETE: stop tutoring.
 */
export async function GET(request: Request) {
  const off = await tutorsGate();
  if (off) return off;
  const me = await who(request, exchangeRead, "exchange-read");
  if (me instanceof Response) return me;
  try {
    const [{ run }, { tutorsFor }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/tutors.ts")]);
    return Response.json(await tutorsFor(run, me.actorId, Date.now()), { headers: PRIVATE });
  } catch (error) {
    return failed("tutors", error);
  }
}

export async function POST(request: Request) {
  const off = await tutorsGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { adult, conduct, about } = await body(request);
  try {
    const [{ run }, { becomeTutor }, { auth }] = await Promise.all([
      import("../../../../../lib/db/run.ts"),
      import("../../../../../lib/domain/exchange/tutors.ts"),
      import("../../../../../lib/auth/index.ts"),
    ]);
    const verified = (await auth())?.user.verified === true;
    const result = await becomeTutor(run, me.actorId, { adult, conduct, about }, verified, Date.now());
    return result.ok ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse(result.error, result.error === "suspended" ? 403 : 400);
  } catch (error) {
    return failed("become", error);
  }
}

export async function DELETE(request: Request) {
  const off = await tutorsGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  try {
    const [{ run }, { stopTutoring }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/tutors.ts")]);
    await stopTutoring(run, me.actorId, Date.now());
    return Response.json({ ok: true }, { headers: PRIVATE });
  } catch (error) {
    return failed("stop", error);
  }
}
