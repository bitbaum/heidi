import type { ScriptMeanings } from "../../meanings.ts";
import { withOwn } from "../../translated.ts";
import { MEANINGS as SOURCE } from "../../it-ch/meanings/fr.ts";
import { OWN } from "./own.fr.ts";
import { UNUSED } from "./unused.ts";

export const MEANINGS: ScriptMeanings = withOwn(SOURCE, OWN, UNUSED);
