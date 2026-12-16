/**
 * FILL A FORM FROM A DOCUMENT. The owner pastes text (a loan agreement, an
 * invoice, a lender's email) and a model proposes a value for each field of a
 * form. Nothing is saved: the values go into the form for the owner to read,
 * change and save.
 *
 * What keeps a made-up value out:
 * - The model must give, for every value, the exact words of the text it took
 *   it from. A quote that is not in the text drops the value.
 * - A money or number value must have its digits in that quote ("CHF
 *   250'000" for 250000). "1.5 million" for 1500000 drops it: the owner
 *   types that one, rather than trusting arithmetic nobody checked.
 * - A choice must be one of the form's own options.
 * - A date must be a real calendar day whose year is in the quote.
 * - "Not in the text" is an answer (null), never a guess.
 *
 * This file knows no app and no model: the caller passes `ask`, which sends
 * messages to whatever model it allows and returns the reply text.
 */

export type FieldKind = "text" | "money" | "number" | "date" | "choice";

export type Field = {
  name: string;
  kind: FieldKind;
  /** What the field means, in plain English, for the model. */
  about: string;
  /** For `choice`: the allowed values, each with what it means. */
  choices?: { value: string; means: string }[];
  /** For `text`: the value must stand in its quote word for word (a name, an address), not be a summary of it. */
  verbatim?: boolean;
};

export type Message = { role: "system" | "user"; content: string };
export type Ask = (messages: Message[], attempt: number) => Promise<{ text: string; model: string }>;

export type Filled = {
  /** The value to put in the form, as the form's input reads it. */
  values: Record<string, string>;
  /** The words of the text each value came from. */
  quotes: Record<string, string>;
  /** Fields the model answered but whose answer failed a check, with why. */
  dropped: { name: string; why: string }[];
  model: string | null;
};

export const MAX_TEXT = 12_000;

const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
const digits = (s: string) => s.replace(/\D/g, "");

export function fillMessages(fields: readonly Field[], text: string): Message[] {
  const spec = fields
    .map((f) => {
      const kind =
        f.kind === "money"
          ? "a plain number in the currency's main unit, no separators (\"250000.50\")"
          : f.kind === "number"
            ? "a plain number (\"4.5\")"
            : f.kind === "date"
              ? "a date as YYYY-MM-DD"
              : f.kind === "choice"
                ? `one of: ${f.choices!.map((c) => `"${c.value}" (${c.means})`).join(", ")}`
                : "short text";
      return `- ${f.name}: ${f.about}. Value: ${kind}.`;
    })
    .join("\n");
  return [
    {
      role: "system",
      content:
        "You fill in a form from a document. Use only what the document states. Do not compute, convert or guess. " +
        "For each field answer {\"value\": ..., \"quote\": ...} where quote is the exact words copied from the document that state the value, " +
        "or null when the document does not state it. Reply with one JSON object whose keys are the field names, and nothing else.",
    },
    { role: "user", content: `Fields:\n${spec}\n\nDocument:\n"""\n${text.slice(0, MAX_TEXT)}\n"""` },
  ];
}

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

/** Checks one answer against the document and the field. Returns the form value, or why it was dropped. */
export function check(field: Field, answer: unknown, text: string): { value: string; quote: string } | { why: string } | null {
  if (answer === null || answer === undefined) return null;
  if (typeof answer !== "object") return { why: "not in the expected shape" };
  const { value, quote } = answer as { value?: unknown; quote?: unknown };
  if (value === null || value === undefined || value === "") return null;
  if (typeof quote !== "string" || !quote.trim()) return { why: "no quote from the text" };
  if (!squash(text).includes(squash(quote))) return { why: "the quote is not in the text" };
  const v = String(value).trim();
  switch (field.kind) {
    case "money":
    case "number": {
      if (!/^\d+(\.\d+)?$/.test(v)) return { why: "not a plain number" };
      // The number's significant digits must stand in the quote: 250000 in "250'000", 4.5 in "4.5 %".
      const want = digits(v.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1"));
      if (!digits(quote).includes(want)) return { why: "the number is not written in the quote" };
      return { value: v, quote: quote.trim() };
    }
    case "date": {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      const d = m ? new Date(`${v}T00:00:00Z`) : null;
      if (!m || !d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return { why: "not a calendar day" };
      if (!quote.includes(m[1])) return { why: "the year is not in the quote" };
      return { value: v, quote: quote.trim() };
    }
    case "choice":
      return field.choices!.some((c) => c.value === v) ? { value: v, quote: quote.trim() } : { why: "not one of the form's options" };
    default:
      if (field.verbatim && !squash(quote).includes(squash(v))) return { why: "the value is not in its quote" };
      return { value: v.slice(0, 200), quote: quote.trim() };
  }
}

/** Asks up to `attempts` times (each attempt may go to another model) until a reply parses, then checks every field. */
export async function fill(fields: readonly Field[], text: string, ask: Ask, attempts = 3): Promise<Filled> {
  const messages = fillMessages(fields, text);
  for (let attempt = 0; attempt < attempts; attempt++) {
    let reply: { text: string; model: string };
    try {
      reply = await ask(messages, attempt);
    } catch {
      continue;
    }
    const json = firstJson(reply.text);
    if (!json) continue;
    const out: Filled = { values: {}, quotes: {}, dropped: [], model: reply.model };
    for (const f of fields) {
      const r = check(f, json[f.name], text);
      if (!r) continue;
      if ("why" in r) out.dropped.push({ name: f.name, why: r.why });
      else {
        out.values[f.name] = r.value;
        out.quotes[f.name] = r.quote;
      }
    }
    return out;
  }
  return { values: {}, quotes: {}, dropped: [], model: null };
}

/** A ceiling on the tokens one fill uses, for the line shown before the press (about four characters a token). */
export function tokenCeiling(fields: readonly Field[], text: string, maxReply = 800, attempts = 3): number {
  const prompt = fillMessages(fields, text).reduce((n, m) => n + m.content.length, 0);
  return Math.ceil((prompt / 4 + maxReply) * attempts);
}
