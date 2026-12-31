import { auth, authEnabled } from "../../../../lib/auth/index.ts";
import { FREE_SCENES } from "../../../../lib/config/ai-allowances.ts";
import { courseData } from "../../../../lib/course/data.ts";
import { routeCourse } from "../../../../lib/course/route.ts";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";
import { allow, sceneWrite, tooMany } from "../../../../lib/domain/limits.ts";
import { decodeMadeScene, type MadeScene } from "../../../../lib/domain/made/made.ts";
import { writeScene, type Ask } from "../../../../lib/domain/made/write.ts";
import { patientAsk } from "../../../../lib/domain/model/patient.ts";
import { redact } from "../../../../lib/domain/model/byok.ts";
import { llmHealth, modelChain } from "../../../../lib/domain/model/chain.ts";
import type { Level } from "../../../../lib/domain/paths/draft.ts";
import { metered, ownKeyServes } from "../../../../lib/domain/spend/gate.ts";
import { teaserGate } from "../../../../lib/domain/spend/teaser.ts";
import { appUsageStore, dayOf, recordingUsage } from "../../../../lib/domain/spend/usage.ts";
import { tierOf, type Tier } from "../../../../lib/pay/tier.ts";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Fourteen lines in two or three languages take ten to twenty seconds; a model that needs longer is passed over for the next. */
const TIMEOUT_MS = 30_000;
/** How long, in all, the strong model's own limit is waited for (`model/patient.ts`): planning the path has just used its minute. */
const PATIENCE_MS = 40_000;
const DAY_MS = 24 * 60 * 60_000;

/** The conversations a free account had written in the last thirty days are used up. A count that cannot be read lets it through, as the teaser gate does. */
async function freeSpent(actorId: string, now = new Date()): Promise<boolean> {
  try {
    const since = dayOf(new Date(now.getTime() - FREE_SCENES.days * DAY_MS));
    return (await (await appUsageStore()).usesOf({ kind: "account", id: actorId }, "scene", since)) >= FREE_SCENES.uses;
  } catch {
    return false;
  }
}

/**
 * POST: the lines of one conversation of a learner's own path
 * (`lib/domain/made/write.ts`), from what its plan says: `{ ok, scene }`, or
 * `{ ok: false, reason }` with `plan` (a free account's conversations of the
 * month are used, a plan is the way on), `guest` (an account is),
 * `refused` (written twice and twice not good enough) or `failed`.
 *
 * ONLY A USE THAT WORKED IS COUNTED, and nothing is kept here: the learner's
 * own record holds the conversation.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const scene = decodeMadeScene(body?.scene);
  if (!scene || !scene.brief) return Response.json({ ok: false, reason: "failed" }, { status: 400 });
  const start: Level = body?.start === 2 || body?.start === 3 ? body.start : 1;
  const data = courseData(routeCourse(request).id);

  const actorId = authEnabled ? ((await auth().catch(() => null))?.actorId ?? null) : null;
  const allowed = await allow(sceneWrite, request, "scene", actorId);
  if (!allowed.allowed) return tooMany(allowed);
  const tier: Tier = actorId ? await tierOf(actorId) : "free";
  const { chain, own } = modelChain(body?.byok, process.env, tier);
  if (chain.length === 0) return Response.json({ ok: false, reason: "failed" }, { status: 503 });
  // A key that will really be used (`ownKeyServes`); a well-formed one with no room is an ordinary, counted turn.
  const ownKey = own && (await ownKeyServes(body?.byok, "scene"));
  if (actorId && tier === "free" && !ownKey && (await freeSpent(actorId))) return Response.json({ ok: false, reason: "plan" });
  const teaser = await teaserGate(request, { feature: "scene", accountId: actorId, tier, ownKey });
  if (!teaser.ok) return Response.json({ ok: false, reason: teaser.response.headers.get("x-heidi-limit") === "guest" ? "guest" : "failed" });

  try {
    const out = await recordingUsage(teaser.actor, "scene", async () => {
      const { result } = await metered({ actorId, tier, ownKey: own, byok: body?.byok, guestId: teaser.guestId }, "scene", (served, key) => {
        const now = modelChain(key, process.env, served);
        const ask = patientAsk(PATIENCE_MS);
        const model: Ask = async (messages, maxTokens) => {
          const { text, link } = await ask({ feature: "scene", priority: "waiting", chain: now.chain, env: now.env, health: llmHealth, temperature: 0.6, maxTokens, timeoutMs: TIMEOUT_MS, signal: request.signal, messages });
          return { text, model: link.model };
        };
        return writeScene({ scene, start, pack: data.pack, published: data.reading.published, model });
      });
      return result;
    }, { used: (result) => result.ok });
    if (!out.ok) {
      console.info("[heidi/made] not written:", out.reason, data.course.id);
      return Response.json({ ok: false, reason: out.reason === "gate" ? "refused" : "failed" });
    }
    const written: MadeScene = { ...scene, written: out.written };
    return teaser.seal(Response.json({ ok: true, scene: written }));
  } catch (error) {
    console.error("[heidi/made]", redact(error instanceof Error ? error.message : String(error)));
    void reportServerError("/api/made/scene", error);
    return Response.json({ ok: false, reason: "failed" }, { status: 502 });
  }
}
