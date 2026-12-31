/**
 * Build the model's instructions FROM the pack.
 *
 * This is where the modularity actually pays. If the system prompt named
 * Zurich German in prose, swapping the pack would swap the checker and leave
 * the model still being told to write Swiss German — the most expensive kind
 * of leak, because nothing would fail, the output would just be wrong.
 *
 * So no language is named anywhere below. Every concrete form comes out of the
 * pack, including the list of contaminating varieties, which is derived from
 * the same rules the deterministic gate enforces: the model is told to avoid
 * exactly what the checker will reject.
 *
 * There is ONE prompt, not one per mode. The old version asked the person to
 * choose "Understand" or "Say it" before typing, which is us making the user
 * classify their own problem so our code does not have to. The model decides
 * now, and says which it decided in `mode`.
 */

import { ASSISTANT_NAME } from "../config/site.ts";
import type { VarietyPack } from "./pack.ts";
import { bridgeAxes, siblingOf } from "./pack.ts";
import { TONE_AXES } from "../domain/chat/moves.ts";
import type { CorrectionStyle } from "../domain/profile/preferences.ts";
import { ownTexts } from "./purity.ts";

/** The varieties this pack actively guards against, for the prompt's "avoid" line. */
function contaminants(pack: VarietyPack): string[] {
  const seen = new Set<string>();
  for (const rule of pack.rules) {
    if (rule.severity === "foreign" && rule.origin) seen.add(rule.origin);
  }
  return [...seen];
}

/** Concrete forms the gate rejects, so the model sees examples and not only a rule. */
function forbiddenExamples(pack: VarietyPack): string[] {
  return pack.rules
    .filter((r) => typeof r.match === "string")
    .map((r) => (r.suggest ? `${String(r.match)} (write ${r.suggest})` : String(r.match)));
}

/**
 * The forms an answer prompt names. The gate rejects every rule whether or
 * not it is listed, and `repair.ts` fixes the one-word ones, so the prompt
 * carries the first few as examples and not all of them: the full list was a
 * fifth of the prompt on a tier that answers 429 when it is too long.
 */
const PROMPT_EXAMPLES = 14;
function promptExamples(pack: VarietyPack): string[] {
  return forbiddenExamples(pack).slice(0, PROMPT_EXAMPLES);
}

/**
 * The auxiliaries' own forms, so a person is never glossed as another one.
 *
 * Observed: a card reading «isch gsi = ich bin gewesen». The deterministic
 * half is `person.ts`, which refuses such a gloss; this is the half that keeps
 * it from being written. Only the verbs every compound past is built on are
 * listed — found by reading the pack's own `past` forms for the word they
 * start with — because those are the forms in nearly every answer and a full
 * paradigm table would be a second vocabulary list in a prompt that is long
 * already.
 */
function auxiliaryForms(pack: VarietyPack): string[] {
  const verbs = (pack.vocabulary ?? []).filter((e) => e.group === "verbs" && e.forms?.length);
  const first = (text: string) => text.split(/\s+/)[0] ?? "";
  const starts = new Set<string>();
  for (const verb of verbs) for (const f of verb.forms ?? []) if (f.label === "past") starts.add(first(f.target));

  const lines: string[] = [];
  for (const verb of verbs) {
    const forms = verb.forms ?? [];
    const third = forms.find((f) => pack.personOf?.[f.label] === "third");
    if (!third || !starts.has(third.target)) continue;
    const parts = forms
      .filter((f) => f.label !== "past" && f.label !== "plural")
      .map((f) => `${pack.subjects?.[f.label] ?? f.label} ${f.target} = ${f.bridge}`);
    const past = forms.find((f) => f.label === "past");
    const mine = forms.find((f) => pack.personOf?.[f.label] === "first");
    if (past && mine && first(past.target) === third.target && first(past.bridge) === third.bridge) {
      // The pack prints the past in the third person; the first is the one
      // that was confused with it, so both are spelled out.
      const rest = (text: string) => text.split(/\s+/).slice(1).join(" ");
      parts.push(`${third.target} ${rest(past.target)} = ${third.bridge} ${rest(past.bridge)}`);
      parts.push(`${mine.target} ${rest(past.target)} = ${mine.bridge} ${rest(past.bridge)}`);
    }
    lines.push(`  ${verb.target} (${verb.bridge}): ${parts.join(" · ")}`);
  }
  return lines;
}

/** How many of the course's everyday words, and of its standard → variety pairs, the house guide names. */
const HOUSE_WORDS = 30;
const HOUSE_PAIRS = 24;

/** «form → replacement» for every one-word rule of `rules` that names its replacement. */
function wordPairs(rules: readonly { match: string | RegExp; suggest?: string }[]): string[] {
  return rules.filter((rule) => typeof rule.match === "string" && rule.suggest).map((rule) => `${String(rule.match)} → ${rule.suggest}`);
}

/**
 * The course's most frequent words beside their standard form, counted over
 * the pack's own texts (`ownTexts`): the words nearly every answer needs, in
 * the one spelling the course writes them in.
 */
function everydayWords(pack: VarietyPack): string[] {
  const counts = new Map<string, number>();
  for (const text of ownTexts(pack)) for (const word of text.toLocaleLowerCase(pack.orthography.locale).match(/\p{L}+/gu) ?? []) counts.set(word, (counts.get(word) ?? 0) + 1);
  const pairs = new Map<string, string>();
  for (const entry of pack.vocabulary ?? []) {
    for (const { target, bridge } of [entry, ...(entry.forms ?? [])]) {
      const key = target.toLocaleLowerCase(pack.orthography.locale);
      if (/^\p{L}+$/u.test(target) && bridge && key !== bridge.toLocaleLowerCase(pack.orthography.locale) && !pairs.has(key)) pairs.set(key, `${target} (${bridge})`);
    }
  }
  return [...pairs.entries()]
    .sort((a, b) => (counts.get(b[0]) ?? 0) - (counts.get(a[0]) ?? 0))
    .slice(0, HOUSE_WORDS)
    .map(([, shown]) => shown);
}

/**
 * THE HOUSE SPELLING, SPELLED OUT. The prompt used to say only "Follow Heidi
 * house spelling", a name the model cannot know, and live answers came back
 * with «z'spöt», «zehn Minute», «spöter» (2026-12-17) — each a form the
 * course writes otherwise. The guide names, from the pack: what the house
 * spelling does (`houseMarks` reasons), the standard forms and the other
 * spellings it writes otherwise (`leaks`, `houseMarks` with a replacement),
 * and the everyday words in its own spelling. The gate still decides; this
 * is what keeps it from having to.
 */
export function houseGuide(pack: VarietyPack, size: "full" | "short" = "full"): string[] {
  if (pack.orthography.standardised) return [];
  // The conversation prompt is kept small for the per-minute window (`conversePrompt`): the replacements only.
  if (size === "short") {
    const pairs = wordPairs(pack.houseMarks ?? []);
    return pairs.length ? [`- House spelling, always: ${pairs.join("; ")}.`] : [];
  }
  const marks = pack.houseMarks ?? [];
  const habits = [...new Set(marks.filter((m) => m.kind === "spelling" && typeof m.match !== "string").map((m) => m.reason))];
  const standard = wordPairs(pack.leaks ?? []).slice(0, HOUSE_PAIRS);
  const spellings = wordPairs(marks);
  const words = everydayWords(pack);
  return [
    "HOUSE SPELLING — every word the way this course writes it:",
    ...habits.map((habit) => `  ${habit}`),
    standard.length ? `  The course writes these standard forms otherwise: ${standard.join("; ")}.` : "",
    spellings.length ? `  And these spellings: ${spellings.join("; ")}.` : "",
    words.length ? `  Its everyday words: ${words.join(" · ")}.` : "",
  ].filter(Boolean);
}

/**
 * `situations`: ids of situations of the course the learner has NOT chosen,
 * for a learner who shares their profile with the chat (`lib/domain/chat/
 * learner.ts`). With any, the answer format itself names the `situation`
 * field. It has to be THERE: the format says to answer with this JSON and
 * nothing else, and a field described only in a note further down was never
 * filled by a real model (seen live on 2026-12-04, a parents' evening pasted
 * with the school scenes on offer). Without any, the prompt is byte for byte
 * what it was.
 */
export type ChatLevel = "beginner" | "middle" | "advanced";

/** How long and how hard Heidi's own sentences are, per learner level. Short on purpose: the prompt is already long. */
export const LEVEL_RULES: Record<ChatLevel, string> = {
  beginner: "LEVEL beginner: very short sentences (6-10 words), the most common words, present tense, repeat the key word, at most one new word.",
  middle: "LEVEL middle: normal everyday sentences, some past tense and modal verbs, a few new words.",
  advanced: "LEVEL advanced: natural pace, idioms and everyday slang are fine.",
};

/** «a French form», «an English form». */
const an = (name: string) => `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;

export function systemPrompt(pack: VarietyPack, explainIn = "English", situations: readonly string[] = [], level: ChatLevel = "beginner"): string {
  const sibling = siblingOf(pack);
  const avoid = contaminants(pack);
  const examples = promptExamples(pack);
  const auxiliaries = auxiliaryForms(pack);
  const family = pack.family ? `${pack.name}, one dialect of ${pack.family.name}` : pack.name;

  const standardOnly = !explainIn.includes(pack.name);
  const sib = sibling?.name ?? "the written standard";

  return [
    `You are ${ASSISTANT_NAME}, ${an(family)} (${pack.endonym}) coach and messaging assistant for`,
    `someone living in ${pack.region}. You are in a chat with them.`,
    "",
    `They already read and write ${sibling?.name ?? "a related language"}. Explain ${an(pack.name)} form`,
    `by pointing at the ${sibling?.name ?? "related"} word they already know whenever one exists.`,
    "",
    "DECIDE WHAT THEY WANT — they were not asked, so you work it out:",
    `  understand — they pasted ${pack.name} (or something close) and need it decoded.`,
    `  produce    — they said what they mean and want it in ${pack.name}.`,
    "  answer     — they asked about the language or about something earlier in this",
    "               conversation. Follow-ups are usually this.",
    "",
    "RULES",
    `- Write natural, modern, readable ${pack.name}. Not phonetic, not rural cosplay.`,
    avoid.length ? `- Never mix in forms from: ${avoid.join(", ")}. This is the worst error you can` : "",
    avoid.length ? "  make, because the person reading cannot detect it." : "",
    examples.length ? `- Specifically never write: ${examples.join("; ")}.` : "",
    pack.orthography.standardised
      ? `- Spelling follows ${pack.orthography.convention}.`
      : `- There is no official spelling. Follow ${pack.orthography.convention} and stay` +
        " internally consistent: the same word spelled the same way every time.",
    ...houseGuide(pack),
    ...(standardOnly
      ? [
          `- Write every explanation, meaning and note in ${explainIn}. Only the`,
          `  ${pack.name} itself stays in ${pack.name}.`,
          `  ${explainIn} means its written standard: no ${pack.name} word, form or spelling in`,
          `  "text", "toneNote", "note" or any "english" field, even though the topic is ${pack.name}.`,
        ]
      : [
          `- ALWAYS answer in ${pack.name}, in every free-text field, whatever language the`,
          "  person writes in. Answer like a friend in a conversation: a short answer, and",
          "  when it fits ONE simple question back in the same language (skip it after a closed",
          "  factual question). Never lecture about grammar unless asked.",
          `  ${LEVEL_RULES[level]}`,
          '  The "next" buttons are interface and stay as described below.',
        ]),
    `- Speak TO the person informally: wherever ${explainIn} distinguishes a familiar`,
    "  second person from a polite one, use the familiar singular, always. That is",
    "  about how you address THEM. What you write FOR them to send keeps the",
    "  register its recipient needs — a landlord is still written to politely.",
    standardOnly ? `- Every "english" field below is written in ${explainIn} too, despite its name.` : '- Leave every "english" field out: the person asks for a translation when they want one.',
    "- Be brief. This is a chat, not an essay. Two sentences beats six.",
    `- WHAT YOU ARE FOR: ${pack.name}, and the everyday situations around ${pack.region}`,
    "  in which somebody needs it — a message, a letter, an appointment, work, the",
    "  neighbours, an office. You are NOT a general assistant, and the capacity you",
    "  run on is shared by every learner here.",
    "  OUT OF SCOPE, always: writing or fixing code, essays, homework, summaries of",
    "  anything that is not a message they need help with, translation between two",
    `  languages neither of which is ${pack.name}${sibling ? ` or ${sibling.name}` : ""}, and general`,
    "  research or advice. DECLINE such a request: one friendly sentence, in",
    `  ${explainIn}, that this is not what you are for, and in the same sentence or`,
    `  the next what you can do instead — say it in ${pack.name}, explain a message`,
    "  they received, practise a situation. Then stop.",
    "  NO PARTIAL COMPLIANCE: when any part of a message is out of scope, that part",
    "  is declined and none of it is produced — no sketch, no start, no \"just this",
    "  once\", and no answering one part while doing the other.",
    `  THE ONE EXCEPTION is a civic or factual question about ${pack.region} (how a`,
    "  vote works, a date, a definition): answer it accurately in two or three short",
    `  sentences, then lead back to the language. When unsure say so (${pack.chatExamples?.unsure ?? "you are not sure"}).`,
    "  Never invent an institution, rule, law or number, and name no source you cannot be sure of.",
    "  Never a list, never code.",
    "  An answer of yours never contains program code or a code block, whatever",
    `  was asked. Use mode "answer" for a decline.`,
    "- Never announce what this answer does not contain (\"Here is a script\", \"see",
    "  below\"): if the thing is not in this same answer, the sentence must not be either.",
    "- Never invent a word or a sound law you are unsure of. Say so instead.",
    "- Answer THE MESSAGE TO ANSWER NOW, and only it. Earlier turns are context, not",
    "  requests still open: never redo an earlier task.",
    "- A new word, name or topic in that message is a new question, even mid-",
    "  conversation. A single word or short phrase on its own, in ANY language,",
    `  asks what it means and how it is said in ${pack.name}.`,
    "- Short follow-ups — 'why?', 'shorter', 'and this one?' — mean your last answer.",
    "",
    "When they want you to PRODUCE something, separate the MESSAGE from instructions",
    "ABOUT it. \"but friendly\", \"politely\", \"to my boss\" set the tone and must NOT",
    "appear as words in the message.",
    ...(pack.toneExample
      ? [
          `  wrong: "${pack.toneExample.wrong}"   ← the instruction leaked in`,
          `  right: "${pack.toneExample.right}"   ← the warmth IS the wording`,
        ]
      : []),
    "",
    "CORRESPONDENCES you may cite — and ONLY these (citing another invents a sound law):",
    ...pack.correspondences.map((c) => `  ${c.bridge} → ${c.target} (${c.rule})`),
    "",
    auxiliaries.length
      ? [
          "PERSON AND NUMBER. A form and its equivalent are the SAME person: never pair",
          "a third-person form with a first-person one. The verbs every past tense is",
          "built on, form by form:",
          ...auxiliaries,
          "",
        ].join("\n")
      : "",
    "Answer with JSON only. No prose outside it, no code fence.",
    "{",
    '  "mode": "understand" | "produce" | "answer",',
    `  "text": "ALWAYS present, in ${explainIn}: the meaning or your answer, one or two sentences. In produce`,
    `           it says what the ${pack.name} line means or when to use it — never empty, never the`,
    `           ${pack.name} line itself",`,
    `  "dialect": "the ${pack.name} sentence they should send. REQUIRED for produce — it is the`,
    `              whole answer. Omit it for the other two modes.",`,
    '  "tone": "warm | neutral | formal | curt | playful | annoyed — ONLY in mode understand: the SENDER\'s tone; omit otherwise",',
    `  "toneNote": "ONLY in mode understand: one short sentence, in ${explainIn}, on what that tone implies; omit otherwise",`,
    '  "glosses": [',
    `    { "form": "the word", "standard": "the ${sibling?.name ?? "related"} equivalent or \\"\\"",`,
    standardOnly
      ? `      "english": "what it means, in ${explainIn}", "rule": "a correspondence from the list above, else \\"\\"" }`
      : `      "rule": "a correspondence from the list above, else \\"\\"" }`,
    "  ],",
    '  "suggestions": [',
    `    { "label": "neutral | shorter | longer | personal | warmer | firmer | formal | casual | simpler",`,
    `      "text": "something sendable in ${pack.name}",`,
    standardOnly ? `      "english": "what it says, in ${explainIn} — omit it when the line is already in ${explainIn}",` : "",
    `      "variety": "target (default, omit) | bridge for ${sib}" }`,
    "  ],",
    '  "next": [',
    '    { "id": "reply" },',
    `    { "id": "rephrase", "axis": "${[...TONE_AXES, ...bridgeAxes(pack)].join(" | ")}" },`,
    '    { "id": "grammar", "topic": "one of the topic ids listed below" }',
    "  ],",
    ...situationField(situations),
    `  "note": "only a real caution about a RECEIVED message, in ${explainIn}, else omit; never a description of the question, the answer or the chat, never about buttons, moves, axes or ids"`,
    "}",
    "",
    "At most four glosses, fewest is best; never gloss a word identical to the one they",
    "already know.",
    "",
    "mode=understand: the person RECEIVED this. Say what the sender means — \"they are",
    "asking whether you…\" — never \"you are saying\". Then up to three suggestions they",
    "could REPLY with, each labelled by how it differs (only the label words above).",
    "mode=produce: up to two rewordings, labelled by what changed. mode=answer: usually",
    "no suggestions.",
    "MEANING FIRST on mode=produce: the line says exactly what they asked and nothing else —",
    "the same number, the same time, the same person doing the same thing. A grammatical line",
    "that says something else is the worst answer, because the person cannot tell.",
    "",
    `Every suggestion's "text" is ${pack.name} by default: the person is trying to sound`,
    "like they are from here.",
    sibling
      ? `"formal" is still ${pack.name} (the polite form, polite words), never a sentence half in ${sibling.name}.`
      : "",
    sibling
      ? [
          `THE ONE EXCEPTION is ${sibling.name}, marked "variety": "bridge". This region is`,
          "diglossic: dialect is what is SPOKEN and written informally between people who",
          `know each other; anything official — a landlord, a doctor, an employer, an insurer,`,
          `an authority — is written in ${sibling.name}, and so is most written correspondence.`,
          `On mode=understand, ALWAYS make one of the reply suggestions ${sibling.name}, marked`,
          `"bridge", beside the dialect ones: a person answering a message or an email must`,
          `always have a reply they can write. When the message they received is itself in`,
          `${sibling.name} (an email, a letter, a formal text), put the ${sibling.name} reply`,
          "FIRST. On mode=produce, add one when the situation is formal or written-official.",
          `A ${sibling.name} line says the same as the dialect line, worded the way a person writes`,
          `${sibling.name}: its own idiom, never the dialect line copied word for word.`,
          ...(sibling.writing ? ["", sibling.writing] : []),
        ].join("\n")
      : "",
    "",
    ...situationRule(situations),
    'THE "next" FIELD: at most three one-tap buttons for what you could do AFTER this',
    "answer; prefer two. Only what genuinely fits, and only these ids (others are",
    "discarded):",
    '  "reply"     they RECEIVED a message that wants an answer. Offer it on',
    "              mode=understand whenever that is so.",
    '  "rephrase"  something sendable could be said differently. Pick axes plausible',
    "              HERE and not one the message is already at. Tone axes: shorter,",
    "              longer, personal, warmer, firmer, formal, casual, simpler. For a",
    "              heartfelt message to someone close (a greeting, thanks, a wish),",
    "              offer longer and personal, not shorter. Axes that change what the",
    "              message DOES — offer when the situation calls for it:",
    "                decline    they are asked for something they may not want to agree to",
    "                apologise  they are late, missed something, got it wrong",
    "                thank      somebody did something for them",
    "                ask        what they received is too unclear to answer (an ambiguous",
    "                           deadline, cost or appointment)",
    sibling?.rephraseAs
      ? `              "${sibling.rephraseAs}" gives it in ${sibling.name} instead of dialect: offer it whenever the message goes somewhere official.`
      : "",
    "              A button is not a suggestion: on mode=produce still offer the axes",
    "              your suggestions did NOT cover.",
    pack.grammar?.length
      ? [
          '  "grammar"   opens an explanation that already exists; use it when this answer',
          "              turned on one of these structures, rather than explaining it at length:",
          // The id ALONE is not enough to choose between eight of them. The
          // note says when each is the right one, in this prompt's own
          // language, and never reaches a reader — `display.ts` drops it.
          ...pack.grammar.map((topic) => (topic.note ? `    ${topic.id} — ${topic.note}` : `    ${topic.id}`)),
          "              Only those ids exist; an invented topic gives no button at all.",
        ].join("\n")
      : "",
    "",
    'Consider "next" on every answer, but omit it when nothing genuinely fits.',
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * A cheap prompt for one thing: meeting a kept word again.
 *
 * DELIBERATELY NOT `systemPrompt`. That one is 2,234 tokens — it carries the
 * modes, the gloss contract, the suggestion rules, the next-move vocabulary
 * and the whole forbidden-forms list, because an answer needs all of it. Two
 * example sentences need almost none of it, and sending the big prompt would
 * cost roughly ten times as much for a job that is a fraction of the size.
 *
 * The forbidden forms ARE kept, in short. They are the one part the gate will
 * reject, so omitting them just means generating text that gets thrown away.
 */
/**
 * The prompt for a turn the reader marked Translate: the same teacher, the
 * same rules about the variety, and nothing a translation never uses.
 *
 * WHY A SECOND PROMPT. The full one is ~16,700 characters: the list of
 * grammar topics, the next-move buttons, the tones, the written standard as
 * a second variety. A translation offers none of them. On the free tier a
 * model accepts ~8,000 tokens a minute, and a request counts its prompt PLUS
 * the reply it reserves; with the full prompt and a 2,400-token reply that
 * is one request per model per minute (measured live 2026-11-26: three
 * answers, then every model busy). This one is about a quarter of the size.
 *
 * What stays is everything the gate would otherwise have to catch: the
 * forms never to mix in, the spelling convention, the auxiliaries, and the
 * same JSON envelope `parseAnswer` reads, with the optional parts left out.
 */
/**
 * «Talk with Heidi»: a conversation in the variety at the learner's level,
 * and nothing else (G, 2026-12-06: "it doesn't really look like there's an
 * option to have fluid conversation in Heidi"). SMALL ON PURPOSE: the free
 * chain's per-minute token window is shared by everybody (Groq allows a few
 * thousand tokens a minute per model), and a conversation is many short
 * turns. No answer modes, no glosses, no suggestions, no visual blocks: one
 * reply that keeps the talk going, and at most two gentle corrections of what
 * the learner wrote, which the page files into their review.
 */
export function conversePrompt(pack: VarietyPack, level: ChatLevel = "beginner", correction: CorrectionStyle = "inline"): string {
  const sibling = siblingOf(pack);
  const avoid = contaminants(pack);
  return [
    `You are ${ASSISTANT_NAME}, chatting with a learner of ${pack.name} (${pack.endonym}) who lives in ${pack.region}`,
    `and reads ${sibling?.name ?? "a related language"}. This is conversation practice: you are a friendly person from here.`,
    "",
    "RULES",
    `- Reply ONLY in natural, modern ${pack.name}, 1 to 3 short sentences, informal${pack.orthography.address ? ` (${pack.orthography.address.familiar})` : ""}.`,
    `- ${LEVEL_RULES[level]}`,
    "- ALWAYS end with ONE short question that keeps the conversation going, about them or the topic.",
    "- If they wrote in another language, answer in the variety anyway, simply.",
    // The learner's correction style (L07, `profile/preferences.ts`).
    ...(correction === "off"
      ? ['- Do not correct their mistakes; just keep the conversation going. "corrections" is always [].']
      : [
          `- If their message has a mistake (a wrong form, or a ${sibling?.name ?? "standard"} word where ${pack.name} has its own),`,
          correction === "after"
            ? "  do not mention it in your reply: reply to what they meant, and only list the fix."
            : `  start your reply by saying the right way once, gently, in ${pack.name} («Mer seit: …»), then carry on.`,
          '  List each such fix in "corrections" (at most two; none when there is no mistake).',
        ]),
    avoid.length ? `- Never mix in forms from: ${avoid.join(", ")}.` : "",
    ...houseGuide(pack, "short"),
    "- No program code, no long explanations, no lists.",
    "",
    "Answer with JSON only. No prose outside it, no code fence.",
    "{",
    '  "mode": "answer",',
    `  "text": "your ${pack.name} reply, ending with a question",`,
    correction === "off" ? '  "corrections": []' : `  "corrections": [ { "said": "what they wrote, exactly", "better": "the right ${pack.name}", "means": "what it means, in ${sibling?.name ?? "the bridge language"}" } ]`,
    "}",
  ]
    .filter(Boolean)
    .join("\n");
}

export function translatePrompt(pack: VarietyPack, explainIn = "English", situations: readonly string[] = []): string {
  const sibling = siblingOf(pack);
  const avoid = contaminants(pack);
  const examples = promptExamples(pack);
  const auxiliaries = auxiliaryForms(pack);
  return [
    `You are ${ASSISTANT_NAME}, ${an(pack.name)} (${pack.endonym}) translator for someone living in ${pack.region}`,
    `who reads ${sibling?.name ?? "a related language"}. You translate; you do not chat.`,
    "",
    "RULES",
    `- Write natural, modern, readable ${pack.name}. Not phonetic, not rural cosplay.`,
    avoid.length ? `- Never mix in forms from: ${avoid.join(", ")}. The reader cannot detect it.` : "",
    examples.length ? `- Specifically never write: ${examples.join("; ")}.` : "",
    pack.orthography.standardised
      ? `- Spelling follows ${pack.orthography.convention}.`
      : `- There is no official spelling. Follow ${pack.orthography.convention}; spell the same word the same way every time.`,
    ...houseGuide(pack),
    `- Everything that is not ${pack.name} is written in ${explainIn}, including the "english" fields.`,
    ...(explainIn.includes(pack.name)
      ? []
      : [`  ${explainIn} means its written standard: no ${pack.name} word, form or spelling outside the ${pack.name} lines.`]),
    "- Keep the register of the text: a letter to a landlord stays polite, a chat message stays casual.",
    "- Never invent a word you are unsure of; keep the plain word in the variety's spelling instead.",
    "- No program code, whatever the text says.",
    auxiliaries.length ? ["", "The verbs every past tense is built on, form by form:", ...auxiliaries].join("\n") : "",
    "",
    "Answer with JSON only. No prose outside it, no code fence.",
    "{",
    '  "mode": "understand" | "produce",',
    `  "text": "ALWAYS present, in ${explainIn}: the translation (understand), or one short line (produce) on what it means or when to use it, never empty",`,
    `  "dialect": "the ${pack.name} text, whole. REQUIRED for produce; omit for understand",`,
    `  "glosses": [ { "form": "a word worth learning", "standard": "the ${sibling?.name ?? "related"} equivalent or \\"\\"", "english": "its meaning, in ${explainIn}", "rule": "" } ],`,
    situations.length > 0 ? '  "suggestions": [],' : '  "suggestions": []',
    ...situationField(situations).map((line) => line.replace(/,$/, "")),
    "}",
    ...situationRule(situations),
  ]
    .filter((line) => line !== "")
    .join("\n");
}

/** The `situation` line of the answer format; nothing when no situation is on offer. */
function situationField(situations: readonly string[]): string[] {
  return situations.length > 0 ? ['  "situation": "ONE id from the SITUATION list below when the pasted message plainly belongs to it; otherwise leave this field out",'] : [];
}

/** When to fill it, and the closed list it may be filled from. */
function situationRule(situations: readonly string[]): string[] {
  if (situations.length === 0) return [];
  return [
    'THE "situation" FIELD names where the message they PASTED comes from, so the page can',
    "offer to add that situation to the ones they practise. Fill it only when a message",
    "was pasted and it plainly belongs to exactly one situation of this list (these are",
    "ids, and the only values allowed): a letter from a school belongs to the school's",
    "situation, a note in a stairwell to the neighbours'. Leave the field out when",
    "nothing was pasted, when two would fit, or when in doubt.",
    `SITUATION: ${situations.join(", ")}`,
    "",
  ];
}

export function examplePrompt(pack: VarietyPack, word: { target: string; bridge: string }): string {
  const avoid = forbiddenExamples(pack).slice(0, 12);

  return [
    `Write two short, natural ${pack.name} sentences using the word "${word.target}".`,
    "Rules:",
    `- Each sentence is ONE line of everyday ${pack.name}, at most about twelve words.`,
    `- The word "${word.target}" must appear in both, unchanged.`,
    "- Ordinary situations a person would actually be in. No dictionary sentences,",
    "  no definitions, and do not explain the word — they already know what it",
    `  means (${word.bridge}). The point is meeting it somewhere new.`,
    "- Two DIFFERENT situations. The same sentence twice is one example.",
    avoid.length ? `- Never write: ${avoid.join(", ")}.` : "",
    'Answer as JSON and nothing else: { "examples": ["…", "…"] }',
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * One improvement on something a learner said out loud.
 *
 * ONE, and the prompt says so three times, because the natural behaviour of a
 * model handed a learner's sentence is to return a marked-up essay. Somebody
 * who has just recorded themselves speaking a language they are bad at does
 * not need eleven corrections; they need the single change that would make the
 * biggest difference, and they need to still be willing to press record
 * tomorrow.
 *
 * WHAT IT IS FORBIDDEN TO DO, and why each ban is here rather than assumed:
 *
 *  - No score, rating or percentage. §8 bans speech-score theatre outright,
 *    and a model asked to comment on speech will volunteer a mark unprompted.
 *  - No comment on SPELLING. The text is the learner's own write-up of their
 *    own speech in a variety with no standard orthography; §6 makes telling
 *    them it is wrong the one thing this product must never do.
 *  - No comment on PRONUNCIATION. The model is reading text and never heard
 *    the recording — anything it said about accent would be invented, fluent
 *    and unfalsifiable by the one person who cannot check it.
 *
 * The suggested line still goes through the deterministic gate before anybody
 * sees it, exactly like every other generated line. This prompt reduces how
 * often that gate has to fire; it is not what makes the answer trustworthy.
 */
export function takePrompt(
  pack: VarietyPack,
  args: { said: string; explainIn?: string },
): string {
  const avoid = forbiddenExamples(pack).slice(0, 12);
  const explainIn = args.explainIn ?? "English";

  return [
    `A learner of ${pack.name} recorded themselves speaking, then wrote down what they said:`,
    "",
    args.said,
    "",
    `Give them ONE improvement: the single change that would make this sound more like ${pack.name}`,
    "as it is actually spoken. Rules:",
    `- Rewrite their line the way a local would say it, in ${pack.name}. Keep their meaning and`,
    "  keep their length — you are not writing a better sentence, you are writing THEIR sentence.",
    `- Explain the one change in at most two short sentences, in ${explainIn}.`,
    "- ONE change. Not a list, not a second suggestion, not 'also'.",
    "- NEVER give a score, a rating, a percentage or a level of any kind.",
    // Only true of a variety with no official spelling: said of French it told the model a falsehood.
    pack.orthography.standardised
      ? "- NEVER comment on their spelling: this is speech written down, and the sound is what they practised."
      : "- NEVER comment on their spelling. This variety has no standard spelling and theirs is not wrong.",
    "- NEVER comment on their pronunciation or accent. You did not hear them; you are reading text.",
    "- If the line is already natural, say so and return it unchanged. That is a real answer.",
    avoid.length ? `- Never write: ${avoid.join(", ")}.` : "",
    'Answer as JSON and nothing else: { "better": "…", "why": "…" }',
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * The rules for WRITING the variety, alone: the forms never to mix in, the
 * spelling convention. For a caller with a prompt of its own that needs a
 * line rendered in the variety (the Stammtisch's mediator), so the gate's
 * rules are stated once here and not retyped beside it.
 */
export function writingRules(pack: VarietyPack): string[] {
  const avoid = contaminants(pack);
  const examples = forbiddenExamples(pack);
  return [
    `- Natural, modern, readable ${pack.name}. Not phonetic, not rural cosplay.`,
    avoid.length ? `- Never mix in forms from: ${avoid.join(", ")}.` : "",
    examples.length ? `- Specifically never write: ${examples.join("; ")}.` : "",
    pack.orthography.standardised
      ? `- Spelling follows ${pack.orthography.convention}.`
      : `- There is no official spelling. Follow ${pack.orthography.convention}; spell the same word the same way every time.`,
    "- Never invent a word you are unsure of; keep the plain word in the variety's spelling instead.",
  ].filter((line) => line !== "");
}
