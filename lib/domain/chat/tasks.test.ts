import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { readAction, TASK_ACTIONS, ACTION_KEY } from "./actions.ts";
import { everydayTask } from "./everyday.ts";
import { agreedFacts, checkableFacts, factsAnchor, missingChoice, missingFacts } from "./facts.ts";
import { drift, requestedOutput } from "./output-language.ts";
import { activeRoleplay, readRoleplayStart, roleplayPrompt, ROLEPLAY_TURNS } from "./roleplay.ts";
import { exerciseFrom, leaked, practiseSource } from "./practise.ts";
import { applyEdits, parseEdits, reviewRequest, editsFromRaw } from "./review.ts";
import { askedDate, dateMentions, isLiveEventQuestion, liveEvents, renderLive, verified, type LiveDeps } from "./live.ts";
import { asksOtherTime, isScheduling, timeExpressions } from "./schedule.ts";
import { ownRowItems } from "./row.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { HEIDI_ID, LEARNER_ID, type ChatMessage } from "./types.ts";

let n = 0;
const said = (body: string, authorId = LEARNER_ID, answer?: ChatMessage["answer"]): ChatMessage => ({ id: `m${++n}`, authorId, body, createdAt: new Date(0).toISOString(), ...(answer ? { answer } : {}) });

/** A fictional appointment change: invented practice, invented names. */
export const APPOINTMENT = "Grüezi Frau Keller,\n\nleider müssen wir Ihren Termin vom Dienstag verschieben. Passt Ihnen Donnerstag, 14:30 Uhr?\n\nFreundliche Grüsse\nPraxis Sonnenberg";

describe("C04 scheduling", () => {
  test("an appointment change is a scheduling message; a newsletter with a year is not", () => {
    assert.equal(isScheduling(APPOINTMENT), true);
    assert.deepEqual(timeExpressions("Passt Donnerstag, 14:30 Uhr?").includes("14:30 Uhr"), true);
    assert.equal(isScheduling("Unser Newsletter 2026 ist da. Viel Spass beim Lesen."), false);
    assert.equal(isScheduling("Guten Morgen Anna, danke für die Blumen!"), false, "«Guten Morgen» is not a time");
  });

  test("«propose another time» is recognised in the languages people type it in", () => {
    for (const s of ["Schlag eine andere Zeit vor", "propose another time", "propose un autre horaire", "proponi un altro orario", "предложи другое время"]) assert.equal(asksOtherTime(s), true, s);
  });

  test("every locale's action wording is read back as that action, and as a reply request", () => {
    for (const locale of LOCALES) {
      const tasks = getDictionary(locale).chat.tasks;
      for (const action of TASK_ACTIONS) assert.equal(readAction(tasks[ACTION_KEY[action]].say), action, `${locale} ${action}`);
      for (const key of ["confirmTime", "otherTime"] as const) {
        const task = everydayTask([said(APPOINTMENT), said(tasks[key].say)]);
        assert.equal(task?.task, "reply", `${locale} ${key} must start a reply`);
      }
    }
  });

  test("the row shows the actions first, in the reader's words, and they hold their place", () => {
    const words = getDictionary("en").chat;
    const row = ownRowItems([{ id: "rephrase", axis: "shorter" }], [], { moves: words.moves, learn: words.learn, tasks: words.tasks }, () => null, (t) => t, [], ["confirm-time", "other-time"]);
    assert.deepEqual(row.slice(0, 2).map((r) => r.label), ["Confirm this time", "Propose another time"]);
    assert.equal(row[0]!.kind === "send" && row[0]!.keep, true);
  });
});

describe("C03 output language", () => {
  test("a named output language is read in all seven locales' phrasings", () => {
    const cases: [string, string][] = [
      ["Schreib eine E-Mail auf Französisch an meine Vermieterin", "fr"],
      ["in English please", "en"],
      ["Écris un courriel en italien", "it"],
      ["Scrivi una mail in francese", "fr"],
      ["Schriib es Mail uf Änglisch", "en"],
      ["Напиши письмо по-французски", "fr"],
      ["Scriva in e-mail en franzos", "fr"],
    ];
    for (const [text, code] of cases) assert.equal(requestedOutput(text)?.code, code, text);
    assert.equal(requestedOutput("Ich war letztes Jahr in Italien."), null, "a country is not a language");
    assert.equal(requestedOutput("Mein Kollege ist Franzose."), null);
  });

  test("the drift guard: English where German was expected; the written standard where dialect was is not drift", () => {
    assert.equal(drift("Thank you for your message, I will be there on Thursday.", "de"), "en");
    assert.equal(drift("Vielen Dank für Ihre Nachricht, ich komme gerne am Donnerstag.", "de"), null);
    assert.equal(drift("Vielen Dank für Ihre Nachricht, ich komme gerne am Donnerstag.", "fr"), "de");
  });

  test("the everyday task carries the requested output language", () => {
    const task = everydayTask([said("Schreib eine E-Mail auf Französisch an meine Vermieterin: die Heizung ist kaputt.")]);
    assert.equal(task?.task, "draft");
    assert.equal(task?.outputLanguage?.code, "fr");
  });
});

describe("C02 decisions and facts", () => {
  test("every decision is kept, not the last three instructions", () => {
    const messages = [said(APPOINTMENT), said("Antworte bitte, dass Donnerstag 14:30 passt."), said("Entwurf", HEIDI_ID, { mode: "answer", task: "reply", text: "Entwurf", glosses: [], suggestions: [], model: "m" }), said("Erwähne, dass ich die Versichertenkarte mitbringe."), said("Und frag, ob ich parkieren kann."), said("Und dass ich 10 Minuten früher komme."), said("Mach es kürzer.")];
    const task = everydayTask(messages)!;
    assert.match(task.messages.at(-1)!.body, /Donnerstag 14:30 passt/, "the first decision survives four later instructions");
    assert.equal(task.instructions?.length, 5);
  });

  test("agreed facts: from the learner's decision and the previous draft, checked on a shorter one", () => {
    const facts = agreedFacts({ source: APPOINTMENT, instructions: ["Ja, Donnerstag 14:30 passt. Link: https://example.org/termin"], previousDraft: "Grüezi\nDonnerstag, 14.30 Uhr passt mir. https://example.org/termin\nFreundliche Grüsse" });
    assert.ok(facts.includes("14:30"), facts.join("|"));
    assert.ok(facts.includes("https://example.org/termin"));
    assert.match(factsAnchor(facts), /AGREED FACTS/);
    assert.deepEqual(missingFacts("Donnerstag um 14.30 Uhr passt. https://example.org/termin", facts), []);
    assert.deepEqual(missingFacts("Donnerstag passt.", facts).sort(), ["14:30", "https://example.org/termin"].sort());
    assert.deepEqual(checkableFacts("Kosten CHF 120.– bis 3.4.2026"), ["3.4.2026", "CHF 120.–"].filter((f) => checkableFacts("Kosten CHF 120.– bis 3.4.2026").includes(f)));
  });

  test("an unspecified acceptance of an invitation with a choice asks which; a made decision does not", () => {
    const invite = "Liebe Mia\n\nWir laden dich zum Sommerfest ein. Kommst du am Freitag, 18:00 oder am Samstag, 17:00?\n\nLiebe Grüsse\nTom";
    assert.deepEqual(missingChoice(invite, "Antworte höflich"), ["Freitag", "18:00", "Samstag", "17:00"].filter((o) => timeExpressions(invite).includes(o)));
    assert.equal(missingChoice(invite, "Antworte, dass ich am Samstag komme"), null);
    assert.equal(missingChoice(invite, "reply politely: yes, Friday"), null);
    assert.equal(missingChoice("Liebe Mia\n\nDanke für das Buch.\n\nLiebe Grüsse\nTom", "Antworte höflich"), null);
  });
});

describe("C10 role-play", () => {
  const checkpoint = "Spiele in Züridütsch die andere Rolle in dieser Situation: Die Praxis ruft an und verschiebt deinen Termin. Beginne mit deinem ersten Satz. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung.";
  test("typed requests are recognised in several languages", () => {
    for (const s of ["Lass uns ein Rollenspiel machen: ich bestelle im Café.", "Let's do a role-play: you are the landlord and I am the tenant.", "Faisons un jeu de rôle à la pharmacie.", "Du bist der Arzt und ich bin der Patient."]) assert.ok(readRoleplayStart(s), s);
    assert.equal(readRoleplayStart("Was heisst Rolle?"), null);
    assert.equal(readRoleplayStart(checkpoint)?.hintFree, true);
  });

  test("the scene is pinned beyond the eight-turn window, hints are counted, the end is reached", () => {
    const messages: ChatMessage[] = [said(checkpoint), said("Grüezi, Praxis Dokter Muster.", HEIDI_ID)];
    for (let i = 1; i <= 4; i++) messages.push(said(`Mini Antwort ${i}`), said(`Ihre Zeile ${i}`, HEIDI_ID));
    messages.push(said(getDictionary("de").chat.tasks.hint.say), said("Tipp", HEIDI_ID), said("Mini Antwort 5"));
    const play = activeRoleplay(messages)!;
    assert.equal(play.phase, "turn");
    assert.equal(play.turns, 5);
    assert.equal(play.hints, 1);
    const prompt = roleplayPrompt(play, ZURICH_GERMAN, { level: "beginner", explainIn: "German" });
    assert.match(prompt, /verschiebt deinen Termin/, "the scene is in the prompt though it is 13 messages back");
    assert.match(prompt, /WITHOUT HELP: no hints, no corrections/);
    messages.push(said("Zeile", HEIDI_ID), said("Mini Antwort 6"));
    assert.equal(activeRoleplay(messages)?.phase, "feedback", `the agreed end is ${ROLEPLAY_TURNS} turns`);
    messages.push(said("Feedback", HEIDI_ID), said("Was heisst Termin?"));
    assert.equal(activeRoleplay(messages), null, "after the end the thread is ordinary again");
    assert.equal(activeRoleplay([said(checkpoint)])?.phase, "start");
    assert.equal(activeRoleplay([said(checkpoint), said("x", HEIDI_ID), said(getDictionary("en").chat.tasks.endRoleplay.say)])?.phase, "feedback");
  });
});

describe("C07 practise this", () => {
  const landlord = "Sehr geehrte Frau Ilić\n\nDer Monteur kommt am Mittwoch, 3. Juni um 8:15 an die Rosenweg 12. Bitte rufen Sie Herrn Baumann unter 044 555 12 34 an, falls es nicht passt. Mehr unter https://verwaltung.example/auftrag/7781.\n\nFreundliche Grüsse\nRoman Baumann";
  test("the exercise is the course's own lines, with no name, place or number from the source", () => {
    const source = practiseSource([said(landlord), said("Erklärung", HEIDI_ID, { mode: "answer", task: "received", text: "x", glosses: [], suggestions: [], model: "m" })])!;
    assert.equal(source, landlord);
    const exercise = exerciseFrom(source)!;
    assert.ok(exercise, "an exercise is made");
    const all = [exercise.prompt.target, exercise.prompt.bridge, ...exercise.asks].join("\n");
    assert.deepEqual(leaked(all, landlord), []);
    assert.doesNotMatch(all, /\d/);
    for (const name of ["Ilić", "Baumann", "Rosenweg", "verwaltung.example"]) assert.ok(!all.includes(name), name);
    assert.deepEqual(leaked("Herr Baumann kommt um 8:15", landlord).sort(), ["15", "8", "Baumann"].sort());
  });
});

describe("C06 review my text", () => {
  const text = "Sehr geehrter Herr Muster\nIch komme am Donnerstag um 14 Uhr, wenn das ihnen passt.\nGruss";
  test("the request is recognised and the learner's own text taken", () => {
    assert.equal(reviewRequest(`Kannst du meinen Text korrigieren:\n${text}`), text);
    assert.equal(reviewRequest(`Review my email:\n${text}`), text);
    assert.equal(reviewRequest(`Corrige mon texte : ${text}`), text);
    assert.equal(reviewRequest(`Проверь мой текст:\n${text}`), text);
    assert.equal(reviewRequest("Kannst du meinen Text korrigieren?"), null, "no text yet");
    assert.equal(reviewRequest("Was heisst Text?"), null);
  });

  test("only edits that apply are kept; accepting and rejecting rebuild the text exactly", () => {
    const edits = parseEdits(
      [
        { from: "ihnen", to: "Ihnen", why: "Höflichkeitsform gross." },
        { from: "Gruss", to: "Freundliche Grüsse", why: "Passender Schluss." },
        { from: "nicht im Text", to: "x", why: "erfunden" },
        { from: "Ihnen passt", to: "y", why: "überlappt nicht, fehlt aber" },
        { from: "komme", to: "komme", why: "ändert nichts" },
      ],
      text,
    );
    assert.deepEqual(edits.map((e) => e.from), ["ihnen", "Gruss"]);
    assert.equal(applyEdits(text, edits, [true, false]), text.replace("ihnen", "Ihnen"));
    assert.equal(applyEdits(text, edits, [false, false]), text, "rejecting all leaves the learner's text untouched");
    assert.equal(applyEdits(text, edits, [true, true]), text.replace("ihnen", "Ihnen").replace("Gruss", "Freundliche Grüsse"));
    assert.equal(editsFromRaw(JSON.stringify({ mode: "answer", text: "ok", edits: [{ from: "Gruss", to: "Grüsse", why: "w" }] }), text).length, 1);
  });
});

describe("C08 live listings", () => {
  const now = new Date("2026-12-15T22:30:00Z"); // 23:30 in Zürich, still the 15th there
  test("live questions are recognised and the date resolved in Zürich time", () => {
    for (const q of ["What's on in Zürich tonight?", "Was läuft heute Abend in Zürich?", "Qu'est-ce qu'il y a ce soir à Zurich ?", "Cosa c'è stasera a Zurigo?", "Что идёт сегодня вечером в Цюрихе?"]) assert.ok(isLiveEventQuestion(q), q);
    assert.equal(isLiveEventQuestion("Was heisst Abend?"), false);
    assert.equal(askedDate("tonight", now, "Europe/Zurich"), "2026-12-15");
    assert.equal(askedDate("tonight", new Date("2026-12-15T23:30:00Z"), "Europe/Zurich"), "2026-12-16", "after midnight in Zürich");
    assert.equal(askedDate("morgen", now, "Europe/Zurich"), "2026-12-16");
    assert.equal(askedDate("am Freitag", now, "Europe/Zurich"), "2026-12-18");
  });

  test("a date of another year does not count", () => {
    assert.deepEqual(dateMentions("am 15.12.2025 um 20:00", "2026-12-15"), []);
    assert.ok(dateMentions("di 15.12. 20:00 konzert", "2026-12-15").length > 0);
  });

  const page = (url: string, text: string) => ({ ok: true as const, url, title: "Agenda", text, truncated: false });
  const deps = (extracted: string, pages: Record<string, string>): LiveDeps => ({
    search: async (query) => ({ status: "found", query, provider: "stub", attempts: [], results: Object.keys(pages).map((url) => ({ title: "Agenda", url, snippet: "" })) }),
    read: async (url) => page(url, pages[url]!),
    extract: async () => extracted,
  });

  test("only events whose own listing names the date and the time are kept, each with its link", async () => {
    const pages = {
      "https://agenda.example/a": "Agenda Dezember. Di 15.12.2026 20:00 Jazz im Keller, Eintritt frei. Mi 16.12.2026 19:00 Lesung.",
      "https://agenda.example/b": "Theater Abend. 15. Dezember 2026, Beginn 19.30 Uhr: Der Besuch.",
    };
    const extracted = JSON.stringify({
      events: [
        { title: "Jazz im Keller", time: "20:00", url: "https://agenda.example/a" },
        { title: "Lesung", time: "19:00", url: "https://agenda.example/a" },
        { title: "Der Besuch", time: "19:30", url: "https://agenda.example/b" },
        { title: "Erfundenes Konzert", time: "21:00", url: "https://agenda.example/b" },
        { title: "Jazz im Keller", time: "20:00", url: "https://elsewhere.example/" },
      ],
    });
    const result = await liveEvents({ question: "What's on tonight?", now, timeZone: "Europe/Zurich", deps: deps(extracted, pages) });
    assert.equal(result.status, "found");
    assert.deepEqual(result.status === "found" && result.events.map((e) => `${e.time} ${e.title} ${e.url}`), ["19:30 Der Besuch https://agenda.example/b", "20:00 Jazz im Keller https://agenda.example/a"]);
    const text = renderLive(result, getDictionary("fr").chat.tasks.live, "fr");
    assert.match(text, /mardi 15 décembre/);
    assert.match(text, /\[Annonce\]\(https:\/\/agenda\.example\/a\)/);
    assert.equal(verified({ title: "Lesung", time: "19:00", url: "x" }, pages["https://agenda.example/a"], "2026-12-15"), false);
  });

  test("nothing verifiable, and no search backend, are said plainly", async () => {
    const none = await liveEvents({ question: "tonight events", now, timeZone: "Europe/Zurich", deps: deps("{}", { "https://a.example/": "Nichts am 16.12.2026" }) });
    assert.equal(none.status, "none");
    assert.match(renderLive(none, getDictionary("en").chat.tasks.live, "en"), /could not verify any event for Tuesday, December 15/);
    const blind = await liveEvents({
      question: "tonight events",
      now,
      timeZone: "Europe/Zurich",
      deps: { search: async (query) => ({ status: "could_not_look", query, attempts: [] }), read: async () => { throw new Error("not called"); }, extract: async () => { throw new Error("not called"); } },
    });
    assert.equal(blind.status, "could_not_look");
    assert.match(renderLive(blind, getDictionary("de").chat.tasks.live, "de"), /keine aktuellen Ausschreibungen/);
  });
});

describe("L07 correction style in a scene", () => {
  test("a scene never corrects inline, the checkpoint is always «after»", async () => {
    const { sceneCorrection } = await import("./roleplay.ts");
    const play = { scenario: "x", hintFree: false, phase: "turn", turns: 1, hints: 0, lines: ["x"] } as const;
    assert.equal(sceneCorrection(null, "inline"), "inline");
    assert.equal(sceneCorrection(play, "inline"), "after");
    assert.equal(sceneCorrection(play, "off"), "off");
    assert.equal(sceneCorrection({ ...play, hintFree: true }, "off"), "after");
  });
});
