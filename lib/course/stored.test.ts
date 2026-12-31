import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_COURSE, type Course } from "./registry.ts";
import { COURSE_STORES, decodeByCourse, legacyKeyOf, readStored, valueFor, type CourseStoreName } from "./stored.ts";
import { createCourseStore, type KeyValue } from "../browser/course-store.ts";
import { declaredKeys } from "../browser/stores.ts";
import { decodeModel } from "../domain/practice/model.ts";
import { decodeDifficulty } from "../domain/practice/difficulty.ts";
import { decodeMemory } from "../domain/practice/memory.ts";
import { decodeHistory } from "../domain/practice/history.ts";
import { decodeSaved as decodeSession } from "../domain/practice/resume.ts";
import { decodeFocus } from "../domain/practice/focus.ts";
import { decodeSavedTest } from "../domain/practice/test-run.ts";
import { decodeRun } from "../domain/situations/run.ts";
import { decode as decodeSavedWords } from "../domain/saved/collection.ts";
import { decodeOthers } from "../domain/progress/sync.ts";
import { decodeStreak } from "../domain/progress/streak.ts";
import { decodeBridgeLevel } from "../domain/meaning/meaning.ts";
import { decodeProfile, withInterests, withReasons } from "../domain/profile/profile.ts";
import * as schema from "../db/schema.ts";
import { getTableColumns, getTableName, is } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";

/**
 * WHAT A LEARNER'S BROWSER HOLDS TODAY, written out by hand.
 *
 * Literal strings, not values built with today's code: these are the shapes
 * that were in `localStorage` the day courses were introduced, and they have
 * to keep reading as the Zurich course whatever the code that wrote them
 * turns into.
 */
const TRACE = { asked: 4, missed: 1 };
/** The stores that existed before courses. `bridge`, `difficulty`, `profile`, `test`, `run`, `reading` and `stats` are newer and have no old key. */
type LegacyStore = Exclude<CourseStoreName, "bridge" | "difficulty" | "profile" | "test" | "run" | "reading" | "readingMine" | "stats" | "habit" | "germanBridge" | "evidence">;
const LEGACY: Record<LegacyStore, string> = {
  model: JSON.stringify({
    topics: { "no-preterite": TRACE },
    scenes: { restaurant: TRACE },
    groups: { function: TRACE },
    words: { nöd: TRACE },
    skills: { reading: TRACE },
    levels: { "3": TRACE },
    lines: { "restaurant:0": TRACE },
  }),
  memory: JSON.stringify({ "article:tram": { step: 2, due: 1795000000000, seen: 1794000000000, lapses: 1 } }),
  history: JSON.stringify(["article:tram", "form:sii:ich"]),
  session: JSON.stringify({
    key: "all",
    ids: ["article:tram", "form:sii:ich"],
    at: 1,
    outcomes: [{ id: "article:tram", outcome: "right" }],
    savedAt: "2026-11-20T08:00:00.000Z",
  }),
  saved: JSON.stringify({
    version: 1,
    words: [{ target: "nöd", bridge: "nicht", savedAt: "2026-09-24T10:00:00Z", step: 1, dueAt: "2026-09-27T10:00:00Z" }],
  }),
  focus: JSON.stringify({ scenes: ["restaurant", "doctor"], at: "2026-11-01T09:00:00.000Z" }),
  others: JSON.stringify({ model: [], history: [["article:tram"]], memory: [], streak: [] }),
};

const DECODE: { [K in LegacyStore]: (raw: string) => unknown } = {
  model: decodeModel,
  memory: decodeMemory,
  history: decodeHistory,
  session: decodeSession,
  saved: decodeSavedWords,
  focus: decodeFocus,
  others: (raw) => decodeOthers(raw, { model: decodeModel, history: decodeHistory, memory: decodeMemory, streak: decodeStreak }),
};

const NAMES = Object.keys(LEGACY) as LegacyStore[];
const FRENCH: Course = { id: "fr-ch", pack: "fr-CH", entry: "zero", bridge: "en", names: { en: { name: "Swiss French", in: "in Swiss French" } } };

function memoryStorage(initial: Record<string, string> = {}): KeyValue & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe("progress stored before courses existed", () => {
  for (const name of NAMES) {
    const { key, legacy } = COURSE_STORES[name];

    test(`${name}: is read as the default course, complete, without being rewritten`, () => {
      const storage = memoryStorage({ [legacy]: LEGACY[name] });
      const store = createCourseStore(name, DECODE[name], DEFAULT_COURSE, () => storage);
      const expected = DECODE[name](LEGACY[name]);
      assert.notEqual(expected, null, "the fixture is not a value today's decoder reads");
      assert.deepEqual(store.getSnapshot(), expected);
      assert.equal(storage.data.get(legacy), LEGACY[name], "reading must not touch the old key");
      assert.equal(storage.data.has(key), false, "reading must not write");
    });

    test(`${name}: is invisible to another course and survives that course writing`, () => {
      const storage = memoryStorage({ [legacy]: LEGACY[name] });
      const zurich = createCourseStore(name, DECODE[name], DEFAULT_COURSE, () => storage);
      const french = createCourseStore(name, DECODE[name], FRENCH, () => storage);
      const before = zurich.getSnapshot();
      assert.equal(french.getSnapshot(), null);

      french.write(before as never);
      assert.deepEqual(zurich.getSnapshot(), before, "the default course's record was lost when another course wrote");
      french.clear();
      assert.deepEqual(zurich.getSnapshot(), before, "clearing another course took the default course with it");
      assert.equal(french.getSnapshot(), null);
    });

    test(`${name}: every new write names its course`, () => {
      const storage = memoryStorage({ [legacy]: LEGACY[name] });
      const store = createCourseStore(name, DECODE[name], DEFAULT_COURSE, () => storage);
      const value = store.getSnapshot();
      store.write(value as never);
      const written = JSON.parse(storage.data.get(key)!) as { v: number; courses: Record<string, unknown> };
      assert.equal(written.v, 2);
      assert.deepEqual(Object.keys(written.courses), [DEFAULT_COURSE.id]);
      assert.deepEqual(store.getSnapshot(), value, "the store cannot read what it wrote");
      assert.equal(storage.data.get(legacy), LEGACY[name], "the old key is left for a tab still running the old code");
    });

    test(`${name}: clearing the default course also removes the old value, or it would come back`, () => {
      const storage = memoryStorage({ [legacy]: LEGACY[name] });
      const store = createCourseStore(name, DECODE[name], DEFAULT_COURSE, () => storage);
      store.write(store.getSnapshot() as never);
      store.clear();
      assert.equal(store.getSnapshot(), null);
      assert.equal(storage.data.size, 0);
    });
  }

  test("an unreadable new record falls back to the old value, never to nothing", () => {
    const { key, legacy } = COURSE_STORES.history;
    for (const damaged of ["", "{", "null", '{"v":3,"courses":{}}', '{"v":2}', "[1]"]) {
      const storage = memoryStorage({ [key]: damaged, [legacy]: LEGACY.history });
      const store = createCourseStore("history", decodeHistory, DEFAULT_COURSE, () => storage);
      assert.deepEqual(store.getSnapshot(), ["article:tram", "form:sii:ich"], `damaged as ${damaged}`);
    }
  });

  test("once a new record exists it wins over the old value", () => {
    const { key, legacy } = COURSE_STORES.history;
    const storage = memoryStorage({
      [key]: JSON.stringify({ v: 2, courses: { [DEFAULT_COURSE.id]: ["new"] } }),
      [legacy]: LEGACY.history,
    });
    assert.deepEqual(createCourseStore("history", decodeHistory, DEFAULT_COURSE, () => storage).getSnapshot(), ["new"]);
  });

  test("a course this build does not know is kept, and a key that is not a course id is not read", () => {
    const raw = JSON.stringify({ v: 2, courses: { "later-course": ["a"], "Not A Course": ["b"], [DEFAULT_COURSE.id]: ["c"] } });
    const stored = decodeByCourse(raw, decodeHistory)!;
    assert.deepEqual(Object.keys(stored.courses).sort(), [DEFAULT_COURSE.id, "later-course"].sort());
    assert.equal(valueFor(stored, "toString"), null);
    assert.deepEqual(readStored(null, null, decodeHistory).courses, {});
  });

  test("the snapshot is the same reference while storage is unchanged", () => {
    const storage = memoryStorage({ [COURSE_STORES.model.legacy]: LEGACY.model });
    const store = createCourseStore("model", decodeModel, DEFAULT_COURSE, () => storage);
    assert.equal(store.getSnapshot(), store.getSnapshot());
  });
});

/**
 * EVERY STORED RECORD TYPE NAMES ITS COURSE, OR SAYS WHY IT HAS NONE.
 *
 * The failure this stops: a new store or table is added, holds something
 * about what a learner has learned, and is written without a course, so the
 * day a second course exists its rows are one course's progress shown under
 * another's name. Both lists below are closed: a store or a table that is in
 * neither fails here, and whoever adds it has to decide.
 */
describe("every stored record type names its course", () => {
  /** Device stores that are about the person or the device, not about a course. */
  const NOT_COURSE_STORES: Record<string, string> = {
    "heidi.chat.draft.v1": "an unsent message",
    "heidi.citizenship.v1": "which questions about Switzerland were right: about the country, not a language",
    "heidi.warmup.v1": "whether the first-visit warm-up was done",
    "heidi.path-source.v1": "a text on its way from the front page to the path page, read once and gone: about the learner's work",
    "heidi.prepare.v1": "events a person is preparing for, in their own words: about their week, not a course",
    "heidi.progress.streak.v1": "days practised, whichever course it was",
    "heidi.sync.v1": "this device's sync switch and id",
    "heidi.funnel.v1": "which funnel steps this tab already sent; the server reads the course from the request",
    "heidi.activity.v1": "which study surfaces this signed-in tab already noted today; the server reads the course from the request",
    "heidi.byok.v1": "the learner's own model key",
    "heidi.theme.v1": "light or dark",
    "heidi.practice.move-on.v1": "whether a right answer moves on by itself: how this person likes to read, in any course",
    "heidi.voice.v1": "how Heidi reads aloud and corrects, whichever course",
    "heidi.dictation.recogniser-dead.v1": "a fact about this browser",
    "heidi.chats": "conversations, kept by the chat package",
    "heidi.chat.open.v1": "which conversation is open",
    "heidi.chat.prefs.v1": "translate or talk, and the picked model: about the chat, not a course",
    "heidi.review.reader.v1": "a native-speaker reader's id and answered lines, keyed by scene",
    "heidi.meaning.first.v1": "whether meanings show at once or after a tap: how this person likes to learn, in any course",
    "heidi.play.v1": "a nickname and the secrets of live rooms; the room itself names its course",
    "heidi.course.choice.v1": "which course is primary and whether the paired one is on: the choice between courses, not inside one",
    // Owned by the speaking and listening code: one list for every course,
    // each entry naming its course id itself (`course` on a take, `variety`
    // on a listening record) rather than by envelope. An entry without one,
    // or with the pack tag listening wrote before, is the default course's
    // (`courseOfStored`).
    "heidi.videos.v1": "names its course per entry",
    "heidi.takes.v1": "names its course per entry",
  };

  /** The course stores that existed before courses did, and so have an old key. */
  const OLDER_THAN_COURSES = new Set<string>(NAMES.map((name) => COURSE_STORES[name].key));

  test("a store newer than courses has no old key, and writes the envelope from its first write", () => {
    assert.equal(legacyKeyOf(COURSE_STORES.bridge.key), undefined);
    const storage = memoryStorage();
    const store = createCourseStore("bridge", decodeBridgeLevel, DEFAULT_COURSE, () => storage);
    assert.equal(store.getSnapshot(), null);
    store.write("some");
    assert.deepEqual(JSON.parse(storage.data.get(COURSE_STORES.bridge.key)!), { v: 2, courses: { [DEFAULT_COURSE.id]: "some" } });
    assert.equal(createCourseStore("bridge", decodeBridgeLevel, FRENCH, () => storage).getSnapshot(), null);
    store.clear();
    assert.equal(storage.data.size, 0);
  });

  test("the difficulty setting is stored per course, from its first write, and refuses anything else", () => {
    assert.equal(legacyKeyOf(COURSE_STORES.difficulty.key), undefined);
    const storage = memoryStorage();
    const store = createCourseStore("difficulty", decodeDifficulty, DEFAULT_COURSE, () => storage);
    assert.equal(store.getSnapshot(), null);
    store.write("harder");
    assert.deepEqual(JSON.parse(storage.data.get(COURSE_STORES.difficulty.key)!), { v: 2, courses: { [DEFAULT_COURSE.id]: "harder" } });
    // Harder in Zurich German says nothing about another course.
    assert.equal(createCourseStore("difficulty", decodeDifficulty, FRENCH, () => storage).getSnapshot(), null);
    assert.equal(decodeDifficulty(JSON.stringify("hardest")), null);
    assert.equal(decodeDifficulty("{"), null);
  });

  test("the profile is stored per course, from its first write: a reason for one language is not one for another", () => {
    assert.equal(legacyKeyOf(COURSE_STORES.profile.key), undefined);
    const storage = memoryStorage();
    const store = createCourseStore("profile", decodeProfile, DEFAULT_COURSE, () => storage);
    assert.equal(store.getSnapshot(), null);
    const record = withReasons(null, ["care"], new Date("2026-11-25T10:00:00.000Z"));
    store.write(record);
    assert.deepEqual(JSON.parse(storage.data.get(COURSE_STORES.profile.key)!), { v: 2, courses: { [DEFAULT_COURSE.id]: record } });
    assert.deepEqual(store.getSnapshot(), record);
    assert.equal(createCourseStore("profile", decodeProfile, FRENCH, () => storage).getSnapshot(), null);
    store.clear();
    assert.equal(storage.data.size, 0);
  });

  test("interests are part of the profile record: per course, in the same key, and read back checked", () => {
    // What somebody would listen to is asked about ONE language's media. It is
    // a field of the profile's record, so it is stored, synced and deleted
    // with it and needs no key, no table and no line of its own on the
    // privacy page beyond the profile's.
    const storage = memoryStorage();
    const store = createCourseStore("profile", decodeProfile, DEFAULT_COURSE, () => storage);
    const record = withInterests(withReasons(null, ["work"], new Date("2026-11-25T10:00:00.000Z")), ["sport", "politics"], new Date("2026-11-25T10:01:00.000Z"));
    store.write(record);
    assert.deepEqual(JSON.parse(storage.data.get(COURSE_STORES.profile.key)!), {
      v: 2,
      courses: { [DEFAULT_COURSE.id]: { reasons: ["work"], interests: ["politics", "sport"], at: "2026-11-25T10:01:00.000Z" } },
    });
    assert.deepEqual(store.getSnapshot(), record);
    assert.equal(createCourseStore("profile", decodeProfile, FRENCH, () => storage).getSnapshot(), null);
    assert.equal(storage.data.size, 1, "interests made a second key");
    // A record written before the question existed reads as "not answered", and an unknown value is dropped.
    assert.equal(decodeProfile(JSON.stringify({ reason: "work", at: "2026-11-25T10:00:00.000Z" }))?.interests, undefined);
    assert.deepEqual(decodeProfile(JSON.stringify({ interests: ["sport", "chess"], at: "2026-11-25T10:00:00.000Z" }))?.interests, ["sport"]);
  });

  test("a test in progress is stored per course, from its first write", () => {
    assert.equal(legacyKeyOf(COURSE_STORES.test.key), undefined);
    const storage = memoryStorage();
    const store = createCourseStore("test", decodeSavedTest, DEFAULT_COURSE, () => storage);
    assert.equal(store.getSnapshot(), null);
    const run = { key: "all|mixed", ids: ["a", "b"], given: [{ id: "a", outcome: "right" as const }], deadline: null, savedAt: "2026-11-25T10:00:00.000Z" };
    store.write(run);
    assert.deepEqual(JSON.parse(storage.data.get(COURSE_STORES.test.key)!), { v: 2, courses: { [DEFAULT_COURSE.id]: run } });
    assert.deepEqual(store.getSnapshot(), run);
    // A test of one course is not a test of another.
    assert.equal(createCourseStore("test", decodeSavedTest, FRENCH, () => storage).getSnapshot(), null);
    store.clear();
    assert.equal(storage.data.size, 0);
  });

  test("a guided run in progress is stored per course, from its first write, and refuses a record that does not add up", () => {
    assert.equal(legacyKeyOf(COURSE_STORES.run.key), undefined);
    const storage = memoryStorage();
    const store = createCourseStore("run", decodeRun, DEFAULT_COURSE, () => storage);
    assert.equal(store.getSnapshot(), null);
    const run = {
      scene: "handover",
      seed: "handover:0",
      steps: ["follow:0:verify:handover:0", "build:9", "speak:9", "replay:0"],
      at: 1,
      answers: [{ step: "follow:0:verify:handover:0", outcome: "right" as const }],
      startedAt: "2026-11-25T10:00:00.000Z",
      savedAt: "2026-11-25T10:00:20.000Z",
    };
    store.write(run);
    assert.deepEqual(JSON.parse(storage.data.get(COURSE_STORES.run.key)!), { v: 2, courses: { [DEFAULT_COURSE.id]: run } });
    assert.deepEqual(store.getSnapshot(), run);
    // A situation of one course is not a situation of another.
    assert.equal(createCourseStore("run", decodeRun, FRENCH, () => storage).getSnapshot(), null);
    store.clear();
    assert.equal(storage.data.size, 0);
    // Answers must be the first `at` steps, in order; anything else is not a place in a run.
    assert.equal(decodeRun(JSON.stringify({ ...run, at: 2 })), null);
    assert.equal(decodeRun(JSON.stringify({ ...run, answers: [{ step: "replay:0", outcome: "done" }] })), null);
    assert.equal(decodeRun(JSON.stringify({ ...run, answers: [{ step: run.steps[0], outcome: "perfect" }] })), null);
    assert.equal(decodeRun(JSON.stringify({ ...run, steps: [] })), null);
    assert.equal(decodeRun("{"), null);
  });

  test("every device store on the privacy page is a course store or is listed as not one", () => {
    const course = new Set<string>(Object.values(COURSE_STORES).map((s) => s.key));
    const undecided = declaredKeys()
      .map((d) => d.key)
      .filter((key) => !course.has(key) && !(key in NOT_COURSE_STORES));
    assert.deepEqual(undecided, [], `decide whether these belong to a course: ${undecided.join(", ")}`);
    for (const key of course) {
      assert.ok(declaredKeys().some((d) => d.key === key), `${key} is stored and not on the privacy page`);
      if (OLDER_THAN_COURSES.has(key)) assert.ok(legacyKeyOf(key), `${key} has no old key to read from`);
    }
  });

  test("no store is created under a course key except through the course store", () => {
    for (const file of [
      "lib/browser/practice-stores.ts",
      "app/[locale]/_components/vocabulary/use-saved.ts",
      "lib/browser/focus-store.ts",
      "app/[locale]/_components/sync/sync-stores.ts",
      "app/[locale]/_components/shared/use-meaning.ts",
      "app/[locale]/_components/profile/profile-store.ts",
    ]) {
      const code = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
      const stores: readonly { key: string; legacy?: string }[] = Object.values(COURSE_STORES);
      for (const { key, legacy } of stores) {
        assert.ok(!code.includes(`"${key}"`), `${file} names ${key} directly`);
        if (legacy) assert.ok(!code.includes(`"${legacy}"`), `${file} names ${legacy} directly`);
      }
    }
  });

  /** Tables that hold what a learner did in a course. Each must have the column. */
  // `pass_codes`: a code starts a pass, and a pass is for a course (`entitlements`).
  // `play_challenges`, `play_rooms`: their questions are one course's.
  const COURSE_TABLES = ["progress_devices", "certificates", "checks", "entitlements", "pass_codes", "play_challenges", "play_rooms", "stammtisch_tables", "organisations", "content_reviews",
    // A native speaker's verdict on a line and a recording of it: a scene id is a blueprint shared by every
    // course (`lib/course/readiness.ts`), so the line it names is only one course's with the course beside it.
    "line_reviews", "line_recordings",
    // A public phrase page is a phrase of one course (`domain/share/store.ts`).
    "shared_phrases",
    // A day a person was active, and how far visitors got, are each counted in the course they were in (`domain/metrics/`).
    "activity_days", "funnel_counts"];
  /** Tables that are about a person, a group, a conversation or the site. */
  const NOT_COURSE_TABLES = [
    "study_groups", "group_members", "group_messages", "group_challenges", "conversations", "conversation_messages",
    "speaking_topics", "topic_interest", "speaking_rounds", "round_attendance",
    "feedback_stances", "feedback_comments", "feedback_suggestions", "feedback_support",
    "preferences", "mail_preferences", "channels", "channel_videos", "channel_follows",
    "push_subscriptions", "chat_feedback", "pay_checkouts",
    // A signed-out visitor's answers used, whichever course they asked about (`domain/chat/guest.ts`).
    "guest_usage",
    // What AI work a person or guest used, per day and feature, whatever the course (`domain/spend/usage.ts`).
    "ai_usage",
    // Which model served a feature's calls, per day (`domain/metrics/model-days.ts`): a chain is the same on every course.
    "ai_model_days",
    // Heidi Plus: a person's subscription at Stripe and the Stripe events
    // already handled. What it grants is an `entitlements` row, which has the course.
    "pay_subscriptions", "pay_events",
    // The franc meter's ledger (`spend/`): money a person's turns cost over thirty days, on every course alike.
    "spend_ledger",
    // Who is in an organisation: the organisation's course is on `organisations`.
    "org_members",
    // A team game and its goes: the course is on the challenge it belongs to (`play_challenges`).
    "team_matches", "team_match_plays",
    // Days granted that were not a payment (code, gift, invite), and who invited whom: about a person's
    // pass, which is one for the whole site, not progress in a course.
    "entitlement_grants", "invite_links", "invite_attributions",
    // How the site is paid, as the owner set it (prices, switch, Stripe key): about the site.
    "pay_settings",
    // A wish for a language that has no course yet: its `language` names what
    // is NOT taught, so there is no course for the row to belong to.
    "language_interest",
    // Counters against abuse. The course is part of each row's key
    // (`<purpose>:<course>:<account>`), not a column: nothing reads them by course.
    "rate_limits",
    // What a person used of a pass period (voice seconds, dictation clips): the period is part of the row's key.
    "usage_meter",
    // Server errors by kind: about the site, with nothing of a person in them.
    "error_events",
    // Anonymous totals: a key names a scene or a question, which is one course's own already.
    "usage_counts",
    // The daily chat benchmark: fixed messages and what the models made of them, about the site.
    "bench_runs",
    // The understanding test: course lines and what the models made of them, about the site.
    "understand_runs",
    // An account the owner linked by mail: about who runs the site, not a course.
    "owner_links",
    // An invitation into the back office: about who runs the site.
    "admin_invites",
    // Who was let into the back office and who was taken out: about who runs the site.
    "admin_events",
    // A pilot asked for by an organisation: about a person and a sector, not a course.
    "org_requests",
    // What the lead of a pilot and the owner wrote to each other: about an organisation, not a course.
    "org_messages",
    // The owner's outreach log (`growth/`): about an organisation the product writes to, not a learner's course.
    "growth_events",
    // The market (`kits/crm`): organisations the product sells to and the people there, not a learner's course.
    "crm_accounts", "crm_contacts", "crm_segments",
    // An address that asked to be told when passes are on sale: about a person, not a course.
    "pass_interest",
    // Who played a challenge or a room, and their answers: the challenge or room names the course.
    "play_challenge_players", "play_room_players", "play_room_answers",
    // Who sits at a Stammtisch table and what was said there: the table names the course.
    "stammtisch_seats", "stammtisch_messages",
    // A person at the Stammtisch (adult confirmation, counts, a suspension), who they blocked, and reports: about a person.
    "stammtisch_people", "stammtisch_blocks", "stammtisch_reports",
    // What happened at the Stammtisch, without text: the table names the course.
    "stammtisch_events",
    // Language exchange and unpaid tutors (`exchange/`): about a person and a conversation between two, not a course;
    // a tutor's table opens a Stammtisch table, and that one names the course.
    "exchange_profiles", "exchange_conversations", "exchange_messages", "exchange_reads", "exchange_hides", "exchange_starts", "exchange_bans", "exchange_moderation_log",
    // A voice note in one of those conversations, and a call between its two people with the signals that set it up (T04, T05).
    "exchange_voice_notes", "exchange_calls", "exchange_call_signals",
    "tutor_profiles", "tutor_tables", "tutor_seats", "tutor_reviews",
    // The Stammtisch's rulebook: one row per course, the course is its key and has no default to fall back to.
    "stammtisch_rules",
    // Articles from openly licensed sources and their retellings: about the site, like the reading
    // shelf; a retelling is in the deployment's one variety (`VARIETY`), as the shelf's texts are.
    "reading_articles", "reading_retellings",
    // What subscribers paid (`pay/revenue.ts`): money for a plan, not for a course.
    "revenue_ledger",
    // What the company spends and holds (`domain/owner/costs.ts`): the company's books, not a course.
    "cost_entries",
    "metric_shares",
    // Links to the presentation (`domain/owner/investor-links.ts`): the company, not a course.
    "investor_links",
    // The executive portal (`lib/kits/deadlines`, `@bitbaum/adminkit/metrics, plan.ts`): the company's deadlines, its log and its plan.
    "portal_deadlines",
    "portal_sent",
    "plan_lines",
    "investor_updates",
    "foundation_reports",
    // Heidi's own wording in an interface language (`domain/review/interface.ts`): the site, not a course.
    "ui_reviews",
    "users", "sessions", "accounts", "verifications", "passkeys", "two_factors",
    // Heteronyms (`@bitbaum/accountkit/heteronyms`): keeper-to-life links and single-use handovers, per account not per course.
    "identity_links", "identity_handovers",
  ];

  test("every table is a course table with a course column, or is listed as not one", () => {
    const tables = (Object.values(schema) as unknown[]).filter((t): t is PgTable => is(t, PgTable));
    assert.ok(tables.length > 10);
    const undecided: string[] = [];
    for (const table of tables) {
      const name = getTableName(table);
      const column = (getTableColumns(table) as Record<string, { name: string; notNull: boolean; default?: unknown }>).course;
      if (COURSE_TABLES.includes(name)) {
        assert.ok(column, `${name} holds course progress and has no course column`);
        assert.equal(column.notNull, true);
        assert.equal(column.default, DEFAULT_COURSE.id, `${name}.course must default to the course old rows belong to`);
      } else if (!NOT_COURSE_TABLES.includes(name)) undecided.push(name);
    }
    assert.deepEqual(undecided, [], `decide whether these tables belong to a course: ${undecided.join(", ")}`);
  });
});
