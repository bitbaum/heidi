import type { DeclaredLevel, VarietyTag } from "../../variety/pack.ts";
import type { LineRef, ReplyTemplate } from "../../domain/practice/templates/template.ts";
import { OWN_LINES, type Phrase, type Situation, type SituationPack } from "../pack.ts";
import { MOMENT_DOMAINS, MOMENTS, momentById } from "../moments/index.ts";

/**
 * A SCRIPT: one course's lines for one shared moment (`moments/moment.ts`).
 * It is all a course writes. Titles, goal, role play and the paths come from
 * the moment; meanings in further languages are one file per language beside
 * the scripts (`<course>/meanings/<locale>.ts`).
 */
export type Script = {
  /** The moment's id. */
  id: string;
  lines: readonly Phrase[];
  replies: readonly ScriptReply[];
};

/** A line of this script by its index, or of another scene of the course. */
type At = number | readonly [scene: string, line: number];

/** «Which reply fits?» over the script's own lines. */
export type ScriptReply = {
  /** Unique within the script. */
  id: string;
  heard: number;
  right: number;
  /** Three lines the learner says elsewhere, each clearly no answer to this one. */
  wrong: readonly [At, At, At];
  lesson: ReplyTemplate["lesson"];
  listen?: ReplyTemplate["listen"];
};

export type CourseScripts = { variety: VarietyTag; scripts: readonly Script[] };

type Extra = Pick<Phrase, "skill" | "register" | "acceptedAnswers" | "source" | "grammar" | "convention">;

const line = (direction: Phrase["direction"]) => (level: DeclaredLevel, target: string, bridge: string, extra: Partial<Extra> = {}): Phrase => ({ target, bridge, direction, level, source: OWN_LINES, ...extra });

/** How a course writes its lines: «who, level, line, meaning». They are ours, and say so; a word looked up somewhere names the place in `extra.source`. */
export const ourLines = { hear: line("hear"), say: line("say") };

export function script(id: string, lines: readonly Phrase[], replies: readonly ScriptReply[] = []): Script {
  if (!momentById(id)) throw new Error(`a script for «${id}», which is no moment (lib/situations/moments)`);
  return { id, lines, replies };
}

function sceneOf({ id, lines }: Script): Situation {
  const moment = momentById(id)!;
  return { id, reasons: moment.reasons, words: moment.words, phrases: lines };
}

/** The packs a course's scripts make: one per heading, in the moments' order. */
export function packsOf({ variety, scripts }: CourseScripts): SituationPack[] {
  const byId = new Map(scripts.map((s) => [s.id, s]));
  return MOMENT_DOMAINS.flatMap((domain) => {
    const situations = MOMENTS.filter((m) => m.domain === domain.id && byId.has(m.id)).map((m) => sceneOf(byId.get(m.id)!));
    return situations.length > 0 ? [{ id: domain.id, words: domain.words, variety, provenance: { nativeReviewed: false }, situations }] : [];
  });
}

export function repliesOf({ scripts }: CourseScripts): ReplyTemplate[] {
  return scripts.flatMap(({ id: scene, replies }) => {
    const at = (ref: At): LineRef => (typeof ref === "number" ? { scene, line: ref } : { scene: ref[0], line: ref[1] });
    return replies.map((r): ReplyTemplate => ({
      id: `${scene}-${r.id}`,
      heard: at(r.heard),
      right: at(r.right),
      wrong: [at(r.wrong[0]), at(r.wrong[1]), at(r.wrong[2])],
      lesson: r.lesson,
      ...(r.listen ? { listen: r.listen } : {}),
    }));
  });
}
