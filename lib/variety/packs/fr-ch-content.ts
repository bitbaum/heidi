import type { PackContent } from "../content.ts";
import { SWISS_FRENCH } from "./fr-ch.ts";
import { FR_CH_FIELDS } from "./zero-interest-fields.ts";
import { FR_CH_DEBATES } from "./fr-ch-debates.ts";
import { FR_CH_CHECKPOINTS, FR_CH_LESSONS, FR_CH_PATHS, FR_CH_ROLE_PLAYS, frChConversationPrompt } from "./fr-ch-guided.ts";
import { SWISS_FRENCH_AUTHORED } from "./authored/fr-ch/index.ts";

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
    paths: FR_CH_PATHS,
    rolePlays: FR_CH_ROLE_PLAYS,
    lessons: FR_CH_LESSONS,
    checkpoints: FR_CH_CHECKPOINTS,
    conversationPrompt: frChConversationPrompt,
  },
};
