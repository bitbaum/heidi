import type { Texts } from "../../i18n/hand-written.ts";
import type { PackContent } from "../content.ts";
import { SWISS_FRENCH } from "./fr-ch.ts";
import { FR_CH_FIELDS } from "./zero-interest-fields.ts";
import { FR_CH_DEBATES } from "./fr-ch-debates.ts";
import { FR_CH_CHECKPOINTS, FR_CH_LESSONS, FR_CH_PATHS, FR_CH_ROLE_PLAYS, frChConversationPrompt } from "./fr-ch-guided.ts";
import { FR_CH_GUIDED_RU } from "./fr-ch-guided.ru.ts";
import { SWISS_FRENCH_AUTHORED } from "./authored/fr-ch/index.ts";

function inRussian<T extends Texts>(words: T): T {
  const ru = words.ru ?? FR_CH_GUIDED_RU[words.en];
  return ru ? { ...words, ru } : words;
}

/**
 * What the Swiss French course teaches beyond its pack: the guided paths over
 * its own scenes. No hand-written questions, reading or word fields yet; the
 * writing lessons come from the pack's `writtenConventions`.
 */
export const SWISS_FRENCH_CONTENT: PackContent = {
  tag: SWISS_FRENCH.tag,
  // «Which reply fits?», from lines its scenes already say (`authored/fr-ch/`).
  authored: SWISS_FRENCH_AUTHORED,
  fields: FR_CH_FIELDS,
  debates: FR_CH_DEBATES,
  guided: {
    paths: FR_CH_PATHS.map((path) => ({ ...path, title: inRussian(path.title) })),
    rolePlays: Object.fromEntries(Object.entries(FR_CH_ROLE_PLAYS).map(([id, words]) => [id, inRussian(words)])),
    lessons: Object.fromEntries(Object.entries(FR_CH_LESSONS).map(([id, lesson]) => [
      id,
      { ...inRussian(lesson), ...(lesson.why ? { why: inRussian(lesson.why) } : {}) },
    ])),
    checkpoints: Object.fromEntries(Object.entries(FR_CH_CHECKPOINTS).map(([id, words]) => [id, inRussian(words)])),
    conversationPrompt: frChConversationPrompt,
  },
};
