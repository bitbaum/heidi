import type { PackContent } from "../content.ts";
import { ENGLISH_AUTHORED } from "./authored/en/index.ts";
import { ENGLISH } from "./en.ts";
import { EN_CHECKPOINTS, EN_LESSONS, EN_PATHS, EN_ROLE_PLAYS, enConversationPrompt } from "./en-guided.ts";
import { EN_FIELDS } from "./zero-interest-fields.ts";

/** What the English course teaches beyond its pack: replies, interests and guided paths over its own scenes. */
export const ENGLISH_CONTENT: PackContent = {
  tag: ENGLISH.tag,
  authored: ENGLISH_AUTHORED,
  fields: EN_FIELDS,
  guided: { paths: EN_PATHS, rolePlays: EN_ROLE_PLAYS, lessons: EN_LESSONS, checkpoints: EN_CHECKPOINTS, conversationPrompt: enConversationPrompt },
};
