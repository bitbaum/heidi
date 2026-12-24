import { eq, inArray } from "drizzle-orm";
import { openSecret, sealSecret } from "@bitbaum/ai-kit/seal";
import { priceNames, stripeKeyMode, SUBSCRIPTION_TIERS, type SubscriptionPlanId } from "../config/payments.ts";
import { INVESTOR_TEXTS_SETTING } from "../domain/owner/investor-texts.ts";
import { POLICY_SETTING } from "../domain/spend/policy.ts";
import { sessionSecret } from "../auth/secret.ts";
import { db, dbConfigured } from "../db/index.ts";
import { paySettings } from "../db/schema.ts";

/**
 * HOW HEIDI IS PAID, SET BY THE OWNER ON A PAGE: the back office's Money →
 * «Zahlungen» (`/manage/money/payments`), stored in Postgres
 * (`pay_settings`), so nobody has to edit a file on the server from a phone
 * (the owner, 2026-11-29; fleet AGENTS.md, "The back office").
 *
 * EVERY SETTING IS AN ENVIRONMENT VARIABLE'S NAME, and the value stored here
 * is laid over the environment (`payEnv`): THE STORED VALUE, ELSE THE
 * ENVIRONMENT, ELSE OFF. So every function that already read
 * `HEIDI_PLUS_MONTH_CHF` from an env reads the owner's price by being handed
 * `await payEnv()` instead of `process.env`, and nothing else changes.
 *
 * SECRETS (the Stripe key, the webhook signing secret) are sealed before they
 * are stored (AES-256-GCM, `@bitbaum/ai-kit/seal`, under the session secret
 * with a context per name), opened only on the server, and never sent to a
 * page: the form shows whether one is set, its last four characters and
 * whether it is a test or a live key.
 */

type Env = Record<string, string | undefined>;

export const SALES_SETTING = "HEIDI_SALES_ENABLED";
export const SECRET_SETTINGS = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"] as const;
export type SecretSetting = (typeof SECRET_SETTINGS)[number];

/** The eight prices: four per tier, in the order the form shows them. */
export const PRICE_SETTINGS: readonly string[] = SUBSCRIPTION_TIERS.flatMap((tier) => {
  const n = priceNames(tier);
  return [n.month, n.intro, n.introMonths, n.year];
});

/** What the owner can set on the page. */
export const EDITABLE_SETTINGS: readonly string[] = [...PRICE_SETTINGS, SALES_SETTING, ...SECRET_SETTINGS];

/** What «Stripe einrichten» writes: the ids of what it made at Stripe. Not on the form. */
export const STRIPE_PRICE_SETTING = (plan: SubscriptionPlanId) => `STRIPE_PRICE_${plan.toUpperCase().replace("-", "_")}`;
export const STRIPE_PORTAL_SETTING = "STRIPE_PORTAL_CONFIGURATION";
export const STRIPE_WEBHOOK_ENDPOINT_SETTING = "STRIPE_WEBHOOK_ENDPOINT";
const SETUP_SETTINGS: readonly string[] = [
  // The owner's money policy, set on its own page (`/manage/money/policy`).
  POLICY_SETTING,
  // The owner's own words in the presentation (`/manage/investors`).
  INVESTOR_TEXTS_SETTING,
  ...SUBSCRIPTION_TIERS.flatMap((tier) => (["month", "year"] as const).map((i) => STRIPE_PRICE_SETTING(`${tier}-${i}`))),
  STRIPE_PORTAL_SETTING,
  STRIPE_WEBHOOK_ENDPOINT_SETTING,
];

const ALL: ReadonlySet<string> = new Set([...EDITABLE_SETTINGS, ...SETUP_SETTINGS]);
const isSecret = (name: string): name is SecretSetting => (SECRET_SETTINGS as readonly string[]).includes(name);

const context = (name: string) => `heidi-pay-settings:${name}`;

export function seal(name: string, plain: string, env: Env = process.env): string {
  return sealSecret(plain, sessionSecret(env as NodeJS.ProcessEnv), context(name));
}

export function unseal(name: string, sealed: string, env: Env = process.env): string {
  return openSecret(sealed, sessionSecret(env as NodeJS.ProcessEnv), context(name));
}

// ── Reading ────────────────────────────────────────────────────────────────

/**
 * One cache for every bundle of the server (on `globalThis`, as the database
 * pool is): a few seconds, so a page and the webhook do not read the table on
 * every request, and a save is seen everywhere within that time (at once in
 * the process that saved).
 */
const CACHE = Symbol.for("heidi.pay-settings");
const TTL_MS = 5_000;
type Cached = { at: number; values: Record<string, string> };
const cache = globalThis as unknown as { [CACHE]?: Cached };

/** The stored settings, secrets opened. A secret that cannot be opened (the session secret changed) reads as not set. */
export async function storedSettings(database: typeof db = db, env: Env = process.env): Promise<Record<string, string>> {
  const rows = await database.select().from(paySettings);
  const out: Record<string, string> = {};
  for (const row of rows) {
    if (!ALL.has(row.name)) continue;
    if (!row.sealed) {
      out[row.name] = row.value;
      continue;
    }
    try {
      out[row.name] = unseal(row.name, row.value, env);
    } catch {
      console.error(`[pay] the stored ${row.name} could not be opened; it reads as not set`);
    }
  }
  return out;
}

/**
 * The environment with the owner's stored settings laid over it: what every
 * payment function is handed. Without a database, or when it cannot be read,
 * the environment alone.
 */
export async function payEnv(env: Env = process.env, now: number = Date.now()): Promise<Env> {
  if (!dbConfigured()) return env;
  const hit = cache[CACHE];
  let values = hit && now - hit.at < TTL_MS ? hit.values : null;
  if (!values) {
    try {
      values = await storedSettings(db, env);
      cache[CACHE] = { at: now, values };
    } catch {
      return env;
    }
  }
  return { ...env, ...values };
}

export function forgetCachedSettings(): void {
  delete cache[CACHE];
}

// ── Writing ────────────────────────────────────────────────────────────────

const FRANCS = /^\d{1,5}(?:\.\d{1,2})?$/;

/** Why a value cannot be stored, as a code the page puts in words; null when it can. */
export function problemWith(name: string, value: string): "price" | "months" | "switch" | "stripe-key" | "webhook-secret" | "unknown" | null {
  if (!EDITABLE_SETTINGS.includes(name)) return "unknown";
  if (name === SALES_SETTING) return value === "1" || value === "0" ? null : "switch";
  if (name === "STRIPE_SECRET_KEY") return /^(sk|rk)_(test|live)_[A-Za-z0-9]{8,}$/.test(value) ? null : "stripe-key";
  if (name === "STRIPE_WEBHOOK_SECRET") return /^whsec_[A-Za-z0-9+/=]{8,}$/.test(value) ? null : "webhook-secret";
  if (name.endsWith("_INTRO_MONTHS")) return /^(?:[1-9]|1[0-2])$/.test(value) ? null : "months";
  return FRANCS.test(value) && Number(value) > 0 ? null : "price";
}

export type SettingsInput = Record<string, string | null | undefined>;
export type SaveResult = { ok: true; saved: string[]; cleared: string[] } | { ok: false; errors: Record<string, string> };

/**
 * Store what the owner sent. For each editable name present:
 *   a value   is checked and stored (a secret sealed)
 *   "" / null clears the stored value, so the environment is in charge again;
 *             EXCEPT a secret, where an empty field means "keep the one set"
 *             (a secret is never shown, so its field is always empty), and
 *             only `clear: [name]` removes it.
 * Nothing is stored unless everything sent is valid.
 */
export async function saveSettings(input: SettingsInput, opts: { clear?: readonly string[]; database?: typeof db; env?: Env } = {}): Promise<SaveResult> {
  const database = opts.database ?? db;
  const env = opts.env ?? process.env;
  const errors: Record<string, string> = {};
  const writes: { name: string; value: string; sealed: boolean }[] = [];
  const clears = new Set<string>();

  for (const [name, raw] of Object.entries(input)) {
    if (!EDITABLE_SETTINGS.includes(name)) {
      errors[name] = "unknown";
      continue;
    }
    const value = (raw ?? "").trim();
    if (!value) {
      if (!isSecret(name)) clears.add(name);
      continue;
    }
    const problem = problemWith(name, value);
    if (problem) errors[name] = problem;
    else writes.push({ name, value: isSecret(name) ? seal(name, value, env) : value, sealed: isSecret(name) });
  }
  for (const name of opts.clear ?? []) {
    if (isSecret(name)) clears.add(name);
    else if (!EDITABLE_SETTINGS.includes(name)) errors[name] = "unknown";
  }
  if (Object.keys(errors).length) return { ok: false, errors };

  await database.transaction(async (tx) => {
    for (const w of writes) {
      await tx
        .insert(paySettings)
        .values({ name: w.name, value: w.value, sealed: w.sealed })
        .onConflictDoUpdate({ target: paySettings.name, set: { value: w.value, sealed: w.sealed, updatedAt: new Date() } });
    }
    const gone = [...clears].filter((name) => !writes.some((w) => w.name === name));
    if (gone.length) await tx.delete(paySettings).where(inArray(paySettings.name, gone));
  });
  forgetCachedSettings();
  return { ok: true, saved: writes.map((w) => w.name), cleared: [...clears] };
}

/** What «Stripe einrichten» made: an id, or a secret it was handed once (the webhook's). */
export async function saveSetupValue(name: string, value: string, opts: { database?: typeof db; env?: Env } = {}): Promise<void> {
  if (!ALL.has(name)) throw new Error(`Not a payment setting: ${name}`);
  const sealed = isSecret(name);
  const stored = sealed ? seal(name, value, opts.env ?? process.env) : value;
  await (opts.database ?? db)
    .insert(paySettings)
    .values({ name, value: stored, sealed })
    .onConflictDoUpdate({ target: paySettings.name, set: { value: stored, sealed, updatedAt: new Date() } });
  forgetCachedSettings();
}

export async function clearSetupValue(name: string, database: typeof db = db): Promise<void> {
  await database.delete(paySettings).where(eq(paySettings.name, name));
  forgetCachedSettings();
}

// ── What the owner's page shows ────────────────────────────────────────────

export type Source = "saved" | "env" | "none";
export type PlainView = { name: string; value: string; source: Source };
export type SecretView = { name: string; set: boolean; source: Source; last4: string | null; mode: "test" | "live" | null };

/**
 * The form's starting state. A plain setting's value is shown; a secret is
 * NEVER shown: set or not, where from, its last four characters, and test or
 * live from its prefix.
 */
export function settingsView(stored: Record<string, string>, env: Env = process.env): { plain: PlainView[]; secrets: SecretView[] } {
  const sourceOf = (name: string): Source => (stored[name]?.trim() ? "saved" : env[name]?.trim() ? "env" : "none");
  const valueOf = (name: string) => (stored[name]?.trim() || env[name]?.trim() || "").trim();
  return {
    plain: [...PRICE_SETTINGS, SALES_SETTING].map((name) => ({ name, value: valueOf(name), source: sourceOf(name) })),
    secrets: SECRET_SETTINGS.map((name) => {
      const value = valueOf(name);
      return {
        name,
        set: Boolean(value),
        source: sourceOf(name),
        last4: value.length >= 8 ? value.slice(-4) : null,
        mode: name === "STRIPE_SECRET_KEY" ? stripeKeyMode(value) : null,
      };
    }),
  };
}
