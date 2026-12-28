import { ask, type AskOptions, type AskResult } from "@bitbaum/ai-kit";
import { turnMemory } from "./turn-memory.ts";

/**
 * THE ONE DOOR for a model call that wants one whole answer.
 *
 * Every such call of Heidi goes through here and says three things, so the
 * rules for the free models every product shares are applied in one place
 * (`ask()` of `@bitbaum/ai-kit`) and not once per feature:
 *
 *   WHO ASKS    `APP`, the same for every call.
 *   WHAT FOR    `feature`. Where Heidi's own usage tables know the feature
 *               (`AiFeature`: coach, reading, retell, speaking, table, tone,
 *               video, writing), the same word, so the fleet's record and
 *               ours name it alike.
 *   WHO WAITS   `priority`. "waiting": a person started it and is looking at
 *               the screen. "background": nobody is (the daily retelling
 *               batch, the example sentences written after a word is kept).
 *               A background call steps back while the free models are short
 *               and comes back as `TurnUnanswered` with `reason: "deferred"`,
 *               without having asked anybody.
 *
 * WHAT STAYS AS IT WAS: the order of the chain a call hands in, its
 * `maxTokens` and `timeoutMs` for every link, the spend rules, and a reader's
 * own key, which is asked whatever the deployment's link of the same name
 * just did.
 *
 * WHAT IS NEW: the call reads the one memory the chat turn keeps
 * (`turn-memory.ts`), and writes a model's LIMITS into it. A model that just
 * told the chat «try again in 30 s», or whose free requests of the day are
 * spent, is not asked again by a button a moment later, and the other way
 * round. A model the chat has set aside for a while (it answered a turn empty
 * or too late) is left out here too, as long as another model of the call's
 * chain is free. When none is, somebody waiting still gets the chain asked,
 * the model that is back first before the others. Before, each of these calls
 * asked every link from the top, whatever the chat had just learned.
 *
 * WHAT IT DOES NOT DO (`remember: "limits"`): set a model aside itself, for
 * an empty or late answer. Several calls here ask for 40 to 300 tokens, and a
 * model that thinks first can answer such a call empty. The chat sets a model
 * aside for that for ten minutes and more, which is right for a chat turn; a
 * short check doing the same would take the one model that may correct Zurich
 * German away from the chat for something that was about the check.
 *
 * NOT THROUGH HERE: the chat turn (`chat/respond.ts`). It streams, and walks
 * link by link inside one budget for the whole turn (ai-kit's
 * `walkWithBudget`), on the same memory. `ask.test.ts` holds that line: no
 * other file may ask a model by itself.
 */

/**
 * Who asks. The name the deployment's own links carry (`freeChain("HEIDI")`,
 * `pass-model.ts`), so the spend rules read the same keys as before
 * (`HEIDI_AI_PAID_OK`), and the fleet's record shows one Heidi.
 */
export const APP = "HEIDI";

/** What a call says. `feature` and `priority` are not optional: a call that does not say them does not compile. */
export type AskModelOptions = Omit<AskOptions, "app" | "memory" | "remember">;

export function askModel(options: AskModelOptions): Promise<AskResult> {
  return ask({ ...options, app: APP, memory: turnMemory, remember: "limits" });
}
