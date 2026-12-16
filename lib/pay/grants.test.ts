import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { passCodesOn, normaliseCode, codeId } from "./codes.ts";
import { giftCode, giftsOn, readWishes, redeemBy, GIFT_MESSAGE_MAX } from "./gifts.ts";
import { GRANT_PLAN, granted } from "./grants.ts";
import { invitesOn, invitesEnabled, isQualifyingHistory, samePerson, INVITE_CAP_30, INVITE_CAP_LIFETIME, INVITE_DAYS, QUALIFYING_ITEMS } from "./invites.ts";
import { entitlementStoreOn } from "./store.ts";
import { tierOfPlan, tierOfEntitlement } from "./tier.ts";
import { resolvePlan } from "./plan-badge.ts";

const DAY = 86_400_000;
const NOW = new Date("2026-12-07T10:00:00.000Z");
const SECRET = "test-secret";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema }) as never;
  return { pg, codes: passCodesOn(db), gifts: giftsOn(db), invites: invitesOn(db), store: entitlementStoreOn(db, async () => SECRET) };
}

const passOf = async (pg: PGlite, actor: string) => (await pg.query<{ plan_id: string; expires_at: Date }>("select plan_id, expires_at from entitlements where actor_id = $1", [actor])).rows[0];
const hold = (pg: PGlite, actor: string, plan: string, until: Date) => pg.query("insert into entitlements (actor_id, plan_id, expires_at) values ($1, $2, $3)", [actor, plan, until]);

test("a grant moves the end later and never lowers the plan", () => {
  const max = { planId: "max-year", expiresAt: new Date(NOW.getTime() + 100 * DAY) };
  assert.deepEqual(granted(max, "gift", 30, NOW), { planId: "max-year", expiresAt: new Date(NOW.getTime() + 130 * DAY) });
  assert.deepEqual(granted(max, "code", 365, NOW), { planId: "max-year", expiresAt: new Date(NOW.getTime() + 465 * DAY) });
  assert.deepEqual(granted({ planId: "plus-month", expiresAt: new Date(NOW.getTime() + DAY) }, "invite", 7, NOW), { planId: "plus-month", expiresAt: new Date(NOW.getTime() + 8 * DAY) });
  // Nothing held, or a pass that ran out: the grant's own plan, from now.
  assert.deepEqual(granted(null, "gift", 30, NOW), { planId: "gift", expiresAt: new Date(NOW.getTime() + 30 * DAY) });
  assert.deepEqual(granted({ planId: "max-month", expiresAt: new Date(NOW.getTime() - DAY) }, "invite", 7, NOW), { planId: "invite", expiresAt: new Date(NOW.getTime() + 7 * DAY) });
  // No grant plan is `code`, and each gives what Plus gives.
  for (const plan of Object.values(GRANT_PLAN)) {
    assert.notEqual(plan, "code");
    assert.equal(tierOfPlan(plan), "plus");
  }
  // An organisation's seat keeps its badge, on the new id and on rows written before.
  for (const planId of ["org-code", "code"]) assert.equal(resolvePlan({ planId, expiresAt: new Date(NOW.getTime() + 200 * DAY).toISOString(), renews: false, ownKey: false }, NOW).kind, "org");
});

test("REGRESSION: a Max holder who redeems a code stays on Max, and only the end date moves", async () => {
  const { pg, codes } = await database();
  const until = new Date(NOW.getTime() + 20 * DAY);
  await hold(pg, "max-holder", "max-month", until);
  const [code] = await codes.mint({ count: 1, days: 30, label: "Pflegeheim", createdBy: "owner" });
  const result = await codes.redeem("max-holder", code, NOW);
  assert.equal(result.outcome, "granted");
  const after = await passOf(pg, "max-holder");
  assert.equal(after?.plan_id, "max-month");
  assert.equal(new Date(after!.expires_at).getTime(), until.getTime() + 30 * DAY);
  assert.equal(tierOfEntitlement({ planId: after!.plan_id, expiresAt: new Date(after!.expires_at).toISOString() }, NOW), "max");
  // And nobody is ever written `code`.
  const [fresh] = await codes.mint({ count: 1, days: 30, label: "Pflegeheim", createdBy: "owner" });
  await codes.redeem("newcomer", fresh, NOW);
  assert.equal((await passOf(pg, "newcomer"))?.plan_id, "org-code");
  assert.equal((await pg.query("select 1 from entitlements where plan_id = 'code'")).rows.length, 0);
});

test("a second redeem of the same code is used, and a made-up code is unknown", async () => {
  const { codes } = await database();
  const [code] = await codes.mint({ count: 1, days: 30, label: "x", createdBy: "owner" });
  assert.equal((await codes.redeem("a", code, NOW)).outcome, "granted");
  assert.equal((await codes.redeem("a", code, NOW)).outcome, "used");
  assert.equal((await codes.redeem("b", code, NOW)).outcome, "used");
  assert.equal((await codes.redeem("b", "ABCD-EFGH-JKMN-PQRS", NOW)).outcome, "unknown");
  assert.equal((await codes.redeem("b", "not a code", NOW)).outcome, "unknown");
});

/** A gift checkout as `startCheckout` stores it, then paid. */
async function paidGift(ctx: Awaited<ReturnType<typeof database>>, id: string, buyer: string, plan: "month" | "year", wishes: object = {}, paidAt: Date = NOW) {
  await ctx.pg.query("insert into pay_checkouts (id, actor_id, provider, plan_id, amount, currency, kind, gift) values ($1, $2, 'stripe', $3, 1200, 'CHF', 'gift', $4)", [id, buyer, plan, JSON.stringify(wishes)]);
  const checkout = (await ctx.store.findCheckout(id))!;
  return ctx.store.settleOnce(checkout, () => ({ planId: plan, expiresAt: new Date(paidAt.getTime() + 30 * DAY).toISOString() }), paidAt);
}

test("a paid gift mints one hashed single-use code, extends the buyer by nothing, and is idempotent on its checkout", async () => {
  const ctx = await database();
  const { pg, gifts, store } = ctx;
  // The buyer holds Plus until a known day.
  const mine = new Date(NOW.getTime() + 10 * DAY);
  await hold(pg, "buyer", "plus-month", mine);

  const settled = await paidGift(ctx, "cs_gift_1", "buyer", "month", { recipientEmail: "friend@example.com", message: "Viel Spass" });
  assert.ok(settled, "the checkout settled");
  const after = await passOf(pg, "buyer");
  assert.equal(after?.plan_id, "plus-month");
  assert.equal(new Date(after!.expires_at).getTime(), mine.getTime(), "the buyer's own pass did not move");

  // The same checkout again (the webhook and the return page): nothing more.
  assert.equal(await store.settleOnce((await store.findCheckout("cs_gift_1"))!, () => ({ planId: "month", expiresAt: NOW.toISOString() }), NOW), null);
  const rows = (await pg.query<{ id: string; source: string; days: number; redeem_by: Date; recipient_email: string }>("select * from pass_codes where checkout_id = 'cs_gift_1'")).rows;
  assert.equal(rows.length, 1);
  const code = giftCode("cs_gift_1", SECRET);
  assert.equal(normaliseCode(code), code, "the code is in the pass-code alphabet");
  // Only its hash is kept, never the code.
  assert.equal(rows[0]!.id, codeId(code));
  assert.equal(JSON.stringify(rows[0]).includes(code), false);
  assert.equal(rows[0]!.source, "gift");
  assert.equal(rows[0]!.days, 30);
  assert.equal(new Date(rows[0]!.redeem_by).toISOString(), redeemBy(NOW).toISOString());
  assert.equal(redeemBy(NOW).toISOString(), "2028-12-07T10:00:00.000Z", "24 months");

  // The buyer sees the code again, and that it is waiting; nobody else does.
  const view = await gifts.forCheckout("cs_gift_1", "buyer", SECRET, NOW);
  assert.equal(view?.code.replace(/-/g, ""), code);
  assert.equal(view?.status, "waiting");
  assert.equal(await gifts.forCheckout("cs_gift_1", "somebody-else", SECRET, NOW), null);
  // A buyer with no pass of their own still has none after paying for a gift.
  await paidGift(ctx, "cs_gift_2", "buyer-without", "year");
  assert.equal(await passOf(pg, "buyer-without"), undefined);
  assert.equal((await gifts.of("buyer-without", NOW))[0]?.days, 365);
});

test("redeeming a gift grants Plus for its days from the day it is redeemed, once; Max stays Max", async () => {
  const ctx = await database();
  const { pg, codes, gifts } = ctx;
  await paidGift(ctx, "cs_g", "buyer", "month", { recipientEmail: "friend@example.com" });
  const code = giftCode("cs_g", SECRET);
  const later = new Date(NOW.getTime() + 90 * DAY);
  const got = await codes.redeem("friend", code, later);
  assert.equal(got.outcome, "granted");
  const pass = await passOf(pg, "friend");
  assert.equal(pass?.plan_id, "gift");
  assert.equal(tierOfPlan(pass?.plan_id), "plus");
  assert.equal(new Date(pass!.expires_at).getTime(), later.getTime() + 30 * DAY);
  assert.equal((await codes.redeem("other", code, later)).outcome, "used");
  // The buyer sees it was redeemed, and the address it was sent to is gone.
  const [mine] = await gifts.of("buyer", later);
  assert.equal(mine?.status, "redeemed");
  assert.equal(mine?.sentTo, null);

  // A year's gift redeemed by a Max holder: a year more of Max.
  await paidGift(ctx, "cs_y", "buyer", "year");
  const until = new Date(NOW.getTime() + 5 * DAY);
  await hold(pg, "on-max", "max-year", until);
  await codes.redeem("on-max", giftCode("cs_y", SECRET), NOW);
  const max = await passOf(pg, "on-max");
  assert.equal(max?.plan_id, "max-year");
  assert.equal(new Date(max!.expires_at).getTime(), until.getTime() + 365 * DAY);
});

test("an unredeemed gift can be refunded, after which it no longer redeems; past its last day it does not either", async () => {
  const ctx = await database();
  const { codes, gifts } = ctx;
  await paidGift(ctx, "cs_r", "buyer", "month");
  assert.equal(await gifts.markRefunded("cs_r", "not-the-buyer", NOW), false);
  assert.equal(await gifts.markRefunded("cs_r", "buyer", NOW), true);
  assert.equal((await gifts.of("buyer", NOW))[0]?.status, "refunded");
  assert.equal((await codes.redeem("friend", giftCode("cs_r", SECRET), NOW)).outcome, "used");

  await paidGift(ctx, "cs_old", "buyer", "month");
  const tooLate = new Date(redeemBy(NOW).getTime() + DAY);
  assert.equal((await codes.redeem("friend", giftCode("cs_old", SECRET), tooLate)).outcome, "used");
  assert.equal((await gifts.forCheckout("cs_old", "buyer", SECRET, tooLate))?.status, "expired");
  // A redeemed gift is not refunded.
  await paidGift(ctx, "cs_done", "buyer", "month");
  await codes.redeem("friend", giftCode("cs_done", SECRET), NOW);
  assert.equal(await gifts.markRefunded("cs_done", "buyer", NOW), false);
});

test("what a buyer asks for is bounded: an address only if it reads as one, a short message", () => {
  assert.deepEqual(readWishes({ recipientEmail: " Friend@Example.com ", message: "  hoi   zäme " }), { recipientEmail: "friend@example.com", message: "hoi zäme" });
  assert.deepEqual(readWishes({ recipientEmail: "not an address", message: "" }), {});
  assert.equal(readWishes({ message: "x".repeat(1000) }).message?.length, GIFT_MESSAGE_MAX);
  assert.deepEqual(readWishes(null), {});
});

// ── Invites ────────────────────────────────────────────────────────────────

const never = { sameAsInviter: () => false };
const session = (pg: PGlite, actor: string, items = QUALIFYING_ITEMS) =>
  pg.query("insert into progress_devices (actor_id, device_id, key, value) values ($1, 'd1', 'history', $2) on conflict (actor_id, device_id, course, key) do update set value = excluded.value", [actor, JSON.stringify(Array.from({ length: items }, (_, i) => `item-${i}`))]);

test("the programme is off until it is switched on, and a first real session is one whole sitting", () => {
  assert.equal(invitesEnabled({}), false);
  assert.equal(invitesEnabled({ HEIDI_INVITES_ENABLED: "1" }), true);
  assert.equal(isQualifyingHistory(Array.from({ length: QUALIFYING_ITEMS - 1 })), false);
  assert.equal(isQualifyingHistory(Array.from({ length: QUALIFYING_ITEMS })), true);
  assert.equal(samePerson("anna+heidi@example.com", "Anna@example.com"), true);
  assert.equal(samePerson("anna@example.com", "bea@example.com"), false);
  assert.equal(samePerson(null, "anna@example.com"), false);
  assert.deepEqual([INVITE_DAYS, INVITE_CAP_30, INVITE_CAP_LIFETIME], [7, 5, 10]);
});

test("both get seven days of Plus once the friend finishes a first session, and not before", async () => {
  const { pg, invites } = await database();
  const code = await invites.linkOf("inviter");
  assert.equal(await invites.linkOf("inviter"), code, "one link per person");
  assert.equal(await invites.accept("friend", code, never, NOW), "accepted");
  assert.equal(await invites.stateOf("friend"), "pending");
  assert.equal(await passOf(pg, "friend"), undefined, "accepting grants nothing yet");
  assert.equal(await passOf(pg, "inviter"), undefined);

  assert.equal(await invites.qualify("friend", NOW), "granted");
  for (const actor of ["friend", "inviter"]) {
    const pass = await passOf(pg, actor);
    assert.equal(pass?.plan_id, "invite");
    assert.equal(tierOfPlan(pass?.plan_id), "plus");
    assert.equal(new Date(pass!.expires_at).getTime(), NOW.getTime() + 7 * DAY, actor);
  }
  // A second session grants nothing more.
  assert.equal(await invites.qualify("friend", NOW), "none");
  assert.equal(new Date((await passOf(pg, "inviter"))!.expires_at).getTime(), NOW.getTime() + 7 * DAY);
  assert.deepEqual(await invites.standing("inviter", NOW), { code, pending: 0, granted: 1, grantedIn30: 1, left: 4 });
});

test("a Max inviter gets seven more days of Max, not a drop to Plus", async () => {
  const { pg, invites } = await database();
  const until = new Date(NOW.getTime() + 40 * DAY);
  await hold(pg, "max-inviter", "max-year", until);
  await invites.accept("friend", await invites.linkOf("max-inviter"), never, NOW);
  await invites.qualify("friend", NOW);
  const pass = await passOf(pg, "max-inviter");
  assert.equal(pass?.plan_id, "max-year");
  assert.equal(new Date(pass!.expires_at).getTime(), until.getTime() + 7 * DAY);
});

test("what grants nothing: one's own link, a second account, a late second link, somebody who had already practised, a made-up link", async () => {
  const { pg, invites } = await database();
  const code = await invites.linkOf("inviter");
  assert.equal(await invites.accept("inviter", code, never, NOW), "self");
  assert.equal(await invites.accept("second-account", code, { sameAsInviter: (inviter) => inviter === "inviter" }, NOW), "same-person");
  assert.equal(await invites.accept("friend", "0000000000", never, NOW), "unknown");
  assert.equal(await invites.accept("friend", "not-a-code", never, NOW), "unknown");

  await session(pg, "old-hand");
  assert.equal(await invites.accept("old-hand", code, never, NOW), "already-qualified");

  assert.equal(await invites.accept("friend", code, never, NOW), "accepted");
  const other = await invites.linkOf("somebody-else");
  assert.equal(await invites.accept("friend", other, never, NOW), "already-invited");
  assert.equal(await invites.accept("friend", code, never, NOW), "accepted", "the same link again is not an error");

  for (const nobody of ["inviter", "second-account", "old-hand"]) assert.equal(await invites.qualify(nobody, NOW), "none");
  assert.equal((await pg.query("select 1 from entitlement_grants")).rows.length, 0);
});

test("the caps: five rewards in thirty days and ten for life; the next friend is told the maximum is reached, and nobody gets days", async () => {
  const { pg, invites } = await database();
  const code = await invites.linkOf("inviter");
  const at = (day: number) => new Date(NOW.getTime() + day * DAY);
  const bring = async (friend: string, when: Date) => {
    assert.equal(await invites.accept(friend, code, never, when), "accepted");
    return invites.qualify(friend, when);
  };
  for (let i = 1; i <= INVITE_CAP_30; i++) assert.equal(await bring(`f${i}`, at(0)), "granted", `friend ${i}`);
  const before = new Date((await passOf(pg, "inviter"))!.expires_at).getTime();
  assert.equal(before, NOW.getTime() + 5 * 7 * DAY);

  // The sixth in the same thirty days: thanks, the maximum is reached. Not an error, and no days for either.
  assert.equal(await bring("f6", at(1)), "capped");
  assert.equal(await invites.stateOf("f6"), "capped");
  assert.equal(await passOf(pg, "f6"), undefined);
  assert.equal(new Date((await passOf(pg, "inviter"))!.expires_at).getTime(), before);
  assert.equal((await invites.standing("inviter", at(1))).left, 0);

  // Thirty days on there is room again, up to ten for life.
  for (let i = 7; i <= 11; i++) assert.equal(await bring(`f${i}`, at(31)), "granted", `friend ${i}`);
  assert.equal((await invites.standing("inviter", at(31))).granted, INVITE_CAP_LIFETIME);
  assert.equal(await bring("f12", at(90)), "capped", "the lifetime maximum");
  assert.equal((await pg.query("select 1 from entitlement_grants where actor_id = 'inviter'")).rows.length, INVITE_CAP_LIFETIME);
});

test("two friends finishing together cannot both take the last place under the cap", async () => {
  const { invites } = await database();
  const code = await invites.linkOf("inviter");
  for (let i = 1; i <= 4; i++) {
    await invites.accept(`f${i}`, code, never, NOW);
    await invites.qualify(`f${i}`, NOW);
  }
  await invites.accept("a", code, never, NOW);
  await invites.accept("b", code, never, NOW);
  const both = await Promise.all([invites.qualify("a", NOW), invites.qualify("b", NOW)]);
  assert.deepEqual([...both].sort(), ["capped", "granted"]);
});

test("a friend who deletes their account while pending earns the inviter nothing", async () => {
  const { pg, invites } = await database();
  await invites.accept("leaver", await invites.linkOf("inviter"), never, NOW);
  // What `eraseActorData` does for the invitee (`account/erase.ts`).
  await pg.query("delete from invite_attributions where invitee_id = 'leaver' or inviter_id = 'leaver'");
  assert.equal(await invites.qualify("leaver", NOW), "none");
  assert.equal(await passOf(pg, "inviter"), undefined);
  assert.equal((await invites.standing("inviter", NOW)).pending, 0);
});
