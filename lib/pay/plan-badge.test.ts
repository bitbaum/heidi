import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { GRANT_PLAN } from "./grants.ts";
import { endingSoon, planBadgeProps, planWordsOf, resolvePlan, SOON_DAYS, type PlanFacts } from "./plan-badge.ts";

const NOW = new Date("2026-12-06T12:00:00Z");
const DAY = 86_400_000;
const inDays = (n: number) => new Date(NOW.getTime() + n * DAY).toISOString();
const facts = (over: Partial<PlanFacts>): PlanFacts => ({ planId: null, expiresAt: null, renews: false, ownKey: false, ...over });

const words = planWordsOf(getDictionary("en"));
const props = (f: Partial<PlanFacts>) =>
  planBadgeProps(resolvePlan(facts(f), NOW), words, { upgradeHref: "/en/plans", formatDate: (iso) => iso.slice(0, 10) });

describe("resolvePlan: each state the badge can show", () => {
  test("Free: no entitlement", () => {
    assert.deepEqual(resolvePlan(facts({}), NOW), { kind: "free", status: "free", until: null, top: false });
  });

  test("Free: an entitlement that has run out", () => {
    assert.equal(resolvePlan(facts({ planId: "pass-30", expiresAt: inDays(-1) }), NOW).kind, "free");
  });

  test("own key: free, with a key in this browser", () => {
    assert.deepEqual(resolvePlan(facts({ ownKey: true }), NOW), { kind: "own-key", status: "own-key", until: null, top: false });
  });

  test("a held plan wins over an own key", () => {
    assert.equal(resolvePlan(facts({ planId: "plus-month", expiresAt: inDays(20), renews: true, ownKey: true }), NOW).kind, "plus");
  });

  test("a team seat: Heidi Team with whose team and until when, and nothing to buy", () => {
    const team = facts({ planId: GRANT_PLAN.org, expiresAt: inDays(40), org: "Seeblick" });
    assert.deepEqual(resolvePlan(team, NOW), { kind: "team", status: "org", until: inDays(40), top: true });
    const badge = planBadgeProps(resolvePlan(team, NOW), words, { org: team.org, upgradeHref: "/en/plans", formatDate: (iso) => iso.slice(0, 10) });
    assert.deepEqual([badge.planName, badge.upgradeHref], [words.team, null]);
    assert.match(badge.detail ?? "", /^Seeblick, until 2027-/);
    assert.equal(endingSoon(resolvePlan({ ...team, expiresAt: inDays(1) }, NOW), NOW), null, "not told to buy what their employer provides");
  });

  test("Plus: a renewing subscription shows no end", () => {
    assert.deepEqual(resolvePlan(facts({ planId: "plus-month", expiresAt: inDays(2), renews: true }), NOW), {
      kind: "plus",
      status: "active",
      until: null,
      top: false,
    });
  });

  test("Plus, cancelled: runs to its end", () => {
    const plan = resolvePlan(facts({ planId: "plus-year", expiresAt: inDays(100) }), NOW);
    assert.equal(plan.kind, "plus");
    assert.equal(plan.status, "active");
    assert.equal(plan.until, inDays(100));
  });

  test("Max: the top, no Upgrade", () => {
    const plan = resolvePlan(facts({ planId: "max-month", expiresAt: inDays(20), renews: true }), NOW);
    assert.equal(plan.kind, "max");
    assert.equal(plan.top, true);
  });

  test("pass with expiry", () => {
    assert.deepEqual(resolvePlan(facts({ planId: "pass-90", expiresAt: inDays(40) }), NOW), {
      kind: "pass",
      status: "active",
      until: inDays(40),
      top: false,
    });
  });

  test(`expires soon: within ${SOON_DAYS} days`, () => {
    assert.equal(resolvePlan(facts({ planId: "pass-30", expiresAt: inDays(SOON_DAYS) }), NOW).status, "expires-soon");
    assert.equal(resolvePlan(facts({ planId: "pass-30", expiresAt: inDays(SOON_DAYS + 1) }), NOW).status, "active");
    // A cancelled Max is still the top while it runs.
    const max = resolvePlan(facts({ planId: "max-year", expiresAt: inDays(3) }), NOW);
    assert.equal(max.status, "expires-soon");
    assert.equal(max.top, true);
  });

  test("org: a pass code an organisation paid for", () => {
    assert.deepEqual(resolvePlan(facts({ planId: "code", expiresAt: inDays(200) }), NOW), {
      kind: "org",
      status: "org",
      until: inDays(200),
      top: false,
    });
    assert.equal(resolvePlan(facts({ planId: "code", expiresAt: inDays(2) }), NOW).status, "expires-soon");
  });
});

describe("planBadgeProps: what the component is handed", () => {
  test("Free shows Upgrade to /plans", () => {
    assert.deepEqual(props({}), {
      planName: "Free",
      status: "free",
      upgradeHref: "/en/plans",
      upgradeLabel: "Upgrade",
      detail: null,
      caption: "Your plan",
    });
  });

  test("Plus, a pass, own key and org keep Upgrade", () => {
    for (const f of [
      { planId: "plus-month", expiresAt: inDays(10), renews: true },
      { planId: "pass-30", expiresAt: inDays(10) },
      { ownKey: true },
      { planId: "code", expiresAt: inDays(10) },
    ]) {
      assert.equal(props(f).upgradeHref, "/en/plans", JSON.stringify(f));
    }
  });

  test("Max has no Upgrade href", () => {
    assert.equal(props({ planId: "max-month", expiresAt: inDays(10), renews: true }).upgradeHref, null);
  });

  test("names and the end date", () => {
    assert.equal(props({ planId: "pass-30", expiresAt: inDays(10) }).planName, "Heidi Pass");
    assert.equal(props({ planId: "pass-30", expiresAt: inDays(10) }).detail, `until ${inDays(10).slice(0, 10)}`);
    assert.equal(props({ planId: "max-year", expiresAt: inDays(10), renews: true }).planName, "Heidi Max");
    assert.equal(props({ planId: "plus-year", expiresAt: inDays(10), renews: true }).detail, null);
    assert.equal(props({ ownKey: true }).planName, "Free · own key");
    assert.equal(props({ planId: "code", expiresAt: inDays(10) }).planName, "Organization");
  });

  test("the chat says a bought plan ends in its last three days, and nothing else", () => {
    const ends = (f: Partial<Parameters<typeof resolvePlan>[0]>) => {
      const plan = resolvePlan({ planId: null, expiresAt: null, renews: false, ownKey: false, ...f }, NOW);
      return endingSoon(plan, NOW) !== null;
    };
    for (const planId of ["plus-month", "max-year", "month"]) {
      assert.equal(ends({ planId, expiresAt: inDays(2) }), true, planId);
      assert.equal(ends({ planId, expiresAt: inDays(5) }), false, planId);
      assert.equal(ends({ planId, expiresAt: inDays(-1) }), false, planId);
    }
    assert.equal(ends({ planId: "plus-month", expiresAt: inDays(2), renews: true }), false, "it renews");
    assert.equal(ends({ planId: "org-code", expiresAt: inDays(2) }), false, "not theirs to extend");
    for (const locale of LOCALES) {
      const { ending } = getDictionary(locale).plans.orangecat;
      assert.ok(ending.includes("{plan}") && ending.includes("{date}"), locale);
    }
  });

  test("every locale has every word, and the date slot", () => {
    for (const locale of LOCALES) {
      const w = planWordsOf(getDictionary(locale));
      for (const [key, value] of Object.entries(w)) assert.ok(value.trim(), `${locale}: ${key} is empty`);
      assert.match(w.until, /\{date\}/, `${locale}: until has no {date}`);
    }
  });
});
