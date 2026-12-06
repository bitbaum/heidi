"use client";

import { createContext } from "react";

/** How a typed question is answered: tiles, or a text field. */
export type SentenceHow = "tap" | "type";

/**
 * How a typed question is answered when the screen around it decides: a
 * situation run's turn (`ladder.ts` `wayFor` on the line). There is no
 * switch anywhere (G, 2026-12-06); a sitting decides through `AskedWay`.
 */
export const AnswerHow = createContext<{ how: SentenceHow; set: (how: SentenceHow) => void; above: boolean } | null>(null);
