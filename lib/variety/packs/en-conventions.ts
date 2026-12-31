import type { VarietyRule, WrittenConvention, WrittenConventions } from "../pack.ts";

/**
 * HOW THE ENGLISH COURSE WRITES: American English (`en.ts` says why).
 *
 * Every convention names its source, the section and its words, opened and
 * read on 2026-12-31 unless it says otherwise:
 *   - Microsoft's Writing Style Guide, for spelling, dates and big numbers;
 *   - Dictionary.com on the single «l» of «traveled»;
 *   - the U.S. Government Publishing Office's Style Manual on the time of day
 *     and Canada's Writing Tips Plus on «Mr.»: the words quoted are those a
 *     web search showed of each page; the pages themselves were not opened;
 *   - the Federal Chancellery's «English Style Guide» (read 2026-12-24) for
 *     what holds in British and American English alike, and for francs.
 *
 * BRITISH IS RIGHT TOO. `wrong` is what the reading shows as written
 * otherwise, and a question is made only where both forms have the same
 * letters and digits (`practice/kinds/convention.ts`). So a British form with
 * the same letters («Mr», «4.30 pm») is never listed there: it would be an
 * answer marked wrong. `en-conventions.test.ts` holds it.
 */
export const EN_SOURCES = {
  "chf-english": {
    title: "Federal Chancellery: English Style Guide, 3rd edition",
    url: "https://www.bk.admin.ch/dam/en/sd-web/s-KLxST1P9Ke/English%20Style%20Guide.pdf",
    edition: "September 2024 (read 2026-12-24)",
  },
  "microsoft-spelling": {
    title: "Microsoft Writing Style Guide: Use US spelling and avoid non-English words",
    url: "https://learn.microsoft.com/en-us/style-guide/word-choice/use-us-spelling-avoid-non-english-words",
    edition: "read 2026-12-31",
  },
  "microsoft-numbers": {
    title: "Microsoft Writing Style Guide: Numbers",
    url: "https://learn.microsoft.com/en-us/style-guide/numbers",
    edition: "read 2026-12-31",
  },
  "dictionary-com": {
    title: "Dictionary.com: “Canceled” vs. “Cancelled”",
    url: "https://www.dictionary.com/articles/canceled-vs-cancelled",
    edition: "read 2026-12-31",
  },
  "gpo-style": {
    title: "U.S. Government Publishing Office: Style Manual",
    url: "https://www.govinfo.gov/content/pkg/GPO-STYLEMANUAL-2008/html/GPO-STYLEMANUAL-2008-14.htm",
    edition: "2008",
  },
  "canada-titles": {
    title: "Government of Canada, Writing Tips Plus: Courtesy titles",
    url: "https://our-languages.canada.ca/en/writing-tips-plus/courtesy-titles-in-english",
    edition: "2026",
  },
} as const;

const rule = (id: string, topic: string, right: readonly string[], wrong: readonly string[], source: keyof typeof EN_SOURCES, at: string, quote: string): WrittenConvention => ({ id, topic, right, wrong, source, at, quote });

export const EN_CONVENTIONS: readonly WrittenConvention[] = [
  rule("en-us", "spelling", ["organize", "prioritize", "color", "center"], ["organise", "prioritise", "colour", "centre"], "microsoft-spelling", "Word choice", "When the spelling of English words varies by locale, use the US spelling."),
  rule("en-one-l", "spelling", ["traveled", "canceled"], ["travelled", "cancelled"], "dictionary-com", "", "In American English, the preferred style is typically not to double the final L"),
  rule("en-decimal", "numbers", ["4.5"], ["4,5"], "chf-english", "ch. 7, Decimal points and commas", "English uses a decimal point, not a comma."),
  rule("en-thousands", "numbers", ["3,000 people", "CHF 12,500"], ["3'000 people", "3.000 people", "CHF 12'500"], "microsoft-numbers", "Commas in numbers", "Use commas in numbers that have four or more digits."),
  rule("en-francs", "money", ["CHF 50", "fifty Swiss francs"], ["50 SFr.", "Fr. 50.–"], "chf-english", "ch. 8, Currency", "Always use the international currency codes, placing them before the number."),
  // The month as a word: 3/12 is March 12 to one reader and 3 December to another.
  rule("en-date", "time", ["March 12, 2026"], ["3/12/2026", "12. March 2026"], "microsoft-numbers", "Numbers in dates", "To avoid confusion, always spell out the name of the month."),
  rule("en-time", "time", ["4:30 p.m.", "16:30"], ["16.30 o'clock", "4:30 o'clock"], "gpo-style", "Numerals, Clock time", "4:30 p.m.; half past 4"),
  rule("en-quotes", "spelling", ["“I have a dream”"], ["„I have a dream“", "«I have a dream»"], "chf-english", "ch. 6.6, Inverted commas", "Anything resembling „…“ or «...» does NOT belong in an English text."),
  // «Mr» is British and right, so there is no other form to show.
  rule("en-mr", "letters", ["Dear Mr. Khan", "Dear Ms. Berger", "Dear Dr. Moser"], [], "canada-titles", "", "These abbreviated courtesy titles are followed by a period in North America."),
  rule("en-letter-two", "letters", ["Dear Sadiq and Anne,"], ["Dear Sadiq, dear Anne"], "chf-english", "Letters, Layout", "This is not standard practice in English and should not be replicated."),
];

const where = (at: string) => `Federal Chancellery, English Style Guide, ${at}`;

/** What the checker can see. Tips only, and only for what is neither American nor British: a Swiss number, quotation mark or time. */
export const EN_RULES: readonly VarietyRule[] = [
  { match: /(?<![\p{L}\d])\d{1,3}(?:['’]\d{3})+(?![\d'’])/u, display: "3'000", severity: "dispreferred", reason: `English parts thousands with a comma: 3,000 (${where("ch. 7")}).`, suggest: "3,000" },
  { match: /[„«»]/u, display: "„…“, «…»", severity: "dispreferred", reason: `English has its own quotation marks: “…” (${where("ch. 6.6")}).`, suggest: "“…”" },
  { match: /(?<!\p{L})\d{1,2}[.:]\d{2} o['’]clock/iu, display: "16.30 o'clock", severity: "dispreferred", reason: `“O'clock” only follows a full hour (${where("ch. 12")}). Write 4:30 p.m. or 16:30.`, suggest: "4:30 p.m." },
];

export const EN_WRITTEN: WrittenConventions = { conventions: EN_CONVENTIONS, words: [], sources: EN_SOURCES };
