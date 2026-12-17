import { requireActor } from "../../../lib/domain/actor.ts";
import { forget, otherDevices, putRecords } from "../../../lib/domain/progress/store.ts";
import { courseOfRequest, isDeviceId, SYNC_KEYS, type SyncKey } from "../../../lib/domain/progress/sync.ts";
import { routeAccess } from "../../../lib/course/route.ts";
import { decodeModel } from "../../../lib/domain/practice/model.ts";
import { decodeHistory } from "../../../lib/domain/practice/history.ts";
import { decodeMemory } from "../../../lib/domain/practice/memory.ts";
import { decodeStats } from "../../../lib/domain/practice/stats.ts";
import { decodeStreak } from "../../../lib/domain/progress/streak.ts";
import { decode as decodeSaved } from "../../../lib/domain/saved/collection.ts";
import { decodeFocus } from "../../../lib/domain/practice/focus.ts";
import { decodeDifficulty } from "../../../lib/domain/practice/difficulty.ts";
import { decodeBridgeLevel } from "../../../lib/domain/meaning/meaning.ts";
import { decodeProfile } from "../../../lib/domain/profile/profile.ts";
import { allow, progressSync, tooMany } from "../../../lib/domain/limits.ts";
import { invites, invitesEnabled, isQualifyingHistory } from "../../../lib/pay/invites.ts";
import { answeredToday, noteActivity } from "../../../lib/domain/metrics/activity.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// these handlers directly, and the alias only resolves inside Next's build.

export const dynamic = "force-dynamic";

const feature = { name: "Progress on every device", toDo: "to sync your progress" };

/** Per record. A learner model of a busy year is a few tens of kilobytes. */
const MAX_BYTES = 256 * 1024;

/**
 * Every value goes through the SAME decoder the browser uses on its own
 * storage, and the decoded form is what is stored. The server never keeps
 * anything a browser would not accept, and a hostile client cannot plant a
 * record that breaks another device's page.
 */
const DECODE: Record<SyncKey, (raw: string) => unknown> = {
  model: decodeModel,
  history: decodeHistory,
  memory: decodeMemory,
  streak: decodeStreak,
  saved: decodeSaved,
  focus: decodeFocus,
  profile: decodeProfile,
  bridge: decodeBridgeLevel,
  difficulty: decodeDifficulty,
  stats: decodeStats,
};

/**
 * A course's progress is taken on the rule its pages are served on
 * (`routeAccess`): with the switch off, only the deployment's own course,
 * unless this device holds an admin's preview pass.
 */
const UNKNOWN_COURSE = "x-heidi-course names a course this site does not have";

function deviceOf(request: Request): string | null {
  const d = request.headers.get("x-heidi-device");
  return isDeviceId(d) ? d : null;
}

/** The learner's other devices. */
/**
 * The course whose records this request syncs: one this request may choose
 * (`routeAccess`): the deployment's own, and a building course only with an
 * admin's preview pass. The `heidi-course` header alone opens nothing.
 */
function syncedCourse(request: Request) {
  const access = routeAccess(request);
  return courseOfRequest(request, access.multi, access.courses);
}

export async function GET(request: Request) {
  const allowed = await allow(progressSync, request, "progress");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await requireActor(feature);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const device = deviceOf(request);
  if (!device) return Response.json({ error: "x-heidi-device missing or malformed" }, { status: 400 });
  const course = syncedCourse(request);
  if (!course) return Response.json({ error: UNKNOWN_COURSE }, { status: 400 });
  return Response.json({ devices: await otherDevices(who.actorId, device, course) });
}

/** This device's own records. */
export async function PUT(request: Request) {
  const allowed = await allow(progressSync, request, "progress");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await requireActor(feature);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const device = deviceOf(request);
  if (!device) return Response.json({ error: "x-heidi-device missing or malformed" }, { status: 400 });
  const course = syncedCourse(request);
  if (!course) return Response.json({ error: UNKNOWN_COURSE }, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be valid JSON" }, { status: 400 });
  }
  const raw = (body as { values?: unknown })?.values;
  if (!raw || typeof raw !== "object") return Response.json({ error: '"values" must be an object' }, { status: 400 });

  const values: Partial<Record<SyncKey, unknown>> = {};
  for (const key of SYNC_KEYS) {
    const v = (raw as Record<string, unknown>)[key];
    if (v === undefined || v === null) continue;
    const json = JSON.stringify(v);
    if (json.length > MAX_BYTES) return Response.json({ error: `"${key}" is too large` }, { status: 413 });
    const decoded = DECODE[key](json);
    if (decoded === null) return Response.json({ error: `"${key}" is not a valid record` }, { status: 400 });
    values[key] = decoded;
  }
  await putRecords(who.actorId, device, course, values);
  // A day of practice (`metrics/activity.ts`): only when the answer record holds an answer from today, since
  // every page load sends the whole record and a page view is no practice. Never awaited.
  if (answeredToday(values.stats, new Date())) noteActivity(who.actorId, "practice", course.id);
  // An invited friend's first whole sitting is what the invite reward waits for (`lib/pay/invites.ts`). Asked only
  // while the programme is on and only when this sync carries a sitting; never a reason for the sync to fail.
  if (invitesEnabled() && isQualifyingHistory(values.history)) await invites.qualify(who.actorId).catch(() => undefined);
  return Response.json({ ok: true });
}

/**
 * With `?device=`, this device stops syncing and its copy leaves the server.
 * Without, every synced record of this learner is deleted.
 */
export async function DELETE(request: Request) {
  const allowed = await allow(progressSync, request, "progress");
  if (!allowed.allowed) return tooMany(allowed);
  const who = await requireActor(feature);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const device = new URL(request.url).searchParams.get("device");
  if (device !== null && !isDeviceId(device)) return Response.json({ error: "malformed device" }, { status: 400 });
  await forget(who.actorId, device ?? undefined);
  return Response.json({ ok: true });
}
