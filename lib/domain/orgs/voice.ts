/**
 * WHAT THE TEAM SAYS ABOUT IT, asked with two taps on the course page: does it
 * help at work, and do they want to go on. A score tells a director that
 * people learned something; this tells them whether to keep it. Until now the
 * lead was told to go and ask.
 *
 * Totals only, from three answers up, like the check's averages: said beside
 * the question before anybody answers. Pure.
 */
export const HELPS = ["yes", "some", "no"] as const;
export type Helps = (typeof HELPS)[number];
export type Voice = { helps: Helps | null; goesOn: boolean | null };
export type TeamVoice = { answers: number; helps: number; goesOn: number };

/** As for the check (`MIN_FOR_AVERAGE`). */
const MIN_ANSWERS = 3;
/** Asked once somebody has had time to try it at work. */
export const ASK_AFTER_DAYS = 7;

export const isHelps = (value: unknown): value is Helps => (HELPS as readonly unknown[]).includes(value);

export function teamVoice(rows: readonly { helps: string | null; goesOn: boolean | null }[]): TeamVoice | null {
  const said = rows.filter((r) => isHelps(r.helps) && r.goesOn !== null);
  return said.length < MIN_ANSWERS ? null : { answers: said.length, helps: said.filter((r) => r.helps !== "no").length, goesOn: said.filter((r) => r.goesOn).length };
}

export const askVoice = (joinedAt: string, now = new Date()): boolean => now.getTime() - Date.parse(joinedAt) >= ASK_AFTER_DAYS * 86_400_000;
