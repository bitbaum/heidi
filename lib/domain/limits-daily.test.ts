import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  FREE_TURNS_PER_DAY_DEFAULT,
  allowToday,
  chat,
  chatDaily,
  chatDailyFor,
  chatDailyWithMax,
  chatDailyWithPass,
  dailyLimitReached,
  freeTurnsPerDay,
  tooMany,
} from "./limits.ts";
import { caps } from "../config/caps.ts";

/**
 * The day's allowance of free turns: the line a pass lifts, and the one a
 * learner on their own key never meets.
 */

const req = (ip: string) =>
  new Request("https://heidi.orangecat.ch/api/chat", { method: "POST", headers: { "x-forwarded-for": ip } });

test("the allowance is read from the deployment, and nonsense falls back to the default", () => {
  assert.equal(freeTurnsPerDay({}), FREE_TURNS_PER_DAY_DEFAULT);
  assert.equal(freeTurnsPerDay({ HEIDI_FREE_TURNS_PER_DAY: "40" }), 40);
  assert.equal(freeTurnsPerDay({ HEIDI_FREE_TURNS_PER_DAY: "0" }), 0);
  for (const bad of ["-1", "lots", "1e3", "12.5"]) assert.equal(freeTurnsPerDay({ HEIDI_FREE_TURNS_PER_DAY: bad }), FREE_TURNS_PER_DAY_DEFAULT);
});

test("a day holds far more than a burst, and a pass has its own number", () => {
  assert.ok(chatDaily && chatDailyWithPass);
  if (!chatDaily || !chatDailyWithPass) return;
  assert.ok(chatDaily.rule.limit > chat.rule.limit * 2, "the day is barely more than five minutes");
  assert.equal(chatDaily.rule.limit, caps({}).freeDaily);
  assert.equal(chatDailyWithPass.rule.limit, caps({}).passDaily);
  assert.equal(chatDaily.rule.windowMs, 24 * 60 * 60_000);
});

test("each tier reads its own day from the one table: Max above Plus above free", () => {
  assert.equal(chatDailyFor("free"), chatDaily);
  assert.equal(chatDailyFor("plus"), chatDailyWithPass);
  assert.equal(chatDailyFor("max"), chatDailyWithMax);
  assert.equal(chatDailyWithMax?.rule.limit, caps({}).maxDaily);
  assert.ok((chatDailyWithMax?.rule.limit ?? 0) > (chatDailyWithPass?.rule.limit ?? 0));
});

test("the free allowance runs out, the pass allowance does not run out with it, and an own key never counts", async () => {
  const limit = chatDaily?.rule.limit ?? 0;
  const free = req("198.51.100.1");
  for (let i = 0; i < limit; i++) assert.equal(await allowToday(free, { tier: "free", ownKey: false }), null, `turn ${i + 1} was refused`);
  const refused = await allowToday(free, { tier: "free", ownKey: false });
  assert.ok(refused && !refused.allowed);

  // Nothing counted against somebody on their own key, however many.
  for (let i = 0; i < limit + 5; i++) assert.equal(await allowToday(req("198.51.100.2"), { tier: "free", ownKey: true }), null);
  // The same caller on their own key is not stopped by the spent free allowance.
  assert.equal(await allowToday(free, { tier: "free", ownKey: true }), null);
});

test("the refusal says which limit it is, so the chat can offer a pass instead of «try again»", async () => {
  const limit = chatDaily?.rule.limit ?? 0;
  const caller = req("198.51.100.3");
  for (let i = 0; i < limit; i++) await allowToday(caller, { tier: "free", ownKey: false });
  const spent = await allowToday(caller, { tier: "free", ownKey: false });
  assert.ok(spent);
  if (!spent) return;
  const daily = dailyLimitReached(spent);
  assert.equal(daily.status, 429);
  assert.equal(daily.headers.get("x-heidi-limit"), "daily");
  assert.equal((await daily.json()).limit, "daily");
  // Somebody who pays is told it is their plan's day, so no screen offers them a pass.
  const paid = dailyLimitReached({ ...spent, tier: "plus" });
  assert.equal(paid.headers.get("x-heidi-limit"), "daily-plan");
  assert.equal(dailyLimitReached({ ...spent, tier: "max" }).headers.get("x-heidi-limit"), "daily-plan");
  assert.equal(dailyLimitReached({ ...spent, tier: "free" }).headers.get("x-heidi-limit"), "daily");
  // The five-minute refusal does not carry it.
  assert.equal(tooMany(spent).headers.get("x-heidi-limit"), null);
});

test("both chat routes apply it after reading which key the turn brings, and the chat links the pass", () => {
  const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
  for (const route of ["../../app/api/chat/route.ts", "../../app/api/conversations/[id]/messages/route.ts"]) {
    const src = read(route);
    // The key may be read into `ownKey` first (it is also the franc meter's), or read inline: either way the
    // allowance is applied with the asker's tier and whether the turn brings its own key.
    assert.match(
      src,
      // `ownKeyServes`, never `readByok(...).ok`: a well-formed key that will not be used is a counted turn (2026-12-31).
      /const ownKey = await ownKeyServes\(byok, "chat"\);\s*const spent = await allowToday\(request, \{ tier, ownKey[ ,]/,
      `${route} does not apply the day's allowance`,
    );
    assert.match(src, /if \(spent\) return dailyLimitReached\(spent\);/);
  }
  const transport = read("../../app/[locale]/_components/chat/transports.ts");
  assert.match(transport, /status === 429 && res\.headers\.get\("x-heidi-limit"\) === "daily"\) return \{ status: "error", kind: "limit" \}/);
  // A capped turn is a calm card (`ChatCap`), and the day's cap leads to the plans.
  const workspace = read("../../app/[locale]/_components/chat/workspace.tsx");
  assert.match(workspace, /if \(cap\) return <ChatCap kind=\{cap\}/);
  const card = read("../../app/[locale]/_components/chat/chat-cap.tsx");
  assert.match(card, /kind === "guest" \?[\s\S]{0,1100}href=\{href\(locale, "plans"\)\}/);
});

test("the speaking judgement draws on the same daily count as the chat", () => {
  const src = readFileSync(new URL("../../app/api/speaking/take/route.ts", import.meta.url), "utf8");
  assert.match(src, /const ownKey = await ownKeyServes\(take\.byok, "speaking"\);[\s\S]{0,600}allowToday\(request, \{ tier, ownKey \}\)/);
  assert.match(src, /dailyLimitReached\(spent\)/);
  // One key for both, so they are one count.
  const limits = readFileSync(new URL("./limits.ts", import.meta.url), "utf8");
  assert.equal(limits.split('"chat-day"').length, 2, "the daily count is keyed in more than one place");
});
