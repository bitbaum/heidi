// Size of the prompts a typical chat turn sends, in characters and ~tokens
// (4 chars a token, the rule of thumb the budget notes in respond.ts use).
//   node scripts/measure-chat-prompt.mjs
import { systemPrompt, translatePrompt } from "../lib/variety/prompt.ts";
import { VARIETY } from "../lib/variety/active.ts";
import { REPLIES_PROMPT } from "../lib/domain/chat/respond.ts";
import { TEXTS_IN_HISTORY, renderPrompt, soloThread } from "../lib/domain/chat/thread.ts";
import { RICH_ANSWERS_INSTRUCTION } from "@bitbaum/chatkit";

const tok = (s) => Math.round(s.length / 4);
const rows = [];
const add = (name, parts) => {
  const text = parts.filter(Boolean).join("\n\n");
  rows.push({ turn: name, chars: text.length, tokens: tok(text) });
};
const note = "KNOWN FROM HEIDI'S CHECKED MATERIAL — 2 lines".padEnd(300, "x");
add("answer (question, replies on)", [systemPrompt(VARIETY, `${VARIETY.name} (${VARIETY.endonym})`), REPLIES_PROMPT]);
add("answer, group (no replies)", [systemPrompt(VARIETY, `${VARIETY.name} (${VARIETY.endonym})`)]);
add("answer + known-line note", [systemPrompt(VARIETY, `${VARIETY.name} (${VARIETY.endonym})`), note, REPLIES_PROMPT]);
add("answer, visuals asked", [systemPrompt(VARIETY, `${VARIETY.name} (${VARIETY.endonym})`), RICH_ANSWERS_INSTRUCTION, REPLIES_PROMPT]);
add("translate (pasted email)", [translatePrompt(VARIETY, "English"), note]);
add("answer with translated texts in history", [systemPrompt(VARIETY, `${VARIETY.name} (${VARIETY.endonym})`), TEXTS_IN_HISTORY, REPLIES_PROMPT]);
// History: a 30-message session (15 exchanges, Heidi's answers ~900 chars + a sendable line).
const messages = Array.from({ length: 30 }, (_, i) => ({
  id: `m${i}`,
  authorId: i % 2 ? "heidi" : "learner",
  body: i % 2 ? "x".repeat(900) : "What does this mean in my neighbour's note, please?",
  createdAt: new Date(2026, 0, 1, 12, i).toISOString(),
  ...(i % 2 ? { answer: { dialect: "Chönd er bitte d Unterlage dürelese?" } } : {}),
}));
const history = renderPrompt(soloThread(new Date(messages[0].createdAt)), messages);
rows.push({ turn: "history of a 30-message chat (user part)", chars: history.length, tokens: tok(history) });
console.table(rows);
