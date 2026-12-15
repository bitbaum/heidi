/**
 * What the HARNESS offers to do next, for a task it recognised itself.
 *
 * `moves.ts` is the model's vocabulary: it picks reply, shorter, warmer… and
 * the dictionaries word them. These are the other half, and they are never the
 * model's choice: a scheduling message ALWAYS offers «confirm this time» and
 * «propose another time» (`schedule.ts`), a role-play ALWAYS offers a hint and
 * an end (`roleplay.ts`), a correspondence task offers «practise this»
 * (`practise.ts`). Decided from structure, for the reason `withReply` gives:
 * an instruction is not a guarantee, and a generic button under a specific
 * message is the toolbar this product keeps removing.
 *
 * The same closed-vocabulary rules as `moves.ts`: ids here, wording in
 * `chat.tasks` of all seven dictionaries, and a press sends that wording as an
 * ordinary visible message. `readAction` recognises the message again on the
 * server, in whichever language it was sent.
 */
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

import { ACTION_KEY, TASK_ACTIONS, type TaskAction } from "./action-ids.ts";

export { ACTION_KEY, MAX_ACTIONS, TASK_ACTIONS, decodeActions, type TaskAction } from "./action-ids.ts";

const norm = (text: string) => text.trim().toLocaleLowerCase().replace(/[\s.!?…]+/g, " ").trim();

let says: Map<string, TaskAction> | null = null;
/** Every action's message, in every language the site speaks. */
function actionSays(): Map<string, TaskAction> {
  if (says) return says;
  says = new Map();
  for (const locale of LOCALES) {
    const tasks = getDictionary(locale).chat.tasks;
    for (const action of TASK_ACTIONS) {
      const say = tasks[ACTION_KEY[action]].say;
      if (say.trim()) says.set(norm(say), action);
    }
  }
  return says;
}

/** The action a message is the press of, or null. Exact wording only: a typed sentence is the reader's own. */
export function readAction(body: string): TaskAction | null {
  return actionSays().get(norm(body)) ?? null;
}
