import { FIELDS } from "../interests/fields.ts";
import type { Interest } from "../../listening/interests.ts";
import { comprehensionFor, type Comprehension } from "./comprehension.ts";
import { meaningsIn } from "./gloss.ts";
import { WORD_MEANINGS } from "./shelf.ts";
import { lineFor } from "./reader.ts";
import type { ReadingText } from "./text.ts";

export { lineFor, readerOf } from "./reader.ts";

/**
 * What a reader is handed with a text Heidi wrote or retold: the meanings of
 * its words the vocabulary knows (for tap-to-translate) and its questions
 * (`comprehension.ts`). Server side: the vocabulary does not travel.
 */

export type MachineView = {
  /** Lowercased word → its meaning in the bridge language, for the words of this text the vocabulary knows. */
  meanings: Record<string, string>;
  questions: Comprehension[];
};

export function machineView(text: Pick<ReadingText, "id" | "sentences">, locale: string, interest?: Interest, meanings: ReadonlyMap<string, string> = WORD_MEANINGS): MachineView {
  const pool = interest ? FIELDS[interest].words.map((w) => meanings.get(w.toLocaleLowerCase())).filter((m): m is string => Boolean(m)) : [];
  return {
    meanings: meaningsIn(text.sentences, meanings),
    questions: comprehensionFor({ id: `read:${text.id}`, sentences: text.sentences, meanings, pool, meaningOf: (i) => lineFor(text.sentences[i]!, locale) }),
  };
}
