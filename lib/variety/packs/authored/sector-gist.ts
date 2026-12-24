import type { GistTemplate } from "../../../domain/practice/templates/template.ts";

/**
 * «What is meant?» on a sector's scenes, for the courses glossed in English.
 *
 * ONE LIST PER SECTOR, NOT PER COURSE. The scenes tell the same moments line
 * by line in every course, so a reading is written once and each course names
 * the word its own line turns on. `sector-gist.test.ts` holds the lines to
 * each other: a line that moves in one course fails there, not in front of a
 * learner. A new sector is one more file of rows.
 *
 * PICK LINES THAT ARE CLOSED TO SOMEBODY WITHOUT THE LANGUAGE. The bank drops a
 * reading whose line gives itself away («On prend vite un café ?»), however
 * good its answers are (`asksAnOpaqueLine`, `domain/questions/bank.ts`).
 */
export type GistCourse = "de-ch" | "fr-ch";
type Word = readonly [word: string, means: string];
export type SectorReading = { scene: string; line: number; id: string; de: Word; fr: Word; right: string; wrong: readonly [string, string, string] };

export function gistsOf(prefix: string, readings: readonly SectorReading[], course: GistCourse): GistTemplate[] {
  return readings.map((row) => {
    const [word, means] = course === "de-ch" ? row.de : row.fr;
    return { id: `${prefix}-${row.id}`, heard: { scene: row.scene, line: row.line }, right: row.right, wrong: row.wrong, lesson: "small-word", listen: { word, means } };
  });
}
