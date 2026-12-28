import { problemsOf, type DraftProblem, type MailDraft } from "./compose.ts";

/**
 * THE WRITER: a first mail and a phone script for ONE organisation, written
 * by a model from what is known about it, and checked before anyone sees it.
 *
 * What the model is given is all it may use: the facts about the
 * organisation (each with its source), the person, and the product's agreed
 * words for this kind of customer (`Profile`: pain, promise, offer, what to
 * avoid). What keeps it honest is mechanical:
 *
 *   - the greeting, the link and the sign-off are not the model's: it writes
 *     the middle, and `{link}` where the one link goes;
 *   - every number it writes must stand in the facts or the agreed words
 *     (a model that "rounds" 312 beds to "über 300" is caught here too);
 *   - no claim the rules forbid: customers, references, prices, guarantees;
 *   - the mail passes the same checks as every template (`problemsOf`):
 *     short subject, plain text, one link, short enough for a phone;
 *   - the house spelling is applied to what the model wrote.
 *
 * A draft that fails after its attempts is not shown as the model's: the
 * caller falls back to its template and says so. Knows no product, no model
 * and no language: the deployment passes its `Voice` (Heidi's:
 * `lib/config/sales-voice.ts`).
 */

export type Message = { role: "system" | "user"; content: string };
export type Ask = (messages: Message[], attempt: number) => Promise<{ text: string; model: string }>;

export type CallScript = {
  /** The first fifteen seconds: who calls, why them, why now. */
  opening: string;
  /** Whom to ask for at the switchboard. */
  askFor: string;
  /** Questions that learn their situation before anything is offered. */
  questions: string[];
  /** What they may say, and a short, honest answer. */
  objections: { they: string; you: string }[];
  /** The one next step to ask for. */
  close: string;
  /** If nobody answers: twenty seconds. */
  voicemail: string;
};

/** The language the writer writes in, and the house rules that go with it. */
export type Voice = {
  /** The house spelling, applied to everything the model wrote. */
  spell: (text: string) => string;
  /** What may never be claimed, as this language says it: customers, references, prices, guarantees. */
  claims: readonly RegExp[];
  /** A duration ("20 minutes") asks for time and states nothing about anyone: not checked as a number. Global. */
  durations?: RegExp;
  /** Ours, never the model's. */
  greeting: (name?: string) => string;
  signoff: string;
  /** The labels of the brief the model reads. */
  labels: { organisation: string; person: string; unknownPerson: string; facts: string; noFacts: string; source: string; audience: string; pain: string; promise: string; offer: string; avoid: string; caller: string };
  /** What the model is told: the first mail, the call script, a new customer type. */
  prompts: { mail: string; call: string; profile: (product: string) => string; profileUser: (name: string, about: string) => string };
  /** The call script without a model, from the agreed words alone. */
  plainScript: (p: { sender: string; organisation: string; name?: string; role?: string; pain?: string; offer?: string }) => CallScript;
};

export type Brief = {
  organisation: string;
  person?: { name?: string; role?: string };
  /** What is known about them, each with where it was read. */
  facts: readonly { text: string; source?: string }[];
  /** The product's agreed words for this kind of customer. */
  profile: { audience?: string; pain?: string; promise?: string; offer?: string; avoid?: readonly string[]; roles?: readonly string[] };
  /** What a mail is signed with, when it is more than the caller's name and firm. May have line breaks. */
  signature?: string;
  /** Who writes or calls ("Anna Muster, Heidi"). */
  sender: string;
  /** The one link a mail carries (tracked). */
  link: string;
  voice: Voice;
};

export type WriterProblem = DraftProblem | "number-not-in-facts" | "claim" | "no-link-slot" | "one-block" | "shape";

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** Each number written in a text, without the link and the durations. "2'500" and "2500" are the same number. */
export function numbersIn(text: string, durations?: RegExp): string[] {
  const plain = text.replace(/https?:\/\/\S+/g, " ");
  return [...(durations ? plain.replace(durations, " ") : plain).matchAll(/\d+(?:['’.,]\d{3})*(?:[.,]\d+)?/g)].map((m) => m[0].replace(/['’]/g, "").replace(/(\d)[.,](\d{3})(?!\d)/g, "$1$2"));
}

function knownText(brief: Brief): string {
  const p = brief.profile;
  return [brief.organisation, brief.person?.name, brief.person?.role, ...brief.facts.map((f) => f.text), p.audience, p.pain, p.promise, p.offer].filter(Boolean).join("\n");
}

/** Numbers in `text` that stand nowhere in what the writer was given. */
export function unknownNumbers(text: string, brief: Brief): string[] {
  const known = new Set(numbersIn(knownText(brief), brief.voice.durations));
  return numbersIn(text, brief.voice.durations).filter((n) => !known.has(n));
}

const claimsIn = (text: string, voice: Voice) => voice.claims.some((re) => re.test(text));

function firstJson(text: string): Record<string, unknown> | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const v = JSON.parse(text.slice(start, end + 1));
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function briefText(brief: Brief, withPerson = true): string {
  const p = brief.profile;
  const l = brief.voice.labels;
  const facts = brief.facts.length ? brief.facts.map((f) => `- ${f.text}${f.source ? ` (${l.source}: ${f.source})` : ""}`).join("\n") : `- ${l.noFacts}`;
  const person = [brief.person?.name, brief.person?.role].filter(Boolean).join(", ");
  return [
    `${l.organisation}: ${brief.organisation}`,
    withPerson ? `${l.person}: ${person || l.unknownPerson}` : "",
    `${l.facts}:\n${facts}`,
    p.audience ? `${l.audience}: ${p.audience}` : "",
    p.pain ? `${l.pain}: ${p.pain}` : "",
    p.promise ? `${l.promise}: ${p.promise}` : "",
    p.offer ? `${l.offer}: ${p.offer}` : "",
    p.avoid?.length ? `${l.avoid}: ${p.avoid.join("; ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export type Written<T> = { ok: true; value: T; model: string } | { ok: false; problems: WriterProblem[]; model: string | null };

type Checked<T> = { ok: true; value: T } | { ok: false; problems: WriterProblem[] };

/** Asks up to `attempts` times, each answer checked; the first that passes is the draft. */
async function attempt<T>(messages: Message[], ask: Ask, attempts: number, check: (text: string) => Checked<T>): Promise<Written<T>> {
  let last: WriterProblem[] = ["shape"];
  let model: string | null = null;
  for (let n = 0; n < attempts; n++) {
    let reply: { text: string; model: string };
    try {
      reply = await ask(messages, n);
    } catch {
      continue;
    }
    model = reply.model;
    const checked = check(reply.text);
    if (checked.ok) return { ok: true, value: checked.value, model };
    last = checked.problems;
  }
  return { ok: false, problems: last, model };
}

// ---------------------------------------------------------------- the mail

/**
 * The first mail is about them and invites to one thing, trying it; the offer comes in a later touch
 * (the sequence's rule), so the model is not even given it here.
 */
export function mailMessages(brief: Brief): Message[] {
  const profile = { ...brief.profile };
  delete profile.offer;
  // Nor who reads it: the greeting is ours, and a model that knew the name told people their own job.
  return [
    { role: "system", content: brief.voice.prompts.mail },
    { role: "user", content: briefText({ ...brief, profile }, false) },
  ];
}

/** The mail as sent: our greeting, the model's middle with the link filled in, our sign-off. */
export function assembleMail(brief: Brief, subject: string, middle: string): MailDraft {
  const { voice } = brief;
  const body = [voice.greeting(brief.person?.name), "", voice.spell(middle.trim()).replace("{link}", brief.link), "", voice.signoff, brief.signature ?? brief.sender].join("\n");
  return { subject: voice.spell(squash(subject)).replace(/[.!]+$/, ""), body };
}

export function mailProblems(brief: Brief, subject: string, middle: string): WriterProblem[] {
  const problems: WriterProblem[] = [];
  if ((middle.match(/\{link\}/g) ?? []).length !== 1) problems.push("no-link-slot");
  if (/\{(greeting|from|name)\}/.test(middle)) problems.push("shape");
  // One block of text is not read on a phone.
  if (!/\S\s*\n\s*\n\s*\S/.test(middle.trim())) problems.push("one-block");
  if (unknownNumbers(`${subject}\n${middle}`, brief).length) problems.push("number-not-in-facts");
  if (claimsIn(`${subject}\n${middle}`, brief.voice)) problems.push("claim");
  problems.push(...problemsOf(assembleMail(brief, subject, middle)));
  return [...new Set(problems)];
}

export function writeMail(brief: Brief, ask: Ask, attempts = 3): Promise<Written<MailDraft>> {
  return attempt(mailMessages(brief), ask, attempts, (text) => {
    const json = firstJson(text);
    const subject = typeof json?.subject === "string" ? json.subject : "";
    const middle = typeof json?.body === "string" ? json.body : "";
    if (!subject || !middle) return { ok: false, problems: ["shape"] };
    const problems = mailProblems(brief, subject, middle);
    return problems.length ? { ok: false, problems } : { ok: true, value: assembleMail(brief, subject, middle) };
  });
}

// ---------------------------------------------------------------- the call

export function callMessages(brief: Brief): Message[] {
  return [
    { role: "system", content: brief.voice.prompts.call },
    { role: "user", content: `${briefText(brief)}\n${brief.voice.labels.caller}: ${brief.sender}` },
  ];
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** A script from the model's answer, or why it is not one. */
export function checkScript(json: Record<string, unknown> | null, brief: Brief): Checked<CallScript> {
  const str = (v: unknown) => (typeof v === "string" ? brief.voice.spell(squash(v)) : "");
  if (!json) return { ok: false, problems: ["shape"] };
  const questions = Array.isArray(json.questions) ? json.questions.map(str).filter(Boolean) : [];
  const objections = Array.isArray(json.objections)
    ? json.objections.flatMap((o) => (o && typeof o === "object" ? [{ they: str((o as Record<string, unknown>).they), you: str((o as Record<string, unknown>).you) }] : [])).filter((o) => o.they && o.you)
    : [];
  const script: CallScript = { opening: str(json.opening), askFor: str(json.askFor), questions: questions.slice(0, 4), objections: objections.slice(0, 4), close: str(json.close), voicemail: str(json.voicemail) };
  if (!script.opening || !script.close || !script.voicemail || script.questions.length < 2 || script.objections.length < 2) return { ok: false, problems: ["shape"] };
  const all = [script.opening, script.askFor, ...script.questions, ...script.objections.flatMap((o) => [o.they, o.you]), script.close, script.voicemail].join("\n");
  const problems: WriterProblem[] = [];
  if (unknownNumbers(all, brief).length) problems.push("number-not-in-facts");
  if (claimsIn(all, brief.voice)) problems.push("claim");
  if (words(script.opening) > 70 || words(script.voicemail) > 60 || words(all) > 450) problems.push("too-long");
  return problems.length ? { ok: false, problems } : { ok: true, value: script };
}

export function writeCallScript(brief: Brief, ask: Ask, attempts = 3): Promise<Written<CallScript>> {
  return attempt(callMessages(brief), ask, attempts, (text) => checkScript(firstJson(text), brief));
}

/**
 * The script without a model, from the agreed words alone: shorter and
 * plainer, but always there. Shown when the model's attempts fail.
 */
export function plainScript(brief: Brief): CallScript {
  const p = brief.profile;
  const role = brief.person?.role || p.roles?.[0];
  return brief.voice.plainScript({
    sender: brief.sender,
    organisation: brief.organisation,
    ...(brief.person?.name ? { name: brief.person.name } : {}),
    ...(role ? { role } : {}),
    ...(p.pain ? { pain: p.pain } : {}),
    ...(p.offer ? { offer: p.offer } : {}),
  });
}

// ---------------------------------------------------------------- a new customer type

/** What the model proposes for a new customer type: the words a draft is written from, never figures. */
export type ProfileDraft = { audience: string; roles: string[]; pain: string; promise: string; offer: string; avoid: string[] };

export function profileMessages(name: string, about: string, product: string, voice: Voice): Message[] {
  return [
    { role: "system", content: voice.prompts.profile(product) },
    { role: "user", content: voice.prompts.profileUser(name, about) },
  ];
}

/** A draft from the model's answer: every field present, short, free of numbers and of forbidden claims. */
export function checkProfile(json: Record<string, unknown> | null, voice: Voice): Checked<ProfileDraft> {
  if (!json) return { ok: false, problems: ["shape"] };
  const str = (v: unknown, max: number) => (typeof v === "string" ? voice.spell(squash(v)).slice(0, max) : "");
  const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => str(x, 160)).filter(Boolean).slice(0, 6) : []);
  const value: ProfileDraft = { audience: str(json.audience, 300), roles: list(json.roles), pain: str(json.pain, 500), promise: str(json.promise, 500), offer: str(json.offer, 300), avoid: list(json.avoid) };
  if (!value.audience || !value.pain || !value.promise || value.roles.length === 0) return { ok: false, problems: ["shape"] };
  const prose = [value.audience, value.pain, value.promise, value.offer, ...value.roles].join("\n");
  const problems: WriterProblem[] = [];
  if (numbersIn(prose).length) problems.push("number-not-in-facts");
  if (claimsIn(prose, voice)) problems.push("claim");
  return problems.length ? { ok: false, problems } : { ok: true, value };
}

export function draftProfile(name: string, about: string, product: string, voice: Voice, ask: Ask, attempts = 3): Promise<Written<ProfileDraft>> {
  return attempt(profileMessages(name, about, product, voice), ask, attempts, (text) => checkProfile(firstJson(text), voice));
}
