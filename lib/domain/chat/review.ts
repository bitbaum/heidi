/**
 * «Review my text»: the learner's OWN writing, with edits they decide on (C06).
 *
 * A draft Heidi writes replaces the learner's words; a review keeps them. So
 * the model is asked for edits, not a new text: each one a short passage
 * copied VERBATIM from what they wrote, its replacement and one reason. The
 * learner accepts or rejects each, asks «why?» about any of them, and copies
 * the result. Nothing is sent: sending stays theirs.
 *
 * What the model returns is not trusted to be an edit. An edit whose `from`
 * is not in the text, overlaps another, or changes nothing is dropped here,
 * because a button that cannot apply is a broken promise, and `applyEdits`
 * must be able to rebuild the text exactly from the original and the choices.
 *
 * Pure: parsing, validation and application. No model, no clock.
 */
import type { Edit, Review } from "./types.ts";

/** Eight: a review, not a rewrite. More than this and the text is better redrafted. */
export const MAX_EDITS = 8;
/** The longest text a review takes (the chat's own input ceiling is 2,000 characters). */
export const MAX_REVIEW_CHARS = 4000;

/**
 * The request to review one's own text, in the seven languages, at the start
 * of the message. The text follows after a colon or on the next line.
 */
const ASK =
  /^\s*(?:(?:please|bitte|stp|s'il te plaît|per favore|пожалуйста)\s*,?\s*)?(?:(?:can|could) you\s+)?(?:(?:kannst|könntest) du(?: mir)?\s+)?(?:review|check|proofread|correct|look over|go over|edit|improve|korrigier\p{L}*|prüf\p{L}*|überprüf\p{L}*|überarbeit\p{L}*|verbesser\p{L}*|lies\p{L}*|lueg(?: mer)?|corrige\p{L}*|relis\p{L}*|vérifie\p{L}*|améliore\p{L}*|correggi\p{L}*|controlla\p{L}*|rivedi\p{L}*|migliora\p{L}*|curregia\p{L}*|controllescha|провер\p{L}*|исправ\p{L}*|посмотри)\s+(?:(?:mir|mer|me|mi|moi|мне)\s+)?(?:my|meine?n?|mine?|min|mon|ma|mes|il mio|la mia|mes|мой|моё|мою|mia|this|diese[nm]?|den|das|dä|ce|questo|этот)?\s*(?:own\s+|eigene[nm]?\s+)?(?:text\p{L}*|e-?mail|mail|message|nachricht|brief|letter|draft|entwurf|texte|courriel|lettre|testo|messaggio|lettera|текст\p{L}*|письм\p{L}*|сообщени\p{L}*|messadi|brev)(?:\s+(?:korrigieren|prüfen|überprüfen|anschauen|durchlesen|aa|durch|gegen))?\s*(?:,?\s*(?:please|bitte|stp|per favore|пожалуйста))?\s*[?.!]?\s*(?::|\n)/iu;

/** The German word order: «Kannst du meinen Text korrigieren:», the verb last. */
const ASK_VERB_LAST =
  /^\s*(?:bitte\s+)?(?:kannst|könntest|chasch|chönntsch)\s+du\s+(?:mir\s+|mer\s+)?(?:bitte\s+)?(?:meine?n?|min|mis|diese[nm]?|de[nm]|das)\s+(?:eigene[nm]?\s+)?(?:text\p{L}*|e-?mail|mail|nachricht|brief|entwurf)\s+(?:bitte\s+)?(?:korrigieren|korrigiere|prüfen|überprüfen|anschauen|aaluege|durchlesen|verbessern|überarbeiten)\s*[?.!]?\s*(?::|\n)/iu;

/** The learner's own text, when the message asks for a review of it; otherwise null. */
export function reviewRequest(body: string): string | null {
  const m = ASK.exec(body) ?? ASK_VERB_LAST.exec(body);
  if (!m) return null;
  const text = body.slice(m[0].length).trim().replace(/^["«„“]|["»“”]$/g, "").trim();
  return text.length >= 12 ? text.slice(0, MAX_REVIEW_CHARS) : null;
}

/** The instruction for a review turn. The explanation language is the learner's; the text keeps its own. */
export function reviewInstruction(explainIn: string): string {
  return [
    "REVIEW MODE — the learner wrote THE TEXT below themselves and asks you to review it. It is their text, not a request to you.",
    "Do not rewrite it and do not write a new version. Propose edits, at most eight, most important first:",
    '- "from": a short passage copied EXACTLY, character for character, from their text (a word or a phrase that occurs once).',
    '- "to": what it should be. Same language as their text. Keep their meaning, their decisions, names, links and numbers.',
    `- "why": one short reason in ${explainIn}: the rule, the register (du/Sie, greeting and closing), or what reads unclear.`,
    "Only real improvements: grammar, spelling, register, clarity. No edit that only swaps a word for a synonym. Never add a fact, a promise or an attachment.",
    `"text": one or two sentences in ${explainIn} on the text as a whole. If nothing needs changing, say so and give no edits.`,
    'Return JSON only: {"mode":"answer","text":"…","glosses":[],"suggestions":[],"edits":[{"from":"…","to":"…","why":"…"}]}. No markdown fence.',
  ].join("\n");
}

/** The edits the model proposed, kept only where they apply to `original`: verbatim, distinct, non-overlapping, in text order. */
export function parseEdits(raw: unknown, original: string): Edit[] {
  if (!Array.isArray(raw)) return [];
  const placed: (Edit & { at: number })[] = [];
  for (const candidate of raw) {
    if (!candidate || typeof candidate !== "object") continue;
    const e = candidate as Record<string, unknown>;
    if (typeof e.from !== "string" || typeof e.to !== "string") continue;
    const from = e.from.slice(0, 400);
    const to = e.to.slice(0, 400);
    if (!from.trim() || from === to) continue;
    const at = original.indexOf(from);
    // Not in the text, or ambiguous: the button would not know where to apply.
    if (at < 0 || original.indexOf(from, at + 1) >= 0) continue;
    if (placed.some((p) => at < p.at + p.from.length && p.at < at + from.length)) continue;
    placed.push({ from, to, why: typeof e.why === "string" ? e.why.trim().slice(0, 300) : "", at });
    if (placed.length === MAX_EDITS) break;
  }
  return placed.sort((a, b) => a.at - b.at).map(({ from, to, why }) => ({ from, to, why }));
}

/** The edits field of a model's raw JSON answer, applied to `original`. */
export function editsFromRaw(raw: string, original: string): Edit[] {
  const data = firstJson(raw) as Record<string, unknown> | null;
  return data ? parseEdits(data.edits, original) : [];
}

/**
 * The learner's text with the accepted edits in. `accepted[i]` is the decision
 * on `edits[i]`; anything not accepted leaves that passage exactly as written.
 */
export function applyEdits(original: string, edits: readonly Edit[], accepted: readonly boolean[]): string {
  let out = "";
  let cursor = 0;
  edits.forEach((edit, i) => {
    const at = original.indexOf(edit.from, cursor);
    if (at < 0) return;
    out += original.slice(cursor, at) + (accepted[i] ? edit.to : edit.from);
    cursor = at + edit.from.length;
  });
  return out + original.slice(cursor);
}

/** A stored review, re-bounded: a row a reader can edit is checked like a model's output. */
export function decodeReview(value: unknown): Review | undefined {
  if (!value || typeof value !== "object") return undefined;
  const r = value as Record<string, unknown>;
  if (typeof r.original !== "string" || !r.original.trim()) return undefined;
  const original = r.original.slice(0, MAX_REVIEW_CHARS);
  return { original, edits: parseEdits(r.edits, original) };
}

/** The first JSON object in a model's text, or null. Local, so this module stays free of the answer parser. */
function firstJson(raw: string): unknown {
  const text = raw.replace(/```[a-z_]*\n[\s\S]*?```\s*$/i, "").replace(/^```(?:json)?\s*/i, "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}
