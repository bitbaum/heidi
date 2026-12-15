import { and, desc, eq, inArray, max, ne, or, sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { certificates, progressDevices } from "../../db/schema.ts";
import { decodeModel, type LearnerModel } from "../practice/model.ts";
import type { SituationStrength } from "../practice/situation-strength.ts";
import { LEARNER_KEYS, SYNC_KEYS, type SyncKey } from "./sync.ts";
import { DEFAULT_COURSE, type Course } from "../../course/registry.ts";

export type DeviceRecords = {
  device: string;
  values: Partial<Record<SyncKey, unknown>>;
  updatedAt: Partial<Record<SyncKey, string>>;
};

/** This learner's OTHER devices, each with its records. */
export async function otherDevices(actorId: string, deviceId: string, course: Course): Promise<DeviceRecords[]> {
  const rows = await db
    .select()
    .from(progressDevices)
    .where(
      and(
        eq(progressDevices.actorId, actorId),
        ne(progressDevices.deviceId, deviceId),
        or(eq(progressDevices.course, course.id), inArray(progressDevices.key, [...LEARNER_KEYS])),
      ),
    );
  const byDevice = new Map<string, DeviceRecords>();
  for (const r of rows) {
    const key = r.key as SyncKey;
    if (!SYNC_KEYS.includes(key)) continue;
    const d = byDevice.get(r.deviceId) ?? { device: r.deviceId, values: {}, updatedAt: {} };
    d.values[key] = r.value;
    d.updatedAt[key] = r.updatedAt.toISOString();
    byDevice.set(r.deviceId, d);
  }
  return [...byDevice.values()];
}

/**
 * The course a record is stored under. A course's own record under its
 * course; a record about the person (`LEARNER_KEYS`) under the default
 * course, always, so one device has one streak whichever course kept it going
 * and the rows written before courses existed are that same row.
 */
export function storedCourse(key: SyncKey, course: Course): string {
  return LEARNER_KEYS.includes(key) ? DEFAULT_COURSE.id : course.id;
}

/**
 * Store this device's records. A value that has not changed keeps its
 * `updated_at` — which is what lets another device tell a saved list edited
 * here from one merely pushed again.
 */
export async function putRecords(
  actorId: string,
  deviceId: string,
  course: Course,
  values: Partial<Record<SyncKey, unknown>>,
): Promise<void> {
  for (const [key, value] of Object.entries(values)) {
    await db
      .insert(progressDevices)
      .values({ actorId, deviceId, key, value, course: storedCourse(key as SyncKey, course) })
      .onConflictDoUpdate({
        target: [progressDevices.actorId, progressDevices.deviceId, progressDevices.course, progressDevices.key],
        set: {
          value,
          updatedAt: sql`CASE WHEN ${progressDevices.value} = excluded.value THEN ${progressDevices.updatedAt} ELSE now() END`,
        },
      });
  }
  await keepNewestDevices(actorId, deviceId);
}

/**
 * How many devices one learner's progress is kept for. A phone, a laptop, a
 * work machine and a few reinstalls fit with room. Without a ceiling a new
 * random device id per request stored another five records each time, and
 * every read (`otherDevices`, `deviceModels`, a team's overview) loaded all
 * of them.
 *
 * Past it, the device that has gone longest without a change loses its server
 * copy — never the one writing now. Nothing is refused, and nothing is lost
 * that the device itself does not still hold: it syncs back if it returns.
 */
export const MAX_DEVICES = 10;

async function keepNewestDevices(actorId: string, current: string): Promise<void> {
  const devices = await db
    .select({ deviceId: progressDevices.deviceId, last: max(progressDevices.updatedAt) })
    .from(progressDevices)
    .where(eq(progressDevices.actorId, actorId))
    .groupBy(progressDevices.deviceId)
    .orderBy(desc(max(progressDevices.updatedAt)));
  if (devices.length <= MAX_DEVICES) return;
  const keep = new Set([current, ...devices.filter((d) => d.deviceId !== current).slice(0, MAX_DEVICES - 1).map((d) => d.deviceId)]);
  const stale = devices.map((d) => d.deviceId).filter((id) => !keep.has(id));
  if (stale.length === 0) return;
  await db.delete(progressDevices).where(and(eq(progressDevices.actorId, actorId), inArray(progressDevices.deviceId, stale)));
}

/** Turning sync off on one device, or "delete everything synced" with no device. */
export async function forget(actorId: string, deviceId?: string): Promise<void> {
  await db
    .delete(progressDevices)
    .where(deviceId ? and(eq(progressDevices.actorId, actorId), eq(progressDevices.deviceId, deviceId)) : eq(progressDevices.actorId, actorId));
}

/** Every device's learner model for this learner — the certificate's evidence. */
export async function deviceModels(actorId: string, course: Course): Promise<LearnerModel[]> {
  const rows = await db
    .select({ value: progressDevices.value })
    .from(progressDevices)
    .where(
      and(eq(progressDevices.actorId, actorId), eq(progressDevices.key, "model"), eq(progressDevices.course, course.id)),
    );
  return rows.map((r) => decodeModel(JSON.stringify(r.value)));
}

export type Certificate = typeof certificates.$inferSelect;

/**
 * Issue a certificate, or return the one already issued for this situation at
 * this size — asking twice is one certificate, and a scene that has grown
 * since gets a new one that says so.
 */
export async function issueCertificate(actorId: string, course: Course, s: SituationStrength): Promise<Certificate> {
  const [existing] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.actorId, actorId),
        eq(certificates.course, course.id),
        eq(certificates.sceneId, s.scene),
        eq(certificates.askable, s.askable),
      ),
    )
    .orderBy(desc(certificates.issuedAt))
    .limit(1);
  if (existing) return existing;
  const [row] = await db
    .insert(certificates)
    .values({ actorId, course: course.id, sceneId: s.scene, askable: s.askable, held: s.held, stuck: s.stuck })
    .returning();
  return row;
}

export async function certificateById(id: string): Promise<Certificate | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [row] = await db.select().from(certificates).where(eq(certificates.id, id));
  return row ?? null;
}
