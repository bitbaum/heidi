import type { ClockTemplate, GistTemplate, ReplyTemplate, TransformTemplate } from "../domain/practice/templates/template.ts";
import type { VarietyPack } from "./pack.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { ZURICH_AUTHORED } from "./packs/authored/gsw-zh/index.ts";

/**
 * The hand-written questions, by pack — a seam, like `active.ts`.
 *
 * A hand-written question is one course's CONTENT: how Zurich says half past
 * two, what a Zurich reply to a landlord is. They sat in a folder beside the
 * engine (`domain/practice/templates/authored/`), every pack was handed them,
 * and the leak test had to look away from that folder. They now live under
 * `packs/authored/<pack>/` and the engine asks for the set of the pack it was
 * given: a pack that has written none gets none, rather than another's.
 *
 * The record types and the functions that turn a record into a question stay
 * in `domain/practice/templates/template.ts`: that part is the engine.
 */
export type Authored = {
  reply: readonly ReplyTemplate[];
  gist: readonly GistTemplate[];
  transform: readonly TransformTemplate[];
  clock: readonly ClockTemplate[];
};

export const NO_AUTHORED: Authored = { reply: [], gist: [], transform: [], clock: [] };

const BY_PACK: ReadonlyMap<string, Authored> = new Map([[ZURICH_GERMAN.tag, ZURICH_AUTHORED]]);

export function authoredFor(pack: Pick<VarietyPack, "tag">): Authored {
  return BY_PACK.get(pack.tag) ?? NO_AUTHORED;
}
