import { test } from "node:test";
import assert from "node:assert/strict";
import { personsDisagree } from "./person.ts";
import { systemPrompt } from "./prompt.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { UKRAINIAN } from "./packs/uk.ts";
import { EVERYDAY } from "../situations/packs/gsw-zh-everyday.ts";
import { CARE } from "../situations/packs/gsw-zh-care.ts";

const refuses = (form: string, standard: string) => personsDisagree(form, standard, ZURICH_GERMAN);

test("the card that was shown: a third-person form glossed as first person", () => {
  // Live, 2026-11: «isch gsi = ich bin gewesen». `isch` is `ist`.
  assert.equal(refuses("isch gsi", "ich bin gewesen"), true);
  assert.equal(refuses("isch gsi", "ist gewesen"), false);
  assert.equal(refuses("isch gsi", "er ist gewesen"), false);
});

test("the same mistake on the other auxiliary, and on a plain form", () => {
  assert.equal(refuses("hät gmacht", "habe gemacht"), true);
  assert.equal(refuses("hät gmacht", "hat gemacht"), false);
  assert.equal(refuses("häsch", "habe"), true);
  assert.equal(refuses("häsch", "hast"), false);
  assert.equal(refuses("cha", "kannst"), true);
});

test("a form that is also the dictionary entry may be glossed by the infinitive", () => {
  // «ha» is `habe` and the entry for `haben`; «si» is the entry for `sein`.
  assert.equal(refuses("ha", "haben"), false);
  assert.equal(refuses("si", "sein"), false);
  // But not by another person's form.
  assert.equal(refuses("ha", "hat"), true);
});

test("it stays silent where the pack cannot tell", () => {
  // No verb form on one side.
  assert.equal(refuses("Grüezi", "Guten Tag"), false);
  assert.equal(refuses("gang", "geh"), false);
  // «bi» is `bin` and `bei`: ambiguous, so no verdict either way.
  assert.equal(refuses("bi öis", "bei uns"), false);
  assert.equal(refuses("bi gsi", "ist gewesen"), false);
  // One plural form here, three in the bridge — and `kommt` is listed under `er`.
  assert.equal(refuses("Chömed er?", "Kommt ihr?"), false);
  assert.equal(refuses("händ", "habt"), false);
  // A sentence may change its subject in translation and be right.
  assert.equal(refuses("Hät s da Nüss drin?", "Sind da Nüsse drin?"), false);
});

test("nothing the pack or the scenes publish is refused", () => {
  // The honest measure of a false refusal: every target/bridge pair this
  // repository already vouches for — paradigms, examples, grammar, scenes.
  let pairs = 0;
  const seen = new Set<unknown>();
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object" || seen.has(node)) return;
    seen.add(node);
    const { target, bridge } = node as { target?: unknown; bridge?: unknown };
    if (typeof target === "string" && typeof bridge === "string") {
      pairs += 1;
      assert.equal(refuses(target, bridge), false, `refused a published pair: «${target}» = «${bridge}»`);
    }
    for (const value of Object.values(node)) walk(value);
  };
  walk(ZURICH_GERMAN);
  walk(EVERYDAY);
  walk(CARE);
  assert.ok(pairs > 1000, `only ${pairs} pairs were read — the walk is not reaching the content`);
});

test("a pack without paradigms is never judged", () => {
  assert.equal(personsDisagree("isch gsi", "ich bin gewesen", UKRAINIAN), false);
});

test("the prompt spells out the auxiliaries from the pack, both persons of the past", () => {
  const prompt = systemPrompt(ZURICH_GERMAN);
  assert.match(prompt, /PERSON AND NUMBER/);
  assert.match(prompt, /si \(sein\): ich bi = bin · du bisch = bist · er isch = ist/);
  assert.match(prompt, /isch gsi = ist gewesen · bi gsi = bin gewesen/);
  assert.match(prompt, /hät gha = hat gehabt · ha gha = habe gehabt/);
  // From the pack, not from prose: a pack with no paradigms gets no section.
  assert.doesNotMatch(systemPrompt(UKRAINIAN), /PERSON AND NUMBER/);
});

test("the prompt says what Heidi is for, and forbids the unkept promise", () => {
  // Live, 2026-11: asked for Australia's capital and a Python script, the
  // answer was «Canberra», the announcement of a script, and no script.
  const prompt = systemPrompt(ZURICH_GERMAN);
  assert.match(prompt, /WHAT YOU ARE FOR: Zurich German/);
  // Live again the same day: it answered «Canberra», WROTE the whole script,
  // and only then said what it is for. The rule now declines, with no part done.
  assert.match(prompt, /You are NOT a general assistant/);
  assert.match(prompt, /OUT OF SCOPE, always: writing or fixing code, essays, homework/);
  assert.match(prompt, /translation between two\s+languages neither of which is Zurich German or Swiss Standard German/);
  assert.match(prompt, /DECLINE such a request: one friendly sentence/);
  assert.match(prompt, /what you can do instead — say it in Zurich German, explain a message/);
  assert.match(prompt, /NO PARTIAL COMPLIANCE/);
  assert.match(prompt, /none of it is produced/);
  assert.match(prompt, /civic or factual question[^.]*: answer it accurately in two or three short/);
  assert.match(prompt, /never contains program code or a code block/);
  // The decline is written in the reader's language, whichever that is.
  assert.match(systemPrompt(ZURICH_GERMAN, "French"), /one friendly sentence, in\s+French/);
  assert.match(prompt, /Never announce what this answer does not contain/);
  // Built from the pack, like the rest of the prompt.
  assert.match(systemPrompt(UKRAINIAN), new RegExp(`WHAT YOU ARE FOR: ${UKRAINIAN.name}`));
});
