import { randomUUID } from "node:crypto";
import { complete as kitComplete } from "@bitbaum/ai-kit";
import type { Run } from "../../db/run.ts";
import type { Ask } from "@bitbaum/adminkit/metrics";
import { costBound, draftUpdate, updateFacts, updateMessages, type Audience, type Draft, type UpdateFacts, type UpdateInput } from "@bitbaum/adminkit/metrics";
import { llmHealth, modelChain } from "../model/chain.ts";

/**
 * Heidi's monthly update (`/manage/money/update`, `@bitbaum/adminkit/metrics, update.ts`).
 *
 * COST: a model is asked only when the owner presses "draft", never on a
 * timer, and only on the FREE chain (`modelChain(null, env, "free")`), like
 * "Explain this month": Heidi pays nothing. `ATTEMPTS` calls at most, each
 * to a different model; the page states the ceiling (`cost`) before the
 * press. Without a model the update is complete anyway (`updateText`).
 *
 * SENDING: only when the owner presses send, to the addresses they typed,
 * one mail each so no reader sees the others. Nothing is sent otherwise.
 */

export const ATTEMPTS = 3;
export const MAX_TOKENS = 2000;
const TIMEOUT_MS = 45_000;
export const MAX_RECIPIENTS = 30;

/** The ceiling on what a draft costs, before asking: free models, so the money is zero; the tokens are stated. */
export function cost(f: UpdateFacts, writeIn: string) {
  return { ...costBound(updateMessages(f, writeIn), { maxTokens: MAX_TOKENS, attempts: ATTEMPTS, pricePerMillion: 0 }), free: true };
}

export async function draftHeidiUpdate(f: UpdateFacts, writeIn: string, deps: { env?: Record<string, string | undefined>; complete?: typeof kitComplete } = {}): Promise<Draft> {
  const { chain, env } = modelChain(null, deps.env ?? process.env, "free");
  const complete = deps.complete ?? kitComplete;
  const answered = new Set<unknown>();
  const ask: Ask = async (messages) => {
    const rest = chain.filter((link) => !answered.has(link));
    if (rest.length === 0) throw new Error("no other free model left to ask");
    const result = await complete({ chain: rest, env, health: llmHealth, temperature: 0.2, maxTokens: MAX_TOKENS, timeoutMs: TIMEOUT_MS, app: "heidi", feature: "owner-update", messages });
    answered.add(result.link);
    return { text: result.text, model: result.id };
  };
  return draftUpdate(f, ask, { writeIn, attempts: ATTEMPTS });
}

export type StoredUpdate = { id: string; month: string; audience: Audience; body: string; model: string; createdAt: Date; sentAt: Date | null; sentTo: string[] };

export async function updates(run: Run, limit = 24): Promise<StoredUpdate[]> {
  const rows = await run(`select id, month, audience, body, model, created_at, sent_at, sent_to from investor_updates order by created_at desc limit $1`, [limit]);
  return rows.map((r) => ({
    id: String(r.id),
    month: String(r.month),
    audience: r.audience === "outsider" ? "outsider" : "insider",
    body: String(r.body),
    model: String(r.model ?? ""),
    createdAt: new Date(r.created_at as string),
    sentAt: r.sent_at ? new Date(r.sent_at as string) : null,
    sentTo: String(r.sent_to ?? "").split(",").filter(Boolean),
  }));
}

export async function saveUpdate(run: Run, u: { month: string; audience: Audience; body: string; model?: string }, actorId: string): Promise<string | null> {
  const body = u.body.trim().slice(0, 12_000);
  if (!body || !/^\d{4}-\d{2}$/.test(u.month)) return null;
  const id = randomUUID();
  await run(`insert into investor_updates (id, month, audience, body, model, created_by) values ($1, $2, $3, $4, $5, $6)`, [id, u.month, u.audience, body, (u.model ?? "").slice(0, 120), actorId]);
  return id;
}

/** The owner's edit of a draft not yet sent. */
export async function editUpdate(run: Run, id: string, body: string): Promise<boolean> {
  const text = body.trim().slice(0, 12_000);
  if (!text) return false;
  const rows = await run(`update investor_updates set body = $2, updated_at = now() where id = $1 and sent_at is null returning id`, [id, text]);
  return rows.length > 0;
}

export async function removeUpdate(run: Run, id: string): Promise<void> {
  await run(`delete from investor_updates where id = $1 and sent_at is null`, [id]);
}

/** Addresses as typed: separated by commas, semicolons, spaces or lines; each checked, none twice. Null when any is not an address or there are too many. */
export function recipients(text: string): string[] | null {
  const list = [...new Set(text.split(/[\s,;]+/).map((a) => a.trim().toLowerCase()).filter(Boolean))];
  if (!list.length || list.length > MAX_RECIPIENTS) return null;
  return list.every((a) => /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]+$/.test(a)) ? list : null;
}

type Send = (message: { to: string; subject: string; text: string }, key: string) => Promise<boolean>;

/**
 * Sends a saved update, once: to each address separately; marks it sent with
 * the addresses that took it. Returns how many went out, or null when it was
 * already sent, is missing, or no address is valid.
 */
export async function sendUpdate(run: Run, id: string, to: string, subject: string, send: Send): Promise<{ sent: number; failed: number } | null> {
  const list = recipients(to);
  if (!list) return null;
  const [row] = await run(`select body, sent_at from investor_updates where id = $1`, [id]);
  if (!row || row.sent_at) return null;
  let sent = 0;
  const took: string[] = [];
  for (const address of list) {
    if (await send({ to: address, subject, text: String(row.body) }, `update:${id.slice(0, 18)}:${address.slice(0, 40)}`)) {
      sent++;
      took.push(address);
    }
  }
  if (sent) await run(`update investor_updates set sent_at = now(), sent_to = $2 where id = $1 and sent_at is null`, [id, took.join(",")]);
  return { sent, failed: list.length - sent };
}

export type { Audience, Draft, UpdateFacts, UpdateInput };
export { updateFacts };
