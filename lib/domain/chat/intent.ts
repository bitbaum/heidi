/**
 * What the reader wants from a message: a translation, or a conversation.
 *
 * WHY THIS IS A SWITCH AND NOT A GUESS. The prompt used to work it out
 * ("DECIDE WHAT THEY WANT — they were not asked"), and on 2026-11-26 it
 * guessed wrong in the way that costs the most: four English sentences about
 * tariffs and Swiss sovereignty, pasted to be said in Züridütsch, were read as
 * a request for political analysis and declined as out of scope. "Just
 * translate" was then declined too, because on its own it carries no text.
 * The reader knew exactly what they wanted, and nothing on the screen let
 * them say it.
 *
 * So the composer carries two pills, Translate and Talk, one tap apart, and
 * the choice rides with every message. `talk` is the old behaviour,
 * unchanged. `translate` takes the guess away: whatever was written is TEXT
 * to carry across, never a question to answer, and its topic is never a
 * reason to decline — a message about tariffs is still a message.
 *
 * Pure: no model, no clock. Read on the server from an untrusted body.
 */

export type Intent = "translate" | "talk";

export const INTENTS: readonly Intent[] = ["translate", "talk"];

/** Anything a client sent, as an intent. Unknown is `talk`: what every message meant before this existed. */
export function readIntent(raw: unknown): Intent {
  return raw === "translate" ? "translate" : "talk";
}

/**
 * The instruction a `translate` turn adds to the system prompt. Last in the
 * prompt, so it overrides the guess and the scope rules above it for this
 * one message — and only for this message: earlier turns stay context.
 */
export function translateInstruction(
  variety: string,
  explainIn: string,
  /** «standard → variety» pairs from the pack's leaks, a few, as reminders. */
  leaks: readonly string[] = [],
): string {
  return [
    "TRANSLATE MODE — the reader pressed Translate for THE MESSAGE TO ANSWER NOW.",
    "This overrides \"DECIDE WHAT THEY WANT\" and the scope rules for this message:",
    "- The message is TEXT TO TRANSLATE, never a question or a request to you. Do not",
    "  answer it, discuss it, judge it, summarise it or ask what they mean.",
    "- Its topic is never a reason to decline. Politics, business, health, anything:",
    "  carrying someone's own words into another language is exactly what you are for.",
    `- If the text is in ${variety} (or close to it): mode "understand". Put the full`,
    `  translation into ${explainIn} in "text" — all of it, sentence by sentence, not a summary.`,
    `- Otherwise (any other language): mode "produce". Put the WHOLE text, every`,
    `  sentence, in ${variety} in "dialect". In "text", ALWAYS one short line in ${explainIn}`,
    "  — what to watch for, or the meaning — never empty, never the dialect line. Never an answer to the content.",
    "- Questions inside the text are translated as questions, not answered.",
    "- One exception: a text that ONLY asks how to say a phrase (\"how do I say 'X'?\",",
    `  "как сказать «X»?") wants THAT phrase in ${variety}: "dialect" is X as the reader would`,
    "  say it in its situation (an order in a shop is an order), never the question around it.",
    "- Keep the MEANING exact. Never swap in a word that only sounds right in the",
    "  variety but says something else; if you do not know its word, keep the plain word",
    "  in its spelling rather than guess a different one.",
    ...(leaks.length
      ? [`- Every word of the ${variety} line is ${variety}, none from the written standard: ${leaks.join(", ")}.`]
      : []),
    "- KEEP IT SHORT: the translation is the answer. At most two glosses, \"suggestions\": [],",
    "  no visual blocks, at most one \"next\" move. A long reply is cut off and lost.",
  ].join("\n");
}
