import type { PackContent } from "../content.ts";
import { SWISS_STANDARD_GERMAN } from "./de-ch.ts";
import { DE_CH_FIELDS } from "./zero-interest-fields.ts";
import {
  SWISS_STANDARD_CHECKPOINTS,
  SWISS_STANDARD_LESSONS,
  SWISS_STANDARD_PATHS,
  SWISS_STANDARD_ROLE_PLAYS,
  swissStandardConversationPrompt,
} from "./de-ch-guided.ts";
import { SWISS_STANDARD_AUTHORED } from "./authored/de-ch/index.ts";

export { SWISS_STANDARD_PATHS } from "./de-ch-guided.ts";

/**
 * What the Swiss Standard German course teaches beyond its pack (A09): its
 * guided paths over the scenes written for it (`situations/packs/de-ch-*.ts`),
 * with a goal, a role play and a checkpoint for each (`de-ch-guided.ts`),
 * and which of its words and scenes belong to an interest (`DE_CH_FIELDS`).
 *
 * Not yet: sourced reading and level bands. Each is a
 * field of `PackContent`, absent until written, and the engine answers an
 * absent one with its own empty value.
 */
export const SWISS_STANDARD_CONTENT: PackContent = {
  tag: SWISS_STANDARD_GERMAN.tag,
  // «Which reply fits?», from lines its scenes already say (`authored/de-ch/`).
  authored: SWISS_STANDARD_AUTHORED,
  fields: DE_CH_FIELDS,
  guided: {
    paths: SWISS_STANDARD_PATHS,
    rolePlays: SWISS_STANDARD_ROLE_PLAYS,
    lessons: SWISS_STANDARD_LESSONS,
    checkpoints: SWISS_STANDARD_CHECKPOINTS,
    conversationPrompt: swissStandardConversationPrompt,
  },
};
