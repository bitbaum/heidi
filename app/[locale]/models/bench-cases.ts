import { benchCases } from "@/lib/domain/bench/bench";
import { DISPLAY } from "@/lib/variety/display";

/** How many messages the nightly run sends, for the sentence that says so. */
export const VARIETY_CASES = benchCases({ showcase: DISPLAY.showcase }).length;
