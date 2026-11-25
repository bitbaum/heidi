import { renderMail, type MailBlock } from "@bitbaum/mail-kit";
import { recapOf } from "../domain/practice/answer.ts";
import type { Memory } from "../domain/practice/memory.ts";
import { PACK_ITEMS } from "../domain/practice/published.ts";
import { MAIL_BRAND, mailLanguage } from "../auth/mail-copy.ts";
import { ASSISTANT_NAME } from "../config/site.ts";
import { getDictionary, type Dictionary } from "../i18n/index.ts";
import type { Locale } from "../i18n/locales.ts";
import { plural } from "../i18n/plural.ts";
import { MIN_GAP_MS, MIN_DUE, MAX_UNHEARD } from "./reminder-policy.ts";

/**
 * The "questions are due" reminder, in the reader's language.
 *
 * WHAT IT IS FOR. Heidi schedules each question for the moment it is best
 * kept; the reminder is that schedule speaking. HEIDI.md §3 refuses loss
 * framing and shaming reminders, so it is worded as a good moment to take, never
 * as something about to be lost — and a test fails on the words that would say so.
 * It says how many are due and roughly how long that takes, shows ONE real
 * line that is due (so there is something to recognise rather than a number to
 * resent), gives one button, and says plainly why the mail exists and how to
 * stop it. No exclamation marks, no "we miss you", nothing that pretends to be
 * a person.
 *
 * Swiss German readers get Standard German, like the account mail and the
 * account screens: the written standard is what a form is read in.
 */
type Copy = Dictionary["mail"]["reminder"];

/** One real due line, so the mail holds something to recognise. Only pack items: never invented. */
function lineFrom(memory: Memory, at: Date): string | null {
  const due = Object.entries(memory)
    .filter(([, card]) => card.due <= at.getTime())
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => id);
  const byId = new Map(PACK_ITEMS.map((item) => [item.id, item]));
  for (const id of due) {
    const item = byId.get(id);
    if (!item) continue;
    const { dialect } = recapOf(item);
    if (dialect && dialect.length <= 60) return dialect;
  }
  return null;
}

export type ReminderInput = {
  locale: Locale;
  due: number;
  streak: number;
  memory: Memory;
  now: Date;
  /** Opens practice, in the reader's language. */
  practiceUrl: string;
  /** The page a person lands on to stop these (needs one tap). */
  unsubscribeUrl: string;
  settingsUrl: string;
};

export function renderReminder(input: ReminderInput): { subject: string; html: string; text: string } {
  const c: Copy = getDictionary(input.locale).mail.reminder;
  const lang = mailLanguage(input.locale);
  const named = (s: string) => s.replaceAll("{site}", ASSISTANT_NAME);
  const n = { n: String(input.due) };
  const line = lineFrom(input.memory, input.now);

  const blocks: MailBlock[] = [
    { type: "paragraph", text: c.lead },
    {
      type: "stats",
      items: [
        { value: String(input.due), label: c.stats.due },
        ...(input.streak >= 2 ? [{ value: String(input.streak), label: c.stats.streak }] : []),
      ],
    },
    ...(line ? [{ type: "quote" as const, text: line, cite: c.recall }] : []),
    { type: "button", label: c.button, url: input.practiceUrl },
  ];

  const mail = renderMail(MAIL_BRAND, {
    lang,
    preheader: c.preheader,
    heading: plural(c.heading, input.due, lang, n),
    blocks,
    footer: {
      reason: named(c.reason),
      unsubscribe: { label: c.unsubscribe, url: input.unsubscribeUrl },
      preferences: { label: c.preferences, url: input.settingsUrl },
    },
  });
  return { subject: plural(c.subject, input.due, lang, n), ...mail };
}

/** The numbers the footer promises, in one place with the policy that enforces them. */
export const PROMISE = { everyDays: Math.round(MIN_GAP_MS / 86_400_000), minDue: MIN_DUE, stopAfter: MAX_UNHEARD } as const;
