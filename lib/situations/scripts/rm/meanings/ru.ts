import type { ScriptMeanings } from "../../meanings.ts";
import { withOwn } from "../../translated.ts";
import { MEANINGS as SOURCE } from "../../it-ch/meanings/ru.ts";
import { OWN } from "./own.ru.ts";
import { UNUSED } from "./unused.ts";

export const MEANINGS: ScriptMeanings = withOwn(SOURCE, OWN, UNUSED);
