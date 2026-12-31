import type { ScriptMeanings } from "../../meanings.ts";
import { linesAsMeanings, withOwn } from "../../translated.ts";
import { IT_CH_SCRIPTS } from "../../it-ch/index.ts";
import { OWN } from "./own.it.ts";
import { UNUSED } from "./unused.ts";

export const MEANINGS: ScriptMeanings = withOwn(linesAsMeanings(IT_CH_SCRIPTS), OWN, UNUSED);
