/**
 * Turn whatever the model said into an Answer, or fail honestly.
 *
 * Three jobs, and only the first is parsing:
 *
 *  1. Read defensively. Models fence their JSON, prepend "Here you go:", and
 *     hit the token ceiling mid-array. None of that should reach a component,
 *     and none of it should throw.
 *  2. Run every generated form through the deterministic gate. The model is
 *     never asked whether its own output is in the right variety — it is the
 *     one party that cannot be trusted to answer, because it produced it and
 *     the learner cannot check it.
 *  3. Strip invented linguistics. A correspondence the pack does not vouch for
 *     is a confident, plausible, fabricated sound law aimed at exactly the
 *     person least able to spot it.
 */

import { withoutMeta } from "./meta.ts";
import { polishProse } from "../../variety/repair.ts";
import { check, checkAgainst } from "../../variety/check.ts";
import { bridgeRules, canWriteBridge } from "../../variety/bridge.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { personsDisagree } from "../../variety/person.ts";
import { keepRightWords } from "../../variety/purity.ts";
import { type Answer, type Correction, type Gloss, type Mode, MODES, type Suggestion, TONES, type Tone } from "./types.ts";
import { decodeMoves } from "./moves.ts";
import { storedSituation } from "./learner.ts";
import { extractReplies } from "@bitbaum/chatkit";
import { readLocal } from "./local-line.ts";

/** `k → ch`, `k -> ch` and `K  →  CH` are the same claim. */
function normaliseRule(rule: string): string {
  return rule.toLowerCase().replace(/[→>]+|->/g, "→").replace(/\s+/g, "").trim();
}

function knownRules(pack: VarietyPack): Set<string> {
  return new Set(pack.correspondences.map((c) => normaliseRule(c.rule)));
}

/**
 * Close whatever the model left open.
 *
 * Seen in production on the first live request: the answer hit the token
 * ceiling mid-array and `JSON.parse` threw, so a reply that was 90% written
 * became "Heidi could not answer that just now". Raising the budget makes it
 * rarer; it cannot make it impossible, because the ceiling always exists.
 */
function repairTruncated(text: string): string {
  let inString = false;
  let escaped = false;
  let lastSafe = -1;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "," || ch === "}" || ch === "]") lastSafe = i;
  }
  if (lastSafe === -1) return text;

  let cut = text.slice(0, lastSafe + 1).replace(/,\s*$/, "");

  const open: string[] = [];
  let s = false;
  let e = false;
  for (const ch of cut) {
    if (e) {
      e = false;
      continue;
    }
    if (ch === "\\" && s) {
      e = true;
      continue;
    }
    if (ch === '"') s = !s;
    else if (!s && (ch === "{" || ch === "[")) open.push(ch);
    else if (!s && (ch === "}" || ch === "]")) open.pop();
  }
  for (let i = open.length - 1; i >= 0; i--) cut += open[i] === "{" ? "}" : "]";
  return cut;
}

/**
 * Where the object opened at `start` closes, or -1 if it never does.
 *
 * Observed live (2026-12-31): a complete answer followed by more text holding
 * a brace — a second object, a stray `}` — made "first `{` to last `}`" span
 * both, `JSON.parse` threw "non-whitespace character after JSON", the repair
 * path kept the tail too, and a finished answer became "Heidi could not
 * answer that just now".
 */
function objectEnd(text: string, start: number): number {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function extractJson(raw: string): unknown {
  const text = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = text.indexOf("{");
  if (start === -1) throw new Error("no JSON object in the model's answer");

  const closed = objectEnd(text, start);
  if (closed !== -1) {
    try {
      return JSON.parse(text.slice(start, closed + 1));
    } catch {
      // fall through
    }
  }

  const end = text.lastIndexOf("}");
  if (end > start) {
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      // fall through to repair
    }
  }
  return JSON.parse(repairTruncated(text.slice(start)));
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}
function arr(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
function toMode(value: unknown): Mode {
  const m = str(value).toLowerCase();
  return (MODES as readonly string[]).includes(m) ? (m as Mode) : "answer";
}
function toTone(value: unknown): Tone | undefined {
  const t = str(value).toLowerCase();
  return (TONES as readonly string[]).includes(t) ? (t as Tone) : undefined;
}

function toGloss(value: unknown, known: Set<string>, pack: VarietyPack): Gloss | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const form = str(v.form);
  if (!form) return null;

  const standard = str(v.standard);
  // Glossing a word against itself teaches nothing and costs a row.
  if (standard.toLowerCase() === form.toLowerCase()) return null;

  // Observed: a card reading «isch gsi = ich bin gewesen» — third person
  // glossed as first. The pack's paradigms know better; a pair they refuse is
  // dropped rather than shown, like an invented rule below.
  if (personsDisagree(form, standard, pack)) return null;

  const rule = str(v.rule);
  return {
    form,
    standard,
    english: str(v.english),
    // Observed: asked about "Im Kauz" — a Zurich bar — the model decided Kauz
    // was a typo for Huus and supplied the sound law "k → h". The pack is the
    // authority; a rule it does not list is dropped rather than shown.
    rule: known.has(normaliseRule(rule)) ? rule : "",
  };
}

function toSuggestion(value: unknown, pack: VarietyPack): Suggestion | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const text = str(v.text);
  if (!text) return null;

  /**
   * Judged against the standard it CLAIMS to be.
   *
   * A Swiss Standard German line sent through the dialect gate is flagged as
   * not-Zurich-German — correctly, and uselessly, because it was never meant
   * to be. The learner would see a warning on the one line that fits their
   * situation, and learn to ignore warnings.
   *
   * A bridge claim is only honoured when the pack actually carries rules for
   * its sibling. Otherwise the label would promise a check that does not
   * exist, which is worse than not offering the variety at all — so it falls
   * back to being judged as the target, where it will be flagged loudly.
   */
  const asBridge = v.variety === "bridge" && canWriteBridge(pack);
  const verdict = asBridge ? checkAgainst(text, bridgeRules(pack)) : check(text, pack);

  return {
    label: str(v.label, "—"),
    text,
    english: str(v.english),
    ...(asBridge ? { variety: "bridge" as const } : {}),
    clean: verdict.ok,
    // Kept and marked rather than dropped: silently discarding a flagged line
    // would hide the fact that the model is drifting, and that drift is the
    // thing we most need to see.
    flags: verdict.findings.map((f) => (f.suggest ? `${f.form} → ${f.suggest}` : f.form)),
  };
}

/**
 * Catch a model that has fallen into a loop.
 *
 * Observed live, from a free model asked what a word meant:
 *
 *   „verbi" ist ein Kurzwort für „verbi" = „verbi" (Kurzform von „verbi")
 *
 * It is fluent, well-punctuated, confidently wrong, and says nothing. Sending
 * that to someone learning the language is worse than sending nothing: they
 * cannot tell it is broken, because not understanding is the state they are
 * already in. Treating it as a failed turn gives them a retry instead.
 *
 * Tuned to be quiet. Two signals, both relative to the length of the text:
 *
 *  - one word of four or more letters, five times or more, making up a
 *    quarter of all such words (the observed loop above: 5 of 8);
 *  - the same run of six words three times or more (a sentence on repeat).
 *
 * It was an absolute count — any word five times — until 2026-12-31, when a
 * learner asked for a longer, more personal New Year's reply and got "could
 * not answer": a real Zurich German letter says «isch», «dass» or the
 * friend's name five times without looping. The longer the answer someone
 * asked for, the surer the false alarm.
 */
export function looksDegenerate(text: string): boolean {
  const words = text.toLowerCase().match(/\p{L}{4,}/gu);
  if (!words || words.length < 8) return false;
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  const top = Math.max(...counts.values());
  if (top >= 5 && top / words.length >= 0.25) return true;

  const all = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const runs = new Map<string, number>();
  for (let i = 0; i + 6 <= all.length; i++) {
    const run = all.slice(i, i + 6).join(" ");
    const n = (runs.get(run) ?? 0) + 1;
    if (n >= 3) return true;
    runs.set(run, n);
  }
  return false;
}

/**
 * The explanation, judged — for a reader whose site language IS the variety.
 *
 * There the explanation is Heidi speaking Zurich German, so it is held to the
 * HOUSE standard ("dispreferred"), not just the generation gate: it is our own
 * copy, and «Züritüütsch» in it was found live (2026-10-02) because nothing
 * checked it. Quoted material is lifted out first — an explanation quotes the
 * word it explains («Pire», «die Bilanz») and that word is supposed to be
 * foreign. Exported for the tests.
 */
export function checkExplanation(text: string, pack: VarietyPack): { ok: boolean; flags: string[] } {
  const unquoted = text.replace(/«[^»]*»|„[^“”]*[“”]|“[^”]*”|"[^"]*"|‹[^›]*›/g, " ");
  const verdict = check(unquoted, pack, "dispreferred");
  return {
    ok: verdict.ok,
    flags: verdict.findings.map((f) => (f.suggest ? `${f.form} → ${f.suggest}` : f.form)),
  };
}

export function parseAnswer(
  raw: string,
  pack: VarietyPack,
  model: string,
  opts: { /** The task this answers, where the harness knows it: a draft keeps its `note` (`meta.ts`). */ task?: Answer["task"]; explainInVariety?: boolean; /** How many fixes may be kept: the feedback of a role play goes through every line. */ fixes?: number } = {},
): Answer {
  // The suggested replies ride AFTER the JSON, in chatkit's `quick_replies`
  // block (see `REPLIES_INSTRUCTION` in respond.ts). Taken out here, before
  // the JSON is read, so the block can never reach `text`, storage, history,
  // a copy button or the speaker — the answer object is the only thing that
  // leaves this function, and the replies travel in it as data.
  const split = extractReplies(raw);
  const data = extractJson(split.text) as Record<string, unknown>;

  const text = str(data.text);
  if (looksDegenerate(text)) throw new Error("the model looped instead of answering");

  const known = knownRules(pack);
  const mode = toMode(data.mode);

  const suggestions = arr(data.suggestions)
    .map((s) => toSuggestion(s, pack))
    .filter((s): s is Suggestion => s !== null)
    .slice(0, 3);

  /**
   * In produce mode the target-variety sentence IS the answer, and the model
   * intermittently omits it — putting the restatement in `text` and leaving
   * the person with nothing to send. Seen live.
   *
   * The first suggestion is target-variety text by contract and has already
   * been through the gate, so promoting it recovers a usable answer instead of
   * failing the turn. `text` is NOT promoted: in the observed case it was the
   * reader-language restatement, which would be worse than nothing — it looks
   * like something to send and is not.
   */
  const promoted = mode === "produce" && !str(data.dialect) ? suggestions.shift() : undefined;
  const dialect = str(data.dialect) || promoted?.text || "";

  if (!text && !dialect) throw new Error("the model returned nothing to show");

  // Produce mode always carries a short explanation in the reader's language.
  // A model that gives only the variety line (live: «Merci!» for "How do I say
  // thank you?") leaves `text` empty or equal to it; the suggestion's own
  // "english" line, or the first gloss's meaning, is written in the reader's
  // language by contract and says what the line means.
  const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\s+/g, " ") === b.trim().toLowerCase().replace(/\s+/g, " ");
  const explanation =
    mode === "produce" && (!text || same(text, dialect))
      ? ([promoted, ...suggestions].map((s) => s?.english).find((e) => e && !same(e, dialect)) ??
        arr(data.glosses)
          .map((g) => (g && typeof g === "object" ? str((g as Record<string, unknown>).english) : undefined))
          .find((e) => e && !same(e, dialect)))
      : undefined;

  // `text` is in the reader's language and must NOT face the dialect gate —
  // it would flag ordinary words and refuse a correct answer. Only `dialect`
  // claims to be the target variety, so only `dialect` is checked.
  const verdict = dialect ? check(dialect, pack) : null;
  // …except on the variety's own site, where `text` IS the variety. See
  // `checkExplanation`.
  const proseText = opts.explainInVariety && text ? polishProse(text, pack) : text;
  const explained = opts.explainInVariety && text ? checkExplanation(proseText, pack) : null;

  // On the variety's own site the reader's voice IS the variety, so a reply
  // the model wrote for them faces the same gate as the explanation. One that
  // fails is dropped, not marked: a button is something they would send, and
  // a learner cannot tell a flagged button from a good one.
  const replies = opts.explainInVariety
    ? [...new Set(split.replies.map((r) => polishProse(r, pack)))].filter((r) => checkExplanation(r, pack).ok)
    : split.replies;

  return withoutMeta({
    ...(opts.task ? { task: opts.task } : {}),
    mode,
    text: explanation ?? (proseText || dialect),
    ...(dialect ? { dialect } : {}),
    ...(verdict
      ? {
          dialectClean: verdict.ok,
          dialectFlags: verdict.findings.map((f) => (f.suggest ? `${f.form} → ${f.suggest}` : f.form)),
        }
      : {}),
    ...(explained ? { textClean: explained.ok, ...(explained.ok ? {} : { textFlags: explained.flags }) } : {}),
    ...(toTone(data.tone) ? { tone: toTone(data.tone) } : {}),
    ...(str(data.toneNote) ? { toneNote: str(data.toneNote) } : {}),
    glosses: arr(data.glosses)
      .map((g) => toGloss(g, known, pack))
      .filter((g): g is Gloss => g !== null)
      .slice(0, 4),
    suggestions,
    // Validated against the closed vocabulary here, at generation time, so a
    // move the model invented never reaches storage in the first place.
    ...(decodeMoves(data.next).length ? { next: decodeMoves(data.next) } : {}),
    // Shape only; `respond.ts` keeps it only where it was offered (`suggestedSituation`).
    ...(storedSituation(data.situation) ? { situation: storedSituation(data.situation) } : {}),
    ...(str(data.note) ? { note: str(data.note) } : {}),
    ...(replies.length ? { replies } : {}),
    ...(corrections(data.corrections, pack, opts.fixes).length ? { corrections: corrections(data.corrections, pack, opts.fixes) } : {}),
    // Bounded here; whether it was asked for and is worth showing is `withLocal`'s (`local-line.ts`).
    ...(readLocal(data.local) ? { local: readLocal(data.local) } : {}),
    model,
  });
}

const plain = (s: string) => s.toLowerCase().replace(/[\s.!?,'’]+/g, " ").trim();

/**
 * «Talk with Heidi»'s gentle fixes (`conversePrompt`), at most two; the
 * feedback of a role play, one per line that needs it (it said two and left
 * the third mistake unnamed, live 2026-12-24). Each
 * `better` faces the dialect gate like any line Heidi writes in the variety,
 * and one that fails is dropped: it is filed into the learner's review, and a
 * wrong form learned on purpose is the worst outcome there is. A fix that
 * changes nothing is not a fix.
 */
export function corrections(value: unknown, pack: VarietyPack, most = 2): Correction[] {
  const out: Correction[] = [];
  for (const raw of arr(value)) {
    if (!raw || typeof raw !== "object") continue;
    const c = raw as Record<string, unknown>;
    const said = str(c.said).slice(0, 200);
    const better = keepRightWords(said, str(c.better).slice(0, 200), pack);
    const means = str(c.means).slice(0, 200);
    if (!said || !better || !means) continue;
    if (plain(said) === plain(better)) continue;
    if (!check(better, pack).ok) continue;
    out.push({ said, better, means });
    if (out.length === most) break;
  }
  return out;
}
