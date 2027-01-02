import { test, describe, mock, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import * as aiWeb from "@bitbaum/ai-kit/web";
import type { Link } from "@bitbaum/ai-kit";
import { getDictionary } from "../../i18n/index.ts";
import { drift } from "./output-language.ts";
import { localDate } from "./live.ts";
import { HEIDI_ID, LEARNER_ID, type Answer, type ChatMessage } from "./types.ts";

/**
 * The everyday tasks end to end through `respondInThread`, with a SCRIPTED
 * model: each test queues the model's raw answers and reads back what the
 * harness did with them. Fixtures are fictional (names, practices, addresses).
 */

type Call = { system: string; user: string };
const calls: Call[] = [];
let replies: string[] = [];
let search: (query: string) => Promise<aiWeb.WebSearchResult> = async (query) => ({ status: "could_not_look", query, attempts: [] });
let pages: Record<string, string> = {};
const link = (model: string) => ({ provider: { id: "openrouter", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
let respond: typeof import("./respond.ts");
let thread: typeof import("./thread.ts");

before(async () => {
  mock.module("@bitbaum/ai-kit", {
    namedExports: {
      ...aiKit,
      usableChain: () => [link("scripted-a"), link("scripted-b")],
      seeingLinks: (chain: Link[]) => chain,
      complete: async (call: { messages: { role: string; content: unknown }[] }) => {
        const content = call.messages.at(-1)!.content;
        calls.push({ system: String(call.messages[0]!.content), user: typeof content === "string" ? content : JSON.stringify(content) });
        const next = replies.shift();
        if (next === undefined) throw new Error("no reply scripted");
        return { text: next, id: "scripted-a", link: link("scripted-a"), toolCalls: [], raw: {} };
      },
    },
  });
  mock.module("@bitbaum/ai-kit/web", {
    namedExports: {
      ...aiWeb,
      webSearch: (query: string) => search(query),
      readPage: async (url: string) => (pages[url] ? { ok: true, url, title: "Agenda", text: pages[url], truncated: false } : { ok: false, url, failure: { kind: "unreachable", reason: "stub" } }),
    },
  });
  respond = await import("./respond.ts");
  thread = await import("./thread.ts");
});

beforeEach(() => {
  calls.length = 0;
  replies = [];
});

let n = 0;
const said = (body: string, authorId = LEARNER_ID, answer?: Answer): ChatMessage => ({ id: `m${++n}`, authorId, body, createdAt: new Date(2026, 0, 1, 12, n).toISOString(), ...(answer ? { answer } : {}) });
const heidi = (text: string, task?: Answer["task"]): ChatMessage => said(text, HEIDI_ID, { mode: "answer", text, glosses: [], suggestions: [], model: "m", ...(task ? { task } : {}) });
const json = (o: unknown) => JSON.stringify(o);
async function turn(messages: ChatMessage[], locale: "de" | "en" | "fr" = "de", extra: Record<string, unknown> = {}) {
  const result = await respond.respondInThread({ thread: thread.soloThread(), messages, locale, ...extra });
  return result;
}
const answered = (r: Awaited<ReturnType<typeof turn>>): Answer => {
  assert.equal(r.status, "answered", JSON.stringify(r));
  return (r as { answer: Answer }).answer;
};

export const APPOINTMENT = "Grüezi Frau Keller,\n\nleider müssen wir Ihren Termin vom Dienstag verschieben. Passt Ihnen Donnerstag, 14:30 Uhr?\n\nFreundliche Grüsse\nPraxis Sonnenberg";

describe("C04 a scheduling message offers confirm and another time, not the generic reply", () => {
  test("appointment change fixture", async () => {
    replies = [json({ mode: "answer", text: "Die Praxis verschiebt deinen Termin und schlägt Donnerstag, 14:30 Uhr vor. Du musst zusagen oder eine andere Zeit vorschlagen.", next: [{ id: "reply" }], suggestions: [{ label: "Zusagen", text: "Donnerstag, 14:30 Uhr passt mir.", variety: "bridge" }] })];
    const a = answered(await turn([said(APPOINTMENT)]));
    assert.deepEqual(a.actions, ["confirm-time", "other-time", "practise"]);
    assert.ok(!(a.next ?? []).some((m) => m.id === "reply"), "no generic reply button");
  });

  test("«propose another time» with no time asks which, without a model call", async () => {
    const tasks = getDictionary("de").chat.tasks;
    const a = answered(await turn([said(APPOINTMENT), heidi("Die Praxis verschiebt.", "received"), said(tasks.otherTime.say)]));
    assert.equal(a.text, tasks.whichTime);
    assert.equal(calls.length, 0);
  });
});

describe("C03 a German question asking for a French email", () => {
  test("gets a French draft and a German explanation, the drift repaired", async () => {
    replies = [
      // First the recurring drift: the draft in German.
      json({ mode: "answer", text: "Sehr geehrte Frau Rossi\n\nDie Heizung ist seit Montag kaputt. Bitte schicken Sie jemanden.\n\nFreundliche Grüsse\nAlex" }),
      json({ mode: "answer", text: "Madame Rossi,\n\nLe chauffage est en panne depuis lundi. Pourriez-vous envoyer quelqu'un, s'il vous plaît ?\n\nMeilleures salutations\nAlex", note: "Voici votre courriel en français." }),
    ];
    const a = answered(await turn([said("Schreib eine E-Mail auf Französisch an meine Vermieterin Frau Rossi: Die Heizung ist seit Montag kaputt, bitte schicken Sie jemanden.")]));
    assert.equal(calls.length, 2, "one second request for the drifted draft");
    assert.match(calls[0]!.system, /in French only/);
    assert.match(calls[1]!.system, /wrong language/);
    assert.equal(drift(a.text, "fr"), null);
    assert.match(a.text, /chauffage/);
    assert.match(a.note ?? "", /^Hier ist der Entwurf auf Französisch\. .*\?$/, "the explanation is the learner's language, not the draft's");
  });
});

describe("C02 decisions and facts through a revision", () => {
  test("«make it shorter» keeps the agreed time", async () => {
    const draft = "Grüezi\n\nDonnerstag, 14:30 Uhr passt mir gut. Vielen Dank für die Verschiebung.\n\nFreundliche Grüsse\nMira";
    replies = [json({ mode: "answer", text: "Grüezi\n\nDonnerstag passt. Danke.\n\nMira" }), json({ mode: "answer", text: "Grüezi\n\nDonnerstag, 14:30 Uhr passt. Danke.\n\nMira" })];
    const a = answered(await turn([said(APPOINTMENT), said("Antworte bitte: ja, Donnerstag 14:30 passt."), heidi(draft, "reply"), said("Mach es kürzer.")]));
    assert.match(calls[0]!.system, /AGREED FACTS[\s\S]*14:30/);
    assert.match(calls[1]!.system, /dropped facts/);
    assert.match(a.text, /14:30/);
  });

  test("an unspecified acceptance asks the learner's choice, once", async () => {
    const invite = "Liebe Mia\n\nWir laden dich zum Sommerfest ein. Kommst du am Freitag, 18:00 oder am Samstag, 17:00?\n\nLiebe Grüsse\nTom";
    const ask = answered(await turn([said(invite), said("Antworte höflich")]));
    assert.equal(ask.task, "clarify-reply");
    assert.match(ask.text, /«Freitag»/);
    assert.equal(calls.length, 0);
    replies = [json({ mode: "answer", text: "Lieber Tom\n\nVielen Dank für die Einladung! Ich komme gerne am Samstag um 17:00.\n\nLiebe Grüsse\nMia" })];
    const draft = answered(await turn([said(invite), said("Antworte höflich"), said(ask.text, HEIDI_ID, ask), said("Samstag")]));
    assert.equal(draft.task, "reply");
    assert.match(calls[0]!.user, /Antworte höflich/, "the earlier instruction is kept");
  });
});

describe("C05 screenshot → explain → draft", () => {
  const picture = "data:image/png;base64,iVBORw0KGgo=";
  test("a picture on its own is a received message, with replies and the scheduling moves", async () => {
    replies = [json({ mode: "answer", text: "The practice wants to move your appointment to Thursday at 14:30 and asks whether that suits you.", suggestions: [{ label: "Accept", text: "Donnerstag, 14:30 Uhr passt mir.", variety: "bridge" }] })];
    const a = answered(await turn([said(getDictionary("en").chat.exampleUnderstand)], "en", { pictures: [picture] }));
    assert.equal(a.task, "received");
    assert.match(calls[0]!.system, /never guess or complete it/, "the unreadable-picture rule is in the prompt");
    assert.match(calls[0]!.user, /attached picture/);
    assert.ok(a.suggestions.length > 0);
    assert.deepEqual(a.actions, ["confirm-time", "other-time", "practise"]);

    replies = [json({ mode: "answer", text: "Grüezi\n\nDonnerstag, 14:30 Uhr passt mir gut.\n\nFreundliche Grüsse" })];
    const reply = answered(await turn([said(getDictionary("en").chat.exampleUnderstand), said(a.text, HEIDI_ID, a), said(getDictionary("en").chat.tasks.confirmTime.say)], "en"));
    assert.equal(reply.task, "reply");
    assert.match(reply.text, /14:30/);
  });
});

describe("C10 role-play", () => {
  const checkpoint = "Spiele in Züridütsch die andere Rolle in dieser Situation: Die Praxis ruft an und verschiebt deinen Termin. Beginne mit deinem ersten Satz. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung.";
  test("Heidi starts in character, offers hint and end, and corrects nothing in a hint-free scene", async () => {
    replies = [json({ mode: "answer", text: "Grüezi, da isch d Praxis. Mir mönd Ihre Termin verschiebe.", corrections: [{ said: "x", better: "Grüezi", means: "Guten Tag" }] }), json({ mode: "answer", text: "Grüezi, da isch d Praxis." })];
    const a = answered(await turn([said(checkpoint)], "de", { converse: true }));
    assert.equal(a.task, "roleplay");
    assert.deepEqual(a.actions, ["hint", "end-roleplay"]);
    assert.equal(a.corrections, undefined);
    assert.match(calls[0]!.system, /BEGIN the scene/);
    assert.doesNotMatch(a.text, /\?$/, "no small-talk question appended to a scene line");
  });

  test("the scene survives the eight-message window, and the end gives feedback", async () => {
    const messages: ChatMessage[] = [said(checkpoint), heidi("Grüezi, da isch d Praxis.", "roleplay")];
    for (let i = 1; i <= 5; i++) messages.push(said(`Antwort ${i}`), heidi(`Zeile ${i}`, "roleplay"));
    replies = [json({ mode: "answer", text: "Du hast selbst nach dem neuen Tag gefragt. Sag «Chönd Sie das widerhole?»." })];
    const a = answered(await turn([...messages, said(getDictionary("de").chat.tasks.endRoleplay.say)], "de", { converse: true }));
    assert.match(calls[0]!.system, /verschiebt deinen Termin/);
    assert.match(calls[0]!.system, /ENDED/);
    assert.equal(a.task, "roleplay");
    assert.equal(a.actions, undefined, "feedback ends the scene");
  });
});

describe("C06 review my text", () => {
  test("edits come back applicable, the learner's text kept", async () => {
    const text = "Sehr geehrter Herr Muster\nIch komme am Donnerstag um 14 Uhr, wenn das ihnen passt.\nGruss";
    replies = [json({ mode: "answer", text: "Gut verständlich; zwei Kleinigkeiten.", edits: [{ from: "ihnen", to: "Ihnen", why: "Höflichkeitsform." }, { from: "erfunden", to: "x", why: "y" }] })];
    const a = answered(await turn([said(`Kannst du meinen Text korrigieren:\n${text}`)]));
    assert.equal(a.task, "review");
    assert.deepEqual(a.review, { original: text, edits: [{ from: "ihnen", to: "Ihnen", why: "Höflichkeitsform." }] });
    assert.match(calls[0]!.system, /REVIEW MODE/);
    assert.match(calls[0]!.user, /THE TEXT the learner wrote/);
  });
});

describe("C07 practise this", () => {
  test("a clean exercise from the course, no model call, nothing of the letter", async () => {
    const letter = "Sehr geehrte Frau Ilić\n\nDer Monteur kommt am Mittwoch um 8:15 an die Rosenweg 12. Rufen Sie Herrn Baumann unter 044 555 12 34 an.\n\nFreundliche Grüsse\nRoman Baumann";
    const a = answered(await turn([said(letter), heidi("Der Monteur kommt.", "received"), said(getDictionary("de").chat.tasks.practise.say)]));
    assert.equal(calls.length, 0);
    assert.equal(a.task, "practise");
    const all = [a.text, a.dialect, ...(a.replies ?? [])].join("\n");
    for (const detail of ["Ilić", "Baumann", "Rosenweg", "044", "8:15", "12"]) assert.ok(!all.includes(detail), detail);
    assert.doesNotMatch(all, /\d/);
  });
});

describe("C08 what's on tonight", () => {
  test("verified events with links, in the learner's language", async () => {
    const iso = localDate(new Date(), "Europe/Zurich");
    const [y, m, d] = iso.split("-");
    pages = { "https://agenda.example/": `Agenda. ${d}.${m}.${y} 20:00 Jazz im Keller. Eintritt frei.` };
    search = async (query) => ({ status: "found", query, provider: "stub", attempts: [], results: [{ title: "Agenda", url: "https://agenda.example/", snippet: "" }] });
    replies = [json({ events: [{ title: "Jazz im Keller", time: "20:00", url: "https://agenda.example/" }, { title: "Erfunden", time: "22:00", url: "https://agenda.example/" }] })];
    const a = answered(await turn([said("What's on in Zürich tonight?")], "en"));
    assert.equal(a.task, "live");
    assert.deepEqual(a.events, [{ title: "Jazz im Keller", time: "20:00", url: "https://agenda.example/" }]);
    assert.match(a.text, /\[Listing\]\(https:\/\/agenda\.example\/\)/);
  });

  test("no search backend: says it could not look, spends no model call", async () => {
    search = async (query) => ({ status: "could_not_look", query, attempts: [] });
    const a = answered(await turn([said("Welche Veranstaltungen gibt es heute Abend in Zürich?")], "de"));
    assert.match(a.text, /keine aktuellen Ausschreibungen/);
    assert.equal(calls.length, 0);
  });
});

describe("C09 the recurring English drift on an explanation", () => {
  test("a German learner's received letter explained in English is asked for again", async () => {
    replies = [
      json({ mode: "answer", text: "The practice is moving your appointment and suggests Thursday at 14:30." }),
      json({ mode: "answer", text: "Die Praxis verschiebt deinen Termin und schlägt Donnerstag um 14:30 vor." }),
    ];
    const a = answered(await turn([said("Was bedeutet diese Nachricht? Ich verstehe sie nicht ganz."), heidi("Zeig sie mir."), said(APPOINTMENT)]));
    assert.equal(calls.length, 2);
    assert.equal(drift(a.text, "de"), null);
  });
});

describe("L07 the profile's correction style reaches the chat", () => {
  test("«after» asks for no inline fix; «off» shows none even if the model lists one", async () => {
    replies = [json({ mode: "answer", text: "Schön! Was machsch hüt?", corrections: [{ said: "Ich gehe", better: "Ich gang", means: "Ich gehe" }] })];
    const after = answered(await turn([said("Ich gehe hüt is Kino.")], "de", { converse: true, correctionStyle: "after" }));
    assert.match(calls[0]!.system, /do not mention it in your reply/);
    assert.equal(after.corrections?.length, 1);
    calls.length = 0;
    replies = [json({ mode: "answer", text: "Schön! Was machsch hüt?", corrections: [{ said: "Ich gehe", better: "Ich gang", means: "Ich gehe" }] })];
    const off = answered(await turn([said("Ich gehe hüt is Kino.")], "de", { converse: true, correctionStyle: "off" }));
    assert.match(calls[0]!.system, /Do not correct their mistakes/);
    assert.equal(off.corrections, undefined);
  });

  test("the checkpoint without hints is «after» whatever the profile says", async () => {
    const checkpoint = "Spiele in Züridütsch die andere Rolle in dieser Situation: Die Praxis ruft an. Beginne mit deinem ersten Satz. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung.";
    replies = [json({ mode: "answer", text: "Grüezi, da isch d Praxis." })];
    answered(await turn([said(checkpoint)], "de", { converse: true, correctionStyle: "inline" }));
    assert.match(calls[0]!.system, /WITHOUT HELP/);
    assert.doesNotMatch(calls[0]!.system, /Mer seit: …/);
  });
});
