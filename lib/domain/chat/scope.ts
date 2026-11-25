import type { Answer } from "./types.ts";

/**
 * What the assistant is NOT for, held by code and not only by the prompt.
 *
 * The prompt says that work outside learning the language is declined
 * (`variety/prompt.ts`, "WHAT YOU ARE FOR"). An instruction is not a
 * guarantee: asked for the capital of Australia and a script that prints
 * primes, the live chat named the capital, wrote the whole script, and only
 * then said what it is for. The model calls are paid from capacity every
 * learner shares, so a general assistant here is somebody else's allowance
 * spent on homework.
 *
 * So the one kind of off-topic work that can be recognised without a model
 * is recognised here: PROGRAM CODE. A language lesson never contains a
 * fenced code block or a run of lines that read as code; an answer that does
 * is replaced, whole, by the decline sentence. Whole, because half an answer
 * with the script cut out is still partial compliance, and the capital of
 * Australia is not what the learner came for either.
 *
 * WHAT IT DOES NOT CATCH, said plainly: an essay, a translation between two
 * other languages, general research. Those are prose and look like prose;
 * telling them from a lesson needs judgement, which is the prompt's half.
 *
 * Pure: text in, verdict out. No model, no clock.
 */

/** More code-like lines than this in one answer is a program, not an example. */
export const MAX_CODE_LINES = 3;

/** The fence chatkit's visual blocks are written in: data for the chat's own widgets, not code. */
const UI_FENCE = "chat_ui";

/** The opening or closing line of a fenced block. */
const FENCE = /(^|\n)[ \t]*(```|~~~)/;

/**
 * A line that reads as program text in the languages people ask a chatbot
 * for. Each alternative needs punctuation or a keyword in a position prose
 * does not put it, so «for i in range» inside a sentence does not count and
 * «for i in range(10):» on its own line does.
 */
const CODE_LINE = new RegExp(
  [
    String.raw`^\s*(def|class|async def)\s+\w+\s*[(:]`,
    String.raw`^\s*(import\s+[\w.]+|from\s+[\w.]+\s+import\s+\S+)\s*(#.*)?$`,
    String.raw`^\s*(for|while|if|elif)\b[^.!?]*:\s*(#.*)?$`,
    String.raw`^\s*(else|try|finally)\s*:\s*$`,
    String.raw`^\s*(function\s+\w*\s*\(|const\s+\w+\s*=|let\s+\w+\s*=|var\s+\w+\s*=)`,
    String.raw`^\s*(public|private|protected|static)\s+[\w<>\[\]]+\s+\w+\s*[(=;]`,
    String.raw`^\s*#include\s*[<"]`,
    String.raw`^\s*(print|console\.log|printf|println|System\.out\.println|echo)\s*\(`,
    String.raw`^\s*(return|yield)\b.*[;)\]]\s*$`,
    String.raw`^\s*[\w.\[\]]+\s*(=|\+=|-=)\s*[^=].*[;)\]]\s*$`,
    String.raw`^\s*(SELECT\s.+\sFROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|CREATE\s+TABLE)\b`,
    String.raw`^\s*<\/?(html|head|body|div|script|style)\b[^>]*>`,
    String.raw`^\s*[{}]\s*;?\s*$`,
    String.raw`^\s*.*[{;]\s*$`,
  ].join("|"),
  "i",
);

/** How many lines of a text read as code. */
export function codeLines(text: string): number {
  return text.split(/\r?\n/).filter((line) => line.trim().length > 1 && CODE_LINE.test(line)).length;
}

/** Text with the chat's own visual blocks removed: their JSON is data, and reads like code. */
function withoutUiBlocks(text: string): string {
  return text.replace(new RegExp(String.raw`(^|\n)[ \t]*(\`\`\`|~~~)[ \t]*${UI_FENCE}[^\n]*\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)`, "gi"), "$1");
}

/** Does the text contain a fenced block that is not one of the chat's own visual blocks? */
export function hasCodeFence(text: string): boolean {
  return FENCE.test(withoutUiBlocks(text));
}

/** THE RULE: a fence that is not ours, or more than a few lines that read as code. */
export function isCode(text: string): boolean {
  if (!text) return false;
  const own = withoutUiBlocks(text);
  return FENCE.test(own) || codeLines(own) > MAX_CODE_LINES;
}

/** Every string of an answer a reader would see. */
function shown(answer: Answer): string[] {
  return [answer.text, answer.dialect ?? "", answer.note ?? "", answer.toneNote ?? "", ...answer.suggestions.map((s) => s.text)];
}

/** Did the model do programming work in this answer? */
export function outOfScope(answer: Answer): boolean {
  return shown(answer).some(isCode);
}

/**
 * The answer a learner gets instead: one friendly sentence in their
 * interface language (`chat.outOfScope` in the dictionaries) and nothing of
 * what was produced. No glosses, no suggestions, no next moves: there is
 * nothing here to continue from except what the sentence offers.
 */
export function declined(decline: string): Answer {
  // `model` is empty: no model wrote this sentence.
  return { mode: "answer", text: decline, glosses: [], suggestions: [], model: "" };
}

/** An answer held to its scope: itself, or the decline. */
export function inScope(answer: Answer, decline: string): Answer {
  return outOfScope(answer) ? declined(decline) : answer;
}
