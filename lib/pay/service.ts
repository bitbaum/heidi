import { applySettlement, isActive, type Entitlement, type PaymentProvider, type SettlementOutcome } from "@bitbaum/paykit/checkout";
import { orangeCatProvider } from "@bitbaum/paykit/orangecat";
import { paymentsConfig, type PaymentsConfig } from "../config/payments.ts";
import { dbConfigured } from "../db/index.ts";
import { entitlementOf, entitlementStore, openCheckout, ownCheckout, saveCheckout, type CheckoutRow } from "./store.ts";

/**
 * Selling a pass. Everything that moves or checks money is
 * `@bitbaum/paykit`; this file only joins it to Heidi's config and database.
 */

export function providerFor(config: PaymentsConfig): PaymentProvider {
  return orangeCatProvider({
    baseUrl: config.baseUrl,
    entityType: config.entityType,
    ...(config.apiKey ? { apiKey: config.apiKey } : {}),
    ...(config.webhookSecret ? { webhookSecret: config.webhookSecret } : {}),
  });
}

/**
 * Is the automatic pass switched on.
 *
 * Only configuration and a database decide it. Whether the payee can actually
 * receive is not asked here: the wallet its owner connected is not on
 * OrangeCat's public record, so the only honest test is asking for an
 * invoice, and OrangeCat's own sentence is shown when it declines.
 */
export type PaymentsState = { state: "off" } | { state: "on"; config: PaymentsConfig };

export function paymentsState(): PaymentsState {
  const config = paymentsConfig();
  return config && dbConfigured() ? { state: "on", config } : { state: "off" };
}

export type StartResult =
  | { ok: true; checkout: CheckoutRow }
  | { ok: false; status: 400 | 502 | 503; error: "off" | "unknown-plan" | "provider"; message?: string };

/** An invoice for this person and plan: the one still open, or a new one. */
export async function startCheckout(actorId: string, planId: string): Promise<StartResult> {
  const config = paymentsConfig();
  if (!config || !dbConfigured()) return { ok: false, status: 503, error: "off" };
  const plan = config.plans.find((p) => p.id === planId);
  if (!plan) return { ok: false, status: 400, error: "unknown-plan" };

  const open = await openCheckout(actorId, plan.id);
  if (open && open.amount === plan.price.amount) return { ok: true, checkout: open };

  try {
    const checkout = await providerFor(config).createCheckout({ plan, reference: actorId });
    await saveCheckout(checkout);
    const row = await ownCheckout(checkout.id, actorId);
    if (!row) return { ok: false, status: 502, error: "provider" };
    return { ok: true, checkout: row };
  } catch (error) {
    // OrangeCat's own message is written for the payer ("The owner has not
    // connected a Bitcoin wallet yet."), so it is the honest thing to show.
    return { ok: false, status: 502, error: "provider", message: error instanceof Error ? error.message : undefined };
  }
}

export type CheckoutView = {
  id: string;
  planId: string;
  amount: number;
  currency: string;
  invoice: string | null;
  payUrl: string | null;
  expiresAt: string | null;
  state: "pending" | "paid" | "expired" | "failed";
  entitlement: Entitlement | null;
};

/**
 * Where a checkout stands, asking OrangeCat when Heidi does not know yet.
 *
 * This is the fallback for a webhook that is late, not registered or lost:
 * the page the buyer is looking at asks, and a `paid` answer settles through
 * the same `applySettlement` the webhook uses, so whichever arrives first
 * grants the pass and the other is a duplicate.
 */
export async function checkoutView(id: string, actorId: string): Promise<CheckoutView | null> {
  const row = await ownCheckout(id, actorId);
  if (!row) return null;
  const base = {
    id: row.id,
    planId: row.planId,
    amount: row.amount,
    currency: row.currency,
    invoice: row.invoice,
    payUrl: row.payUrl,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
  };
  if (row.settledAt) return { ...base, state: "paid", entitlement: await entitlementOf(actorId) };

  const config = paymentsConfig();
  if (!config) return { ...base, state: "pending", entitlement: null };

  let state: CheckoutView["state"] = "pending";
  try {
    const status = await providerFor(config).status({ id: row.id, ...(row.handle ? { handle: row.handle } : {}) });
    state = status.state;
    if (status.state === "paid") {
      await settle(
        { provider: row.provider, externalId: row.id, amount: null, providerRef: null, eventId: null },
        config,
        status.paidAt ? new Date(status.paidAt) : new Date(),
      );
    }
  } catch {
    // OrangeCat could not be asked. Past its expiry the invoice is dead either way.
    if (row.expiresAt && row.expiresAt.getTime() < Date.now()) state = "expired";
  }
  return { ...base, state, entitlement: state === "paid" ? await entitlementOf(actorId) : null };
}

export function settle(
  event: Parameters<typeof applySettlement>[0]["event"],
  config: PaymentsConfig,
  paidAt: Date = new Date(),
): Promise<SettlementOutcome> {
  return applySettlement({ event, plans: config.plans, store: entitlementStore, paidAt });
}

/**
 * Can anybody hold a pass on this deployment at all.
 *
 * A database and nothing else. Whether passes are SOLD here is a different
 * question (`paymentsState`): a pass also comes from a code the owner issued
 * (`codes.ts`), and that needs no price and no OrangeCat.
 */
export function passesEnabled(): boolean {
  return dbConfigured();
}

/** Does this person hold a pass that has not run out. */
export async function hasPass(actorId: string | null | undefined): Promise<boolean> {
  if (!actorId || !passesEnabled()) return false;
  return isActive(await entitlementOf(actorId).catch(() => null));
}

const SESSION_COOKIE = /session_token=/;

/**
 * Does whoever is making this request hold a pass.
 *
 * Nobody without a session cookie holds one, so for them this reads nothing:
 * not the session, not the database, not even the account module, which is
 * imported at that moment rather than at the top. That used to be guarded by
 * "payments are switched on"; a pass from a code exists while they are off,
 * so the guard is now the cookie.
 */
export async function callerHasPass(request: Request): Promise<boolean> {
  if (!passesEnabled() || !SESSION_COOKIE.test(request.headers.get("cookie") ?? "")) return false;
  const { auth, authEnabled } = await import("../auth/index.ts");
  if (!authEnabled) return false;
  return hasPass((await auth())?.actorId);
}
