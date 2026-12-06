"use client";

import { createContext } from "react";
import type { Way } from "@/lib/domain/mastery/difficulty";

/**
 * How the question on screen is to be answered, as Heidi picked it from the
 * learner's record (`ladder.ts` `wayFor`): choose, build from tiles, or type.
 * A sitting provides it; a view with more than one way (a sentence, the
 * conjugation drill) answers that way, and the question's difficulty badge
 * is computed for it. There is no switch: G, 2026-12-06, "what is that thing
 * on top that says choose, build it, write? I don't understand".
 */
export const AskedWay = createContext<Way | null>(null);
