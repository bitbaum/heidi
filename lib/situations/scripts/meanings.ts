import type { Glossary } from "../../domain/meaning/meaning.ts";
import type { GlossSet } from "../../variety/gloss.ts";

/**
 * A course's scripts in one further language. One file per language, and not
 * beside each line, because a reader's browser fetches one language only.
 */
export type ScriptMeanings = {
  /** Bridge meaning of a line → its meaning in this language. */
  lines: Glossary;
  /** The word a reply question turns on (`listen.means`) → its meaning. */
  words: Glossary;
};

/** A course's set of meanings with its scripts' in it. */
export async function withScripts(set: Promise<{ GLOSSES: GlossSet }>, scripts: Promise<{ MEANINGS: ScriptMeanings }>): Promise<{ GLOSSES: GlossSet }> {
  const [{ GLOSSES }, { MEANINGS }] = await Promise.all([set, scripts]);
  return { GLOSSES: { ...GLOSSES, phrases: { ...GLOSSES.phrases, ...MEANINGS.lines }, authored: { ...GLOSSES.authored, ...MEANINGS.words } } };
}
