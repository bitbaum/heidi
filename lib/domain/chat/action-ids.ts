/**
 * The ids of the harness's own actions (`actions.ts`), with nothing that pulls
 * the dictionaries in: this is read in the browser, by the answer decoder and
 * the row under an answer.
 */
export const TASK_ACTIONS = ["confirm-time", "other-time", "practise", "hint", "end-roleplay"] as const;
export type TaskAction = (typeof TASK_ACTIONS)[number];

/** Three: the same reason `MAX_MOVES` gives. */
export const MAX_ACTIONS = 3;

/** The key in `chat.tasks` an action's label and message live under. */
export const ACTION_KEY: Record<TaskAction, "confirmTime" | "otherTime" | "practise" | "hint" | "endRoleplay"> = {
  "confirm-time": "confirmTime",
  "other-time": "otherTime",
  practise: "practise",
  hint: "hint",
  "end-roleplay": "endRoleplay",
};

/** Stored or generated actions: known ids, once each, at most `MAX_ACTIONS`. */
export function decodeActions(raw: unknown): TaskAction[] {
  if (!Array.isArray(raw)) return [];
  const known = raw.filter((a): a is TaskAction => typeof a === "string" && (TASK_ACTIONS as readonly string[]).includes(a));
  return [...new Set(known)].slice(0, MAX_ACTIONS);
}
