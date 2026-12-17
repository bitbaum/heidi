import type { PackContent } from "../content.ts";
import { ZURICH_GERMAN } from "./gsw-zh.ts";
import { ZURICH_AUTHORED } from "./authored/gsw-zh/index.ts";
import { SOURCED } from "./reading/gsw-zh-sourced.ts";
import { ZURICH_FIELDS } from "./gsw-zh-fields.ts";
import { ZURICH_ACTIVITIES } from "./gsw-zh-appointment.ts";
import { CULTURE_RECORDS } from "./gsw-zh-culture.ts";
import { ZURICH_BANDS } from "./gsw-zh-bands.ts";
import { ZURICH_DEBATES } from "./gsw-zh-debates.ts";
import { ZURICH_CHECKPOINTS, ZURICH_LESSONS, ZURICH_PATHS, ZURICH_ROLE_PLAYS, zurichConversationPrompt } from "./gsw-zh-guided.ts";

/** Everything the Zurich course teaches beyond its pack (`lib/variety/content.ts`). */
export const ZURICH_CONTENT: PackContent = {
  tag: ZURICH_GERMAN.tag,
  guided: {
    paths: ZURICH_PATHS,
    rolePlays: ZURICH_ROLE_PLAYS,
    lessons: ZURICH_LESSONS,
    checkpoints: ZURICH_CHECKPOINTS,
    conversationPrompt: zurichConversationPrompt,
    activities: ZURICH_ACTIVITIES,
  },
  authored: ZURICH_AUTHORED,
  reading: { sourced: SOURCED.texts, harvest: SOURCED.harvest },
  fields: ZURICH_FIELDS,
  culture: CULTURE_RECORDS,
  bands: ZURICH_BANDS,
  debates: ZURICH_DEBATES,
};
