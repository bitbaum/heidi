import { and, desc, eq, isNull } from "drizzle-orm";
import type { Checkout, Entitlement, EntitlementStore, StoredCheckout } from "@bitbaum/paykit/checkout";
import { db } from "../db/index.ts";
import { entitlements, payCheckouts } from "../db/schema.ts";
import { ACTIVE_COURSE } from "../course/registry.ts";
import { coveredCourses, withCourses } from "./courses.ts";
import { mintGift, type GiftWishes } from "./gifts.ts";

/**
 * Where Heidi keeps checkouts and passes: the `EntitlementStore` that
 * `@bitbaum/paykit` settles through, on Postgres.
 */

export type CheckoutRow = typeof payCheckouts.$inferSelect;

/** A pass and the courses it covers (AI07, `courses.ts`). */
export type CourseEntitlement = Entitlement & { courses: string[] };

export async function saveCheckout(checkout: Checkout, gift?: { wishes: GiftWishes }): Promise<void> {
  await db.insert(payCheckouts).values({
    ...(gift ? { kind: "gift", gift: gift.wishes } : {}),
    id: checkout.id,
    // The course this deployment sells: settling adds it, and only it, to the pass.
    course: ACTIVE_COURSE.id,
    actorId: checkout.reference,
    provider: checkout.provider,
    planId: checkout.planId,
    amount: checkout.amount.amount,
    currency: checkout.amount.currency,
    invoice: checkout.invoice ?? null,
    payUrl: checkout.payUrl ?? null,
    handle: checkout.handle ?? null,
    expiresAt: checkout.expiresAt ? new Date(checkout.expiresAt) : null,
  });
}

/** A checkout, only for the person it was made for. */
export async function ownCheckout(id: string, actorId: string): Promise<CheckoutRow | null> {
  const [row] = await db
    .select()
    .from(payCheckouts)
    .where(and(eq(payCheckouts.id, id), eq(payCheckouts.actorId, actorId)));
  return row ?? null;
}

/**
 * The newest unpaid checkout for this plan on this provider that can still
 * be paid, so a second tap does not mint a second one. By provider, because
 * the same plan is sold on more than one rail: somebody who asked for a
 * Bitcoin invoice and then chose francs must not be handed the invoice.
 */
export async function openCheckout(actorId: string, planId: string, provider: string, now: Date = new Date(), kind: "self" | "gift" = "self"): Promise<CheckoutRow | null> {
  const rows = await db
    .select()
    .from(payCheckouts)
    .where(
      and(
        eq(payCheckouts.actorId, actorId),
        eq(payCheckouts.planId, planId),
        eq(payCheckouts.provider, provider),
        // A gift's checkout is never handed out for the buyer's own pass, nor the other way round.
        eq(payCheckouts.kind, kind),
        isNull(payCheckouts.settledAt),
      ),
    )
    .orderBy(desc(payCheckouts.createdAt))
    .limit(1);
  const row = rows[0];
  // A minute of margin: an invoice about to lapse is not worth showing.
  return row && row.expiresAt && row.expiresAt.getTime() > now.getTime() + 60_000 ? row : null;
}

export async function entitlementOf(actorId: string, database: typeof db = db): Promise<CourseEntitlement | null> {
  const [row] = await database.select().from(entitlements).where(eq(entitlements.actorId, actorId));
  return row ? { planId: row.planId, expiresAt: row.expiresAt.toISOString(), courses: coveredCourses(row) } : null;
}

/** The secret a gift's code is derived from (`gifts.ts`); read when a gift settles, never at import. */
async function giftSecret(): Promise<string> {
  return (await import("../auth/secret.ts")).sessionSecret();
}

/** The store on a given database: the app's own, or a test's. `secret`: for a test that settles a gift. */
export function entitlementStoreOn(database: typeof db, secret: () => Promise<string> = giftSecret): EntitlementStore {
  return {
    async findCheckout(externalId: string): Promise<StoredCheckout | null> {
      const [row] = await database.select().from(payCheckouts).where(eq(payCheckouts.id, externalId));
      return row
        ? { id: row.id, reference: row.actorId, planId: row.planId, amount: { amount: row.amount, currency: row.currency } }
        : null;
    },

    /**
     * One transaction. The UPDATE claims the checkout only where `settled_at`
     * is still null, so of two callers arriving together exactly one gets a row
     * back; the other returns null and grants nothing. The entitlement row is
     * locked before it is read, so two different payments by one person add up
     * instead of overwriting each other.
     */
    async settleOnce(checkout, grant, paidAt): Promise<Entitlement | null> {
      return database.transaction(async (tx) => {
        const claimed = await tx
          .update(payCheckouts)
          .set({ settledAt: paidAt })
          .where(and(eq(payCheckouts.id, checkout.id), isNull(payCheckouts.settledAt)))
          .returning({ id: payCheckouts.id, kind: payCheckouts.kind, actorId: payCheckouts.actorId, planId: payCheckouts.planId, gift: payCheckouts.gift, course: payCheckouts.course });
        if (!claimed.length) return null;

        const [current] = await tx.select().from(entitlements).where(eq(entitlements.actorId, checkout.reference)).for("update");
        // A GIFT gives its buyer nothing: the payment becomes one code for somebody else (`gifts.ts`), and the
        // buyer's own pass is handed back exactly as it was. Where they hold none, the answer is a pass that
        // ended at the moment of payment: settled, and no access.
        if (claimed[0]!.kind === "gift") {
          await mintGift(tx, claimed[0]!, await secret(), paidAt);
          return current ? { planId: current.planId, expiresAt: current.expiresAt.toISOString() } : { planId: "gift", expiresAt: paidAt.toISOString() };
        }
        const next = grant(current ? { planId: current.planId, expiresAt: current.expiresAt.toISOString() } : null);
        // The course this checkout sold joins the courses a running pass covers; a pass that had run out covers it alone.
        const running = Boolean(current && current.expiresAt.getTime() > paidAt.getTime());
        const courses = withCourses(running ? coveredCourses(current) : [], [claimed[0]!.course]);
        await tx
          .insert(entitlements)
          .values({ actorId: checkout.reference, planId: next.planId, expiresAt: new Date(next.expiresAt), course: claimed[0]!.course, courses })
          .onConflictDoUpdate({
            target: entitlements.actorId,
            set: { planId: next.planId, expiresAt: new Date(next.expiresAt), courses, updatedAt: new Date() },
          });
        return { ...next, courses };
      });
    },
  };
}

export const entitlementStore: EntitlementStore = entitlementStoreOn(db);
