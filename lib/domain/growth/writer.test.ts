import { test } from "node:test";
import assert from "node:assert/strict";
import { callProposal, CALL_OUTCOMES, isCallOutcome } from "./calls.ts";
import { results, stateOf, type GrowthEvent } from "./pipeline.ts";
import { cleanProfile } from "./segments.ts";
import { VOICE_DE } from "../../config/sales-voice.ts";
import { assembleMail, checkProfile, checkScript, draftProfile, mailProblems, numbersIn, plainScript, unknownNumbers, writeCallScript, writeMail, type Ask, type Brief } from "./writer.ts";

/** The writer's checks, calls in the log, and stored customer types. Synthetic names only. */

const BRIEF: Brief = {
  organisation: "Alterszentrum Testwiese",
  person: { name: "Anna Muster", role: "Leiterin Bildung" },
  facts: [{ text: "Alterszentrum Testwiese in Uster hat 312 Betten.", source: "Pflegeheimliste" }],
  profile: { pain: "Neue Mitarbeitende verstehen die Mundart im Rapport nicht.", promise: "Kurze Übungen auf dem Handy.", offer: "Ein Pilot über drei Monate.", avoid: ["Kunden nennen"], roles: ["Leitung Bildung"] },
  sender: "Beat Beispiel, Heidi",
  link: "https://heidi.example/de/organisations/care?utm_source=mail",
  voice: VOICE_DE,
};

const GOOD_MIDDLE = "Sie führen in Uster ein Haus mit 312 Betten. Heidi bietet kurze Übungen auf dem Handy, mit denen neue Mitarbeitende Mundart verstehen lernen: {link}\n\nWie lernen neue Mitarbeitende bei Ihnen heute die Mundart?";

test("numbersIn reads a number however it is grouped, and ignores links and durations", () => {
  assert.deepEqual(numbersIn("2'500 und 2’500 und 2.500 Betten, 20 Minuten, https://x.example/7", VOICE_DE.durations), ["2500", "2500", "2500"]);
  assert.deepEqual(numbersIn("20 Minuten"), ["20"], "durations are the voice's: without them, a number is a number");
});

test("unknownNumbers catches a number the facts do not hold, rounding included", () => {
  assert.deepEqual(unknownNumbers("Ihre 312 Betten", BRIEF), []);
  assert.deepEqual(unknownNumbers("über 300 Betten", BRIEF), ["300"]);
});

test("assembleMail: our greeting, the link in its slot, our sign-off, Swiss spelling", () => {
  const mail = assembleMail(BRIEF, "Mundart im Rapport.", "Das ist groß. Mehr: {link}");
  assert.equal(mail.subject, "Mundart im Rapport");
  assert.ok(mail.body.startsWith("Guten Tag Anna Muster\n\nDas ist gross. Mehr: https://heidi.example/"));
  assert.ok(mail.body.endsWith("Freundliche Grüsse\nBeat Beispiel, Heidi"));
});

test("mailProblems refuses invented numbers, claims and a missing link slot", () => {
  assert.deepEqual(mailProblems(BRIEF, "Mundart im Rapport", GOOD_MIDDLE), []);
  assert.ok(mailProblems(BRIEF, "Mundart", GOOD_MIDDLE.replace("312", "über 300")).includes("number-not-in-facts"));
  assert.ok(mailProblems(BRIEF, "Mundart", `${GOOD_MIDDLE} Unsere Kunden sind begeistert.`).includes("claim"));
  assert.ok(mailProblems(BRIEF, "Mundart", `${GOOD_MIDDLE} Ab CHF 9.`).includes("claim"));
  assert.ok(mailProblems(BRIEF, "Mundart", GOOD_MIDDLE.replace("{link}", "")).includes("no-link-slot"));
});

const asks = (...texts: string[]): Ask => async (_m, attempt) => {
  const text = texts[attempt];
  if (text === undefined) throw new Error("no answer");
  return { text, model: `free-${attempt}` };
};

test("writeMail tries again after a draft that fails a check, and returns the one that passes", async () => {
  const bad = JSON.stringify({ subject: "Mundart", body: GOOD_MIDDLE.replace("312", "400") });
  const good = JSON.stringify({ subject: "Mundart im Rapport", body: GOOD_MIDDLE });
  const written = await writeMail(BRIEF, asks(bad, good));
  assert.ok(written.ok);
  assert.equal(written.model, "free-1");
  assert.ok(written.value.body.includes(BRIEF.link));
});

test("writeMail says why when every attempt fails, so the caller falls back to its template", async () => {
  const written = await writeMail(BRIEF, asks("not json", "{}", JSON.stringify({ subject: "x", body: "Unsere Kunden {link}" })));
  assert.equal(written.ok, false);
  assert.ok(!written.ok && written.problems.includes("claim"));
});

const SCRIPT = {
  opening: "Guten Tag, hier ist Beat Beispiel von Heidi. Ich rufe an wegen neuer Mitarbeitender und der Mundart im Rapport.",
  askFor: "Ich würde gerne mit der Leitung Bildung sprechen.",
  questions: ["Wie lernen neue Mitarbeitende bei Ihnen die Mundart?", "Wo hapert es?", "Was haben Sie versucht?"],
  objections: [
    { they: "Schicken Sie eine Mail.", you: "Gerne, was soll drinstehen?" },
    { they: "Kein Budget.", you: "Verständlich. Wie lösen Sie es heute?" },
  ],
  close: "Hätten Sie in den nächsten Wochen zwanzig Minuten Zeit?",
  voicemail: "Guten Tag, hier ist Beat Beispiel von Heidi. Ich versuche es wieder.",
};

test("checkScript accepts a short, honest script and refuses invented numbers and claims", () => {
  assert.ok(checkScript(SCRIPT, BRIEF).ok);
  const numbers = checkScript({ ...SCRIPT, opening: `${SCRIPT.opening} 40 Heime arbeiten schon damit.` }, BRIEF);
  assert.ok(!numbers.ok && numbers.problems.includes("number-not-in-facts"));
  const claims = checkScript({ ...SCRIPT, close: "Unsere Kunden lieben es." }, BRIEF);
  assert.ok(!claims.ok && claims.problems.includes("claim"));
  assert.ok(!checkScript({ ...SCRIPT, questions: [] }, BRIEF).ok);
});

test("writeCallScript returns the first script that passes", async () => {
  const written = await writeCallScript(BRIEF, asks("{}", JSON.stringify(SCRIPT)));
  assert.ok(written.ok);
  assert.equal(written.value.questions.length, 3);
});

test("plainScript needs no model and claims nothing", () => {
  const script = plainScript(BRIEF);
  assert.ok(script.opening.includes("Beat Beispiel, Heidi"));
  assert.ok(script.askFor.includes("Anna Muster"));
  assert.ok(checkScript(script as unknown as Record<string, unknown>, BRIEF).ok, "the plain script passes the model's checks");
});

test("checkProfile keeps a new type's words and refuses figures and claims", async () => {
  const draft = { audience: "Hotelleitungen", roles: ["Personalleitung", "Direktion"], pain: "Gäste sprechen Mundart.", promise: "Kurze Übungen.", offer: "Ein Pilot.", avoid: ["Preise nennen"] };
  assert.ok(checkProfile(draft, VOICE_DE).ok);
  assert.ok(!checkProfile({ ...draft, pain: "80 % der Gäste sprechen Mundart." }, VOICE_DE).ok);
  assert.ok(!checkProfile({ ...draft, promise: "Unsere Kunden sparen Zeit." }, VOICE_DE).ok);
  assert.ok(!checkProfile({ ...draft, roles: [] }, VOICE_DE).ok);
  const written = await draftProfile("Hotels", "Hotels in Zürich", "Heidi.", VOICE_DE, asks(JSON.stringify({ ...draft, pain: "Die Straße." })));
  assert.ok(written.ok && written.value.pain === "Die Strasse.", "Swiss spelling");
});

// ---------------------------------------------------------------- calls

test("a call's outcome proposes the usual step; nobody reached moves nothing", () => {
  const now = new Date("2026-12-17T10:00:00Z");
  assert.deepEqual(callProposal("meeting", now), { mark: "meeting" });
  assert.deepEqual(callProposal("info", now), { mark: "replied" });
  assert.deepEqual(callProposal("no", now), { mark: "closed" });
  assert.deepEqual(callProposal("unreached", now), { mark: "keep" });
  assert.deepEqual(callProposal("later", now, "2027-01-10"), { mark: "snoozed", until: "2027-01-10" });
  assert.deepEqual(callProposal("later", now, "2026-01-01"), { mark: "snoozed", until: "2027-03-17" }, "a day in the past becomes 90 days");
  assert.ok(CALL_OUTCOMES.every(isCallOutcome));
  assert.ok(!isCallOutcome("maybe"));
});

test("a call reaches a prospect without counting as a mail touch", () => {
  const events: GrowthEvent[] = [
    { subject: "prospect:x", kind: "called", at: "2026-12-17T10:00:00Z", data: { outcome: "unreached" } },
    { subject: "prospect:x", kind: "called", at: "2026-12-18T10:00:00Z", data: { outcome: "interested" } },
    { subject: "prospect:x", kind: "replied", at: "2026-12-18T10:00:01Z", data: { via: "call" } },
  ];
  const state = stateOf(events);
  assert.equal(state.stage, "replied");
  assert.equal(state.touches.length, 0);
  assert.deepEqual(state.calls.map((c) => c.outcome), ["unreached", "interested"]);
  assert.equal(results([state]).contacted, 1);
});

// ---------------------------------------------------------------- stored types

test("cleanProfile keeps known fields, cut to size, and drops figures without a source", () => {
  const clean = cleanProfile({
    name: "  Hotels  ",
    pain: "x".repeat(5000),
    roles: ["A", "", "B"],
    figures: [
      { label: "Hotels", value: 100, unit: "Betriebe", area: "ZH", year: 2025, source: "BFS", url: "https://bfs.example", seen: "2026-12-17" },
      { label: "ohne Quelle", value: 5, unit: "", area: "", year: 2025, source: "", url: "", seen: "" },
    ],
    ...({ secret: "dropped" } as object),
  });
  assert.equal(clean.name, "Hotels");
  assert.equal(clean.pain?.length, 1200);
  assert.deepEqual(clean.roles, ["A", "B"]);
  assert.equal(clean.figures?.length, 1);
  assert.equal("secret" in clean, false);
});
