import { CARE_READINGS, gistsOf, type CareReading } from "../it-ch/care-gist.ts";

/**
 * «What is meant?» on the care conversations. They are the Swiss Italian ones
 * line for line (`situations/scripts/rm/`), so the readings are too, and only
 * the word each line turns on is this course's. A reading whose wrong answers
 * speak of Italy or of Italian is left out.
 */
const TURNS_ON: Readonly<Record<string, string>> = {
  "how-he-is": "co stat",
  "did-he-fall": "crudà",
  "in-the-meantime": "entant",
  "tea-noted": "nudà",
  "off-yesterday": "liber",
  "no-call-any-more": "betg pli",
  "left-to-finish": "anc insatge",
  "heard-from-cousin": "vegn a savair",
  "nobody-called": "nagin",
  "because-of-the-pills": "pervia da quai",
  "from-two-onward": "A partir",
  "refuses-lunch": "refusa",
  "wants-to-leave": "ir davent",
  "lower-pay": "pli bassa",
  "trial-day": "di da prova",
  "quarter-to-seven": "main in quart",
  "since-saturday": "sonda",
  "how-long-to-wait": "spetgar",
  "low-on-the-right": "a dretga",
  "since-last-night": "questa notg",
  "worse-turning": "ma volv",
  "worst-coughing": "tuss",
  "wants-painkiller": "cunter las dolurs",
  "scared-now": "tema",
};

export const RM_CARE_READINGS: readonly CareReading[] = CARE_READINGS.flatMap((row) => {
  const word = TURNS_ON[row.id];
  return word ? [{ ...row, word }] : [];
});

export const RM_CARE_GIST = gistsOf(RM_CARE_READINGS);
