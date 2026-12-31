import type { Glossary } from "../../domain/meaning/meaning.ts";
import type { ScriptMeanings } from "./meanings.ts";
import { ourLines, type CourseScripts, type Script, type ScriptReply } from "./script.ts";

/**
 * A SCRIPT WRITTEN AS THE TRANSLATION OF ANOTHER COURSE'S.
 *
 * A new course need not invent a conversation another course already has. It
 * gives the lines, in order, in its own language; who speaks, the level, the
 * meaning and the reply questions are the source's. So the meanings in every
 * further language exist already: the source's sets are keyed by the same
 * bridge meaning (`meanings.ts`), and the source's own lines are the meanings
 * for a reader of the source's language (`linesAsMeanings`).
 *
 * A line that names something of the source's country (a town, an office)
 * is written anew as `[line, meaning]`; its other meanings stand in the
 * course's `meanings/`.
 */
type TranslatedLine = string | readonly [target: string, bridge: string];

export function translated(source: Script, own: { lines: readonly TranslatedLine[]; listen: readonly string[] }): Script {
  if (own.lines.length !== source.lines.length) throw new Error(`${source.id}: ${own.lines.length} lines for ${source.lines.length}`);
  const lines = source.lines.map((from, i) => {
    const line = own.lines[i]!;
    const [target, bridge] = typeof line === "string" ? [line, from.bridge] : line;
    return ourLines[from.direction](from.level!, target, bridge);
  });
  const words = [...own.listen];
  const replies = source.replies.map((reply): ScriptReply => (reply.listen ? { ...reply, listen: { ...reply.listen, word: words.shift() ?? "" } } : reply));
  if (words.length > 0 || replies.some((r) => r.listen?.word === "")) throw new Error(`${source.id}: the words to listen for do not match its questions`);
  return { id: source.id, lines, replies };
}

/** Lines of the source's other scenes («scene:line») → the line that stands for each in this course. */
export type StandIns = Readonly<Record<string, readonly [scene: string, line: number]>>;

/** The scripts with every wrong answer taken from a scene this course has. */
export function withStandIns(scripts: readonly Script[], standIns: StandIns): readonly Script[] {
  const at = (ref: ScriptReply["wrong"][number]): ScriptReply["wrong"][number] => (typeof ref === "number" ? ref : (standIns[`${ref[0]}:${ref[1]}`] ?? ref));
  return scripts.map((s) => ({ ...s, replies: s.replies.map((r) => ({ ...r, wrong: [at(r.wrong[0]), at(r.wrong[1]), at(r.wrong[2])] as const })) }));
}

/** A course's lines as the meanings of a course translated from it. */
export function linesAsMeanings({ scripts }: CourseScripts): ScriptMeanings {
  const listened = scripts.flatMap((s) => s.replies.flatMap((r) => (r.listen ? [[r.listen.means, r.listen.word] as const] : [])));
  return { lines: Object.fromEntries(scripts.flatMap((s) => s.lines.map((l) => [l.bridge, l.target]))), words: Object.fromEntries(listened) };
}

/** What of the source's meanings this course has no use for: lines it wrote anew, words its own vocabulary explains. */
export type Unused = { lines: readonly string[]; words: readonly string[] };

const without = (glossary: Glossary, keys: readonly string[]): Glossary => {
  const gone = new Set(keys);
  return Object.fromEntries(Object.entries(glossary).filter(([key]) => !gone.has(key)));
};

/** The source's meanings, and the course's own for the lines it wrote anew. */
export function withOwn(source: ScriptMeanings, own: Glossary, unused: Unused): ScriptMeanings {
  return { lines: { ...without(source.lines, unused.lines), ...own }, words: without(source.words, unused.words) };
}
