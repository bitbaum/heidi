/**
 * The two parts of the presentation only the owner can write: who is behind
 * the product, and what they are looking for. Written on `/manage/investors`
 * and kept in the database, never in the repository: it is public, and a
 * person's background or a sum of money is not for everybody.
 */
export const INVESTOR_TEXTS_SETTING = "INVESTOR_TEXTS";
export const INVESTOR_TEXT_MAX = 1200;

export type InvestorTexts = { about: string; ask: string };

const clean = (value: unknown): string => (typeof value === "string" ? value.replace(/\r\n/g, "\n").trim().slice(0, INVESTOR_TEXT_MAX) : "");

export const writeInvestorTexts = (input: { about: unknown; ask: unknown }): string => JSON.stringify({ about: clean(input.about), ask: clean(input.ask) });

/** What is stored, or two empty texts: an unreadable value must not take the presentation down. */
export function readInvestorTexts(stored: string | undefined): InvestorTexts {
  try {
    const value = JSON.parse(stored || "{}") as Partial<Record<keyof InvestorTexts, unknown>> | null;
    return { about: clean(value?.about), ask: clean(value?.ask) };
  } catch {
    return { about: "", ask: "" };
  }
}

export async function investorTexts(): Promise<InvestorTexts> {
  const { payEnv } = await import("../../pay/settings.ts");
  return readInvestorTexts((await payEnv())[INVESTOR_TEXTS_SETTING]);
}
