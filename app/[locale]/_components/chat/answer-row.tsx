"use client";

import Link from "next/link";
import type { Answer } from "@/lib/domain/chat/types";
import { learnMoves } from "@/lib/domain/chat/learn";
import { answerRow, ownRowItems } from "@/lib/domain/chat/row";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { useDisplay } from "../course/use-display";

/**
 * Everything worth one tap under an answer, as ONE row.
 *
 * It used to be three: chatkit's suggested replies, "What now?" and "Learn
 * from this", each under its own caption — up to ten buttons on the latest
 * answer. Now replies come first, then the moves, then the learn chips, and
 * `answerRow` (lib/domain/chat/row.ts) removes repeats and caps the row.
 *
 * Every button but one sends an ordinary visible message — the sentence the
 * person would otherwise have had to compose — through the same `send` the
 * composer uses. It appears in the transcript as that sentence, because a
 * follow-up you cannot see is a conversation you cannot re-read.
 *
 * The move and learn wording is ours, in the reader's language, looked up by
 * id. The model chooses WHICH to offer and never what they say: a label it
 * wrote itself would arrive in whatever language it felt like and could
 * promise something pressing it does not do. The replies are the exception by
 * design — they are the reader's own next line, and the model writes them in
 * the reader's language.
 *
 * Styled as chatkit's reply buttons (`ck-replies` / `ck-reply`, themed by the
 * `--ck-*` tokens in globals.css), so the row looks as it does in every
 * product of the fleet. Not `<ChatReplies>` itself, because one button here
 * NAVIGATES: grammar opens the explanation page, a link that can open in a new
 * tab, and chatkit's row only sends text.
 */
export function AnswerRow({
  answer,
  t,
  onMove,
  replies,
  onReply,
  locale,
}: {
  answer: Answer;
  t: Dictionary["chat"];
  onMove: (say: string) => void;
  /** Present only under the latest answer while the reader could send. */
  replies?: string[];
  onReply?: (say: string) => void;
  locale?: Locale;
}) {
  const display = useDisplay();
  // What to DO with the answer, then what to LEARN from it (`ownRowItems`).
  // Grammar is offered only where the topic has a page: `DISPLAY.grammar`
  // rather than the dictionary, and a test asserts the two agree.
  const grammarHref = (topic: string) =>
    locale && display.grammar.some((known) => known.id === topic) ? `${href(locale, "grammar")}/${topic}` : null;
  const own = ownRowItems(answer.next ?? [], learnMoves(answer), { moves: t.moves, learn: t.learn, tasks: t.tasks }, grammarHref, fill, answer.languages ?? [], answer.actions ?? []);

  const replyItems = onReply ? (replies ?? []) : [];
  const fromReplies = new Set(replyItems);
  const row = answerRow(replyItems, own);
  if (row.length === 0) return null;

  return (
    // `answer-moves`: on a phone this row WRAPS (globals.css). chatkit's reply
    // row is one line that scrolls sideways there, and «More formal», a later
    // chip, was off the right edge at 390 px with nothing to say so (QA,
    // 2026-12-06): a rewording nobody can see is not offered.
    <div className="ck-replies answer-moves" role="group" aria-label={t.moves.title}>
      {row.map((item, i) =>
        item.kind === "link" ? (
          <Link key={`link:${item.href}`} href={item.href} className="ck-reply inline-flex items-center no-underline">
            {item.label}
          </Link>
        ) : (
          <button
            key={`${i}:${item.say}`}
            type="button"
            className="ck-reply"
            // A reply goes through `onReply`, a move or learn chip through
            // `onMove`. Today both are the conversation's own `send`; kept
            // apart so a surface may treat them differently.
            onClick={() => (fromReplies.has(item.say) && onReply ? onReply(item.say) : onMove(item.say))}
          >
            {item.label}
          </button>
        ),
      )}
    </div>
  );
}
