import type { PackContent } from "../content.ts";
import type { WarmupLadder } from "../../domain/warmup/ladder.ts";
import { ZURICH_GERMAN } from "./gsw-zh.ts";
import { ZURICH_AUTHORED } from "./authored/gsw-zh/index.ts";
import { SOURCED } from "./reading/gsw-zh-sourced.ts";
import { ZURICH_FIELDS } from "./gsw-zh-fields.ts";
import { ZURICH_ACTIVITIES } from "./gsw-zh-appointment.ts";
import { CULTURE_RECORDS } from "./gsw-zh-culture.ts";
import { ZURICH_BANDS } from "./gsw-zh-bands.ts";
import { ZURICH_DEBATES } from "./gsw-zh-debates.ts";
import { ZURICH_CHECKPOINTS, ZURICH_LESSONS, ZURICH_PATHS, ZURICH_ROLE_PLAYS, zurichConversationPrompt } from "./gsw-zh-guided.ts";

/**
 * The warm-up's questions, from gentle to between-the-lines.
 *
 * Every one is an existing "What is meant?" question (the pack's `gist.ts`,
 * `lib/variety/authored.ts`): a real line from an everyday scene and four
 * German readings that differ in MEANING. Nothing new is claimed here; this
 * only says which of them to ask first.
 *
 * THE ORDER IS EDITORIAL, NOT MEASURED. Nobody has timed learners on these
 * lines, so the tiers are a judgement about what a newcomer meets first and
 * what trips people who already follow the words:
 *
 *   0  concrete, first-week lines — the till, the tram, the neighbour
 *   1  small words and tempo — `lüüt aa`, `pressant`, `uusbuecht`
 *   2  between the lines — the polite Zurich no, an invitation that sounds
 *      like a remark, a reproach that sounds like a report: every word is
 *      clear and the meaning is not
 *
 * ONLY QUESTIONS THAT MEET THE STANDARD (2026-12-16). Of the 26 asked
 * before, 23 failed it: their line reads off its German («Es hät en
 * Umleitig»), so a German reader got them right without a word of Zurich
 * German, and the warm-up told nobody where they stood. The ladder is
 * shorter until more everyday lines get fair questions.
 *
 * Care lines are left out on purpose: the warm-up is for anybody who arrives,
 * and a handover sentence tells a newcomer nothing about where they stand in
 * the city. `warmup.test.ts` holds every id to a question that exists.
 */
const ZURICH_WARMUP: WarmupLadder = {
  opener: "gist:verstahsch",
  tiers: [
    ["gist:abhocke", "gist:znacht", "gist:mini-maschine"],
    ["gist:liisliger", "gist:wo-schaffed", "gist:niemer"],
    ["gist:indirect-no-look", "gist:indirect-no-then", "gist:indirect-no-depends"],
  ],
};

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
  warmup: ZURICH_WARMUP,
};
