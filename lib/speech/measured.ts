import data from "./measured.json" with { type: "json" };
import { readMeasured, type Measured } from "./asr-eval.ts";

/**
 * What `pnpm run speech:eval` measured and the owner committed
 * (`lib/speech/measured.json`): the only thing the scorecard's S02-asr gate
 * passes on. Empty until somebody runs it on reviewed audio.
 */
export const MEASURED: Measured = readMeasured(data);
