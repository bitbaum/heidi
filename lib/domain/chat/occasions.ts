/**
 * The days when people write to each other, so Heidi can offer first.
 *
 * Writing to someone close is the message a learner most wants to get right
 * and least dares to send in a language they half-have — and it clusters on
 * a handful of days. On 2026-12-31 a learner pasted a friend's long New Year's
 * message and had to fight the tool to answer it warmly; nothing on the screen
 * had said "it is New Year — anyone you want to write to?". This is that line.
 *
 * Swiss occasions only, because that is where every course lives. The window
 * opens a few days BEFORE the day (a greeting is written ahead) and closes
 * shortly after (late wishes are still sent).
 *
 * Pure: the date comes in, an id goes out. The words are the dictionary's.
 */

export const OCCASIONS = ["newYear", "christmas", "valentine", "easter", "mothersDay", "nationalDay"] as const;
export type Occasion = (typeof OCCASIONS)[number];

/** Easter Sunday, Gregorian (anonymous algorithm). Month is 1-based. */
export function easterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

const DAY = 86_400_000;
const at = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day);

/** Second Sunday of May: Mother's Day in Switzerland. */
function mothersDay(year: number): number {
  const first = new Date(at(year, 5, 1)).getUTCDay();
  return at(year, 5, 1 + ((7 - first) % 7) + 7);
}

/**
 * The occasion a date falls in, if any. Read in the reader's local calendar:
 * the caller passes their local year, month (1-based) and day.
 */
export function occasionOn(year: number, month: number, day: number): Occasion | null {
  const t = at(year, month, day);
  const within = (start: number, end: number) => t >= start && t <= end;

  // New Year spans the turn of the year: late December, and the first week of January.
  if (within(at(year, 12, 27), at(year, 12, 31)) || within(at(year, 1, 1), at(year, 1, 6))) return "newYear";
  if (within(at(year, 12, 14), at(year, 12, 26))) return "christmas";
  if (within(at(year, 2, 8), at(year, 2, 14))) return "valentine";
  const easter = easterSunday(year);
  const e = at(year, easter.month, easter.day);
  if (within(e - 7 * DAY, e + DAY)) return "easter";
  const mum = mothersDay(year);
  if (within(mum - 6 * DAY, mum)) return "mothersDay";
  if (within(at(year, 7, 25), at(year, 8, 1))) return "nationalDay";
  return null;
}

/** Today's occasion for a reader, from their own clock. */
export function occasionToday(now = new Date()): Occasion | null {
  return occasionOn(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
