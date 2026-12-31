import type { ScriptMeanings } from "../../meanings.ts";
import { withOwn } from "../../translated.ts";
import { MEANINGS as SOURCE } from "../../it-ch/meanings/de.ts";
import { OWN } from "./own.de.ts";
import { UNUSED } from "./unused.ts";

export const MEANINGS: ScriptMeanings = withOwn(SOURCE, OWN, UNUSED);
