import type { Situation, SituationPack } from "./pack.ts";

/**
 * SKILLS THAT TRAVEL (L06): what a line DOES that a learner needs in more
 * than one place. Asking someone to repeat, to slow down, to explain or to
 * show what they mean is the same act at a team meeting and at a bedside;
 * only the words around it change. A path that says so lets a learner carry
 * what they practised in one scene into the next.
 *
 * An id, never prose: the name a reader sees is in the seven dictionaries
 * (`learningPath.skills`). A line carries one through `Phrase.skill`, and
 * only a line that already does the act is tagged: no line is written to
 * fill a skill. The contract suite refuses an unknown id.
 */
export const SKILLS = ["clarify"] as const;
export type SkillId = (typeof SKILLS)[number];

export function isSkill(value: unknown): value is SkillId {
  return typeof value === "string" && (SKILLS as readonly string[]).includes(value);
}

/** The skills a scene's lines carry, in first-appearance order. */
export function skillsOf(situation: Situation): SkillId[] {
  const seen: SkillId[] = [];
  for (const phrase of situation.phrases) {
    if (isSkill(phrase.skill) && !seen.includes(phrase.skill)) seen.push(phrase.skill);
  }
  return seen;
}

/** Where a skill is met: scene, domain and the tagged lines' indexes, in pack order. */
export type SkillPlace = { scene: string; domain: string; lines: number[] };

export function placesOf(skill: SkillId, packs: readonly SituationPack[]): SkillPlace[] {
  return packs.flatMap((pack) =>
    pack.situations.flatMap((situation) => {
      const lines = situation.phrases.flatMap((phrase, index) => (phrase.skill === skill ? [index] : []));
      return lines.length > 0 ? [{ scene: situation.id, domain: pack.id, lines }] : [];
    }),
  );
}

/**
 * For each scene of `lessons`, the OTHER scenes that practise the same skill,
 * those on the learner's own paths first: what «same skill as in …» names.
 */
export function sameSkillAs(
  lessons: readonly string[],
  packs: readonly SituationPack[],
  preferred: readonly string[] = [],
): Record<string, { skill: SkillId; scenes: string[] }[]> {
  const byScene = new Map(packs.flatMap((pack) => pack.situations.map((s) => [s.id, s] as const)));
  const out: Record<string, { skill: SkillId; scenes: string[] }[]> = {};
  for (const id of lessons) {
    const situation = byScene.get(id);
    if (!situation) continue;
    const entries = skillsOf(situation).flatMap((skill) => {
      const others = placesOf(skill, packs).map((place) => place.scene).filter((scene) => scene !== id);
      const rank = (scene: string) => (preferred.includes(scene) ? 0 : 1);
      const scenes = [...new Set(others)].sort((a, b) => rank(a) - rank(b));
      return scenes.length > 0 ? [{ skill, scenes }] : [];
    });
    if (entries.length > 0) out[id] = entries;
  }
  return out;
}
