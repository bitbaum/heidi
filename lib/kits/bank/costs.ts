import type { CamtEntry } from "./camt.ts";

/**
 * PAYMENTS OUT AS COST SUGGESTIONS. A debit on the statement may be a cost;
 * it may also be VAT, a loan repayment or a transfer to another own account,
 * which are not costs. So nothing here adds anything: it suggests, and the
 * owner confirms each one. Two helps make confirming quick:
 *
 * - `remembered`: the category the owner already gave this payee, from the
 *   costs entered (the note names the payee). It beats any guess.
 * - `guessPreset`: a category from the payee's name, by a short list of
 *   well-known providers and words. A guess is shown preselected and can be
 *   changed; no match leaves the choice open ("other" is never assumed).
 * - `alreadyKnown`: a cost already entered that this payment probably is,
 *   so it is not counted twice: a recurring cost whose note names the payee,
 *   or a recurring cost of the same amount (within 1 %).
 *
 * Preset keys are the metrics kit's (`metrics/costs.ts` COST_PRESETS).
 */

/** A cost already entered; `preset` is its category key, so a payee seen before gets the owner's own category. */
export type KnownCost = { note: string; amount: number; recurring: boolean; preset?: string | null };

export type Suggestion = {
  index: number;
  party: string | null;
  text: string | null;
  /** Positive, minor units. */
  amount: number;
  day: string | null;
  guess: string | null;
  /** The note of the cost already entered that this payment probably is. */
  known: string | null;
};

// Lower case; a payee matches when its name contains the word.
const GUESSES: [string, string[]][] = [
  ["hosting", ["hetzner", "amazon web services", "aws", "google cloud", "digitalocean", "vercel", "netlify", "cloudflare", "render.com", "fly.io", "infomaniak", "ovh", "hosting", "server"]],
  ["ai-other", ["openai", "anthropic", "groq", "openrouter", "elevenlabs", "mistral", "deepgram", "replicate"]],
  ["payment-fees", ["stripe", "paypal", "sumup", "payrexx", "datatrans", "adyen"]],
  ["tools", ["github", "gitlab", "google workspace", "microsoft", "figma", "notion", "slack", "bexio", "adobe", "1password", "zoom", "atlassian", "domain", "hostpoint", "switch.ch"]],
  ["marketing", ["google ads", "meta platforms", "facebook", "linkedin", "instagram", "tiktok", "x corp"]],
  ["people", ["lohn", "löhne", "lohnzahlung", "salär", "salaire", "salario", "salary", "payroll", "ausgleichskasse", "ahv", "suva"]],
];

// Whole words only, so "ahv" does not match inside another name.
const MATCHERS = GUESSES.map(([key, words]) => [key, words.map((w) => new RegExp(`(^|[^\\p{L}\\p{N}])${w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\p{N}])`, "u"))] as const);

export function guessPreset(party: string | null, text: string | null): string | null {
  const hay = `${party ?? ""} ${text ?? ""}`.toLowerCase();
  for (const [key, res] of MATCHERS) if (res.some((re) => re.test(hay))) return key;
  return null;
}

// Words that say what kind of company it is, not which one.
const GENERIC = new Set(["gmbh", "sàrl", "sarl", "inc.", "corp", "limited", "ltd.", "company", "payments", "services", "service", "europe", "online", "international", "group", "holding"]);

/** The words of a name that tell one payee from another, four letters or more ("Hetzner Online GmbH" → ["hetzner"]). */
function keyWords(name: string): string[] {
  return name
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 4 && !GENERIC.has(w));
}

const names = (note: string, party: string | null) => {
  const words = party ? keyWords(party) : [];
  const n = note.toLowerCase();
  return words.length > 0 && words.some((w) => n.includes(w));
};

export function alreadyKnown(debit: { party: string | null; amount: number }, known: readonly KnownCost[]): string | null {
  const byName = known.find((k) => k.recurring && names(k.note, debit.party));
  if (byName) return byName.note;
  const byAmount = known.find((k) => k.recurring && Math.abs(k.amount - debit.amount) <= k.amount * 0.01);
  return byAmount ? byAmount.note || null : null;
}

/** The category the owner gave this payee before (an entered cost whose note names it), which beats any guess. */
export function remembered(party: string | null, known: readonly KnownCost[]): string | null {
  return known.find((k) => k.preset && names(k.note, party))?.preset ?? null;
}

/** Every booked payment out, as a suggestion, largest first. Reversals are left out: they undo a booking, they are not a cost. */
export function costSuggestions(entries: readonly CamtEntry[], known: readonly KnownCost[]): Suggestion[] {
  return entries
    .map((e, index) => ({ e, index }))
    .filter(({ e }) => e.status === "BOOK" && e.amount < 0 && !e.reversal)
    .map(({ e, index }) => {
      const amount = -e.amount;
      return { index, party: e.party, text: e.text, amount, day: e.booked, guess: remembered(e.party, known) ?? guessPreset(e.party, e.text), known: alreadyKnown({ party: e.party, amount }, known) };
    })
    .sort((a, b) => b.amount - a.amount);
}
