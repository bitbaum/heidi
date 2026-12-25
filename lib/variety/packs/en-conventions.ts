import type { VarietyRule, WrittenConvention, WrittenConventions } from "../pack.ts";

/**
 * HOW THE ENGLISH COURSE WRITES: British English, as the Swiss federal
 * administration does.
 *
 * One source, opened and read on 2026-12-24: the Federal Chancellery's
 * «English Style Guide», third edition, September 2024. It is binding for the
 * administration's own authors and translators and for nobody else, so a rule
 * here is a tip in a learner's text, never an error. Every convention names
 * its section and quotes it.
 */
export const EN_SOURCES = {
  "chf-english": {
    title: "Federal Chancellery: English Style Guide, 3rd edition",
    url: "https://www.bk.admin.ch/dam/en/sd-web/s-KLxST1P9Ke/English%20Style%20Guide.pdf",
    edition: "September 2024 (read 2026-12-24)",
  },
} as const;

const rule = (id: string, topic: string, right: readonly string[], wrong: readonly string[], at: string, quote: string): WrittenConvention => ({ id, topic, right, wrong, source: "chf-english", at, quote });

export const EN_CONVENTIONS: readonly WrittenConvention[] = [
  rule("en-ise", "spelling", ["organisation", "prioritise"], ["organization", "prioritize"], "ch. 1, Words in -ise/-ize", "Use -ise. Both spellings are correct in British English"),
  rule("en-double-l", "spelling", ["travelled", "travelling"], ["traveled", "traveling"], "ch. 1, Double consonants", "In British usage (unlike US practice), a final -l is doubled"),
  rule("en-decimal", "numbers", ["4.5"], ["4,5"], "ch. 7, Decimal points and commas", "English uses a decimal point, not a comma."),
  rule("en-thousands", "numbers", ["3,000 people"], ["3'000 people", "3.000 people"], "ch. 7, Thousands", "In running text, use a comma"),
  rule("en-hundred", "numbers", ["three hundred", "300"], ["3 hundred"], "ch. 7, Hundred and thousand", "There is a choice of using either figures or words."),
  rule("en-francs", "money", ["CHF 50", "fifty Swiss francs"], ["50 SFr.", "Fr. 50.–"], "ch. 8, Currency", "Always use the international currency codes, placing them before the number."),
  rule("en-date", "time", ["25 July 2007"], ["25. July 2007", "25th July 2007"], "ch. 12, Dates", "Write out the month, preceded by a simple figure for the day"),
  rule("en-time", "time", ["4.30pm", "16:30"], ["16.30 o'clock", "4:30 o'clock"], "ch. 12, Time of day", "Use the 12-hour system unless the 24-hour system is necessary"),
  rule("en-quotes", "spelling", ["“I have a dream”"], ["„I have a dream“", "«I have a dream»"], "ch. 6.6, Inverted commas", "Anything resembling „…“ or «...» does NOT belong in an English text."),
  rule("en-mr", "letters", ["Dear Mr Khan", "Dear Ms Berger"], ["Dear Mr. Khan", "Dear Ms. Berger"], "Abbreviations, Contractions", "in British usage, are not followed by a point"),
  rule("en-letter-two", "letters", ["Dear Sadiq and Anne"], ["Dear Sadiq, dear Anne"], "Letters, Layout", "This is not standard practice in English and should not be replicated."),
];

const where = (at: string) => `Federal Chancellery, English Style Guide, ${at}`;

/** What the checker can see. Tips only: American spelling and a Swiss date are understood everywhere. */
export const EN_RULES: readonly VarietyRule[] = [
  { match: /(?<![\p{L}\d])\d{1,3}(?:['’]\d{3})+(?![\d'’])/u, display: "3'000", severity: "dispreferred", reason: `English parts thousands with a comma: 3,000 (${where("ch. 7")}).`, suggest: "3,000" },
  { match: /(?<!\p{L})(?:Mr|Mrs|Ms|Dr)\.(?= ?\p{Lu})/u, display: "Mr.", severity: "dispreferred", reason: `British English writes Mr, Ms and Dr without a point (${where("Abbreviations")}).`, suggest: "Mr" },
  { match: /[„«»]/u, display: "„…“, «…»", severity: "dispreferred", reason: `English has its own quotation marks: “…” (${where("ch. 6.6")}).`, suggest: "“…”" },
  { match: /(?<!\p{L})\d{1,2}[.:]\d{2} o['’]clock/iu, display: "16.30 o'clock", severity: "dispreferred", reason: `“O'clock” only follows a full hour. Write 4.30pm or 16:30 (${where("ch. 12")}).`, suggest: "4.30pm" },
];

export const EN_WRITTEN: WrittenConventions = { conventions: EN_CONVENTIONS, words: [], sources: EN_SOURCES };
