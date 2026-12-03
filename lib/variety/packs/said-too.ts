/**
 * Standard words a speaker of Zurich German may well say too, so a question
 * never offers them as the "certainly wrong", Standard German word.
 * Leaving one out can only lose a wrong option, never claim something false.
 * «Tschüss» beside «Tschau»: flagged in review on 2026-12-03; nothing in the
 * pack says it is never said in Zurich.
 */
export const SAID_TOO: ReadonlySet<string> = new Set(["tschüss"]);
