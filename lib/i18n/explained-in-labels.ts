import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";
import type { ExplanationsInLabels } from "./explained-in.ts";

/** Server only: each site language's own `chat.explanationsIn`, for `explainedInLabel`. */
export function explanationsInLabels(): ExplanationsInLabels {
  return Object.fromEntries(LOCALES.map((code) => [code, getDictionary(code).chat.explanationsIn])) as ExplanationsInLabels;
}
