import type { CourseData } from "../../course/data.ts";
import { domainsOf } from "../../situations/display.ts";
import type { SituationPack } from "../../situations/pack.ts";
import { OWN_LINES } from "../../situations/pack.ts";
import { nearMissTablesFor } from "../../variety/packs/near-miss-tables.ts";
import { inPack } from "../../variety/scope.ts";
import type { Glossary } from "../meaning/meaning.ts";
import { glossesIn } from "../meaning/seed.ts";
import { inCourse } from "../practice/generate.ts";
import { generateAll, PACK_KINDS } from "../practice/kinds/registry.ts";
import { levelSourceFor, withLevels } from "../practice/levels.ts";
import { replyItem } from "../practice/templates/template.ts";
import type { PracticeItem } from "../practice/types.ts";
import { createQuestionStandard } from "../questions/bank.ts";
import { runSceneIn } from "../situations/run-language.ts";
import { runSceneOf, standardRuns, type RunScene } from "../situations/scene.ts";
import { meaningLanguage } from "./languages.ts";
import type { MadeScene } from "./made.ts";

/** The heading made conversations stand under; no course has one of this name. */
export const MADE_DOMAIN = "made";

/** A made conversation as a course's own is held: a pack with one situation. */
export function madePack(scene: MadeScene, variety: string): SituationPack | null {
  const { written } = scene;
  if (!written) return null;
  const answers = new Map(written.replies.map((r) => [r.right, r.heard]));
  return {
    id: MADE_DOMAIN,
    variety,
    provenance: { nativeReviewed: false },
    situations: [{
      id: scene.id,
      reasons: ["work"],
      words: { [scene.locale]: { title: scene.title, scene: scene.about } },
      phrases: written.lines.map((line, index) => ({
        target: line.target,
        bridge: line.bridge,
        direction: line.by,
        level: line.level,
        source: OWN_LINES,
        ...(answers.has(index) ? { answers: answers.get(index)! } : {}),
      })),
    }],
  };
}

/**
 * THE GUIDED RUN OF A MADE CONVERSATION, by the machinery every written one
 * goes through: its questions are generated from its lines, held to the same
 * standard, and put into the reader's language with the meanings it brought
 * along. No model is asked: the same script gives the same run.
 */
export function madeRun(scene: MadeScene, data: CourseData, glossary: Glossary | null = null): { run: RunScene; glosses: Glossary | null } | null {
  const own = madePack(scene, data.pack.tag);
  if (!own) return null;
  const { pack, course } = data;
  const run = inPack(pack, () => {
    const ofScene = (item: PracticeItem) => item.source.kind === "situation" && item.source.scene === scene.id;
    const replies = scene.written!.replies.flatMap((r, n) => {
      const at = (line: number) => ({ scene: scene.id, line });
      return replyItem({ id: `${scene.id}-${n}`, heard: at(r.heard), right: at(r.right), wrong: [at(r.wrong[0]), at(r.wrong[1]), at(r.wrong[2])], lesson: "question-word" }, { pack, situations: [own] }) ?? [];
    });
    const items = inCourse(course, withLevels([...generateAll({ pack, saved: [], situations: [own] }, PACK_KINDS).filter(ofScene), ...replies], levelSourceFor(course.entry, pack, [own])));
    const asked = items.filter(createQuestionStandard(pack, [...data.situations, own]).meetsAlone);
    const words = data.bank.asked.filter((item) => item.kind === "meaning" && item.source.kind === "word");
    const [display] = domainsOf(pack, [own])[0]!.scenes;
    return standardRuns([runSceneOf(display!, [...asked, ...words])])[0]!;
  });
  const reader = meaningLanguage(scene.locale, pack);
  if (!reader) return { run, glosses: null };
  const glosses: Record<string, string> = { ...glossary };
  for (const line of scene.written!.lines) if (line.meaning) glosses[line.bridge] = line.meaning;
  const read = runSceneIn(run, glosses, nearMissTablesFor(reader.tag));
  return { run: read, glosses: glossesIn(read, glosses) };
}
