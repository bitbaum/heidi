import { found } from "../../kits/crm/quick.ts";
import { nameKey } from "../../kits/crm/model.ts";
import type { ProspectView } from "@bitbaum/adminkit/growth";

/**
 * REPLIES IN: an answer from an organisation, pasted as it arrived, becomes
 * one confirmed step in the log.
 *
 * Three questions, each answered where it is safest:
 *
 *   Who wrote?        `matchReply`, deterministic: the addresses in the
 *                     text against the ones written to, then their domains,
 *                     then the organisation's and the person's names.
 *   What do they say? A free model fills the `reply` form
 *                     (`owner/forms.ts`); every answer must quote the
 *                     sentence it went by (`kits/forms/fill.ts`), or it is
 *                     dropped.
 *   What now?         `proposal`: the step the outcome usually means. The
 *                     owner sees it with the quote and confirms or picks
 *                     another; nothing is written before that.
 *
 * No product in here: the drafts of the answer are the product's
 * (`config/growth.ts`, `replyDraft`).
 */

export const OUTCOMES = ["meeting", "interested", "question", "later", "referral", "no", "unsubscribe", "away"] as const;
export type ReplyOutcome = (typeof OUTCOMES)[number];

/** What the model is told each outcome means; the choice's `means` in the `reply` form. */
export const OUTCOME_MEANS: Record<ReplyOutcome, string> = {
  meeting: "they agree to a call or meeting, or propose a date or time for one",
  interested: "they are interested or want more information, without fixing a meeting",
  question: "they ask a question that needs an answer before anything else",
  later: "not now: they ask to be contacted again later or at a certain time",
  referral: "they point to another person who is responsible",
  no: "they are not interested",
  unsubscribe: "they ask not to be written to again",
  away: "an automatic out-of-office or absence reply",
};

/** The log steps a reply can lead to; `keep` writes nothing. */
export type ReplyMark = "meeting" | "replied" | "snoozed" | "closed" | "keep";
export const REPLY_MARKS: readonly ReplyMark[] = ["meeting", "replied", "snoozed", "closed", "keep"];

/** Days until the prospect comes back when a reply says later without a date. */
const BACK_IN: Partial<Record<ReplyOutcome, number>> = { later: 90, away: 7 };

/**
 * The step an outcome usually means. A later or an away reply does not count
 * as an answer: the conversation pauses and comes back (with the next
 * follow-up) on the day they named, or after `BACK_IN` days.
 */
export function proposal(outcome: ReplyOutcome, now: Date, until?: string): { mark: ReplyMark; until?: string } {
  switch (outcome) {
    case "meeting":
      return { mark: "meeting" };
    case "interested":
    case "question":
    case "referral":
      return { mark: "replied" };
    case "no":
    case "unsubscribe":
      return { mark: "closed" };
    case "later":
    case "away": {
      const day = until && /^\d{4}-\d{2}-\d{2}$/.test(until) && until > now.toISOString().slice(0, 10) ? until : new Date(now.getTime() + BACK_IN[outcome]! * 86_400_000).toISOString().slice(0, 10);
      return { mark: "snoozed", until: day };
    }
  }
}

const domainOf = (email: string) => email.slice(email.lastIndexOf("@") + 1).toLowerCase();
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};
/** Mail services anybody has an address at: their domain says nothing about who wrote. */
export const SHARED_MAIL: ReadonlySet<string> = new Set(["gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "hotmail.ch", "bluewin.ch", "gmx.ch", "gmx.net", "gmx.de", "yahoo.com", "icloud.com", "me.com", "sunrise.ch", "hispeed.ch", "protonmail.com", "proton.me", "web.de", "live.com", "msn.com", "aol.com", "gmx.com", "ymail.com", "hotmail.de", "outlook.de", "yahoo.de", "t-online.de", "pm.me", "tutanota.com"]);

/**
 * Who an answer is from, best first: every prospect whose address is in the
 * text; else whose domain an address in the text has; else whose
 * organisation or person is named in it. `own` are the sender's own domains,
 * which a quoted original carries and which say nothing.
 */
export function matchReply(text: string, views: readonly ProspectView[], own: readonly string[] = []): string[] {
  const emails = found(text).emails.map((e) => e.toLowerCase());
  const domains = new Set(emails.map(domainOf).filter((d) => !own.includes(d) && !SHARED_MAIL.has(d)));
  const open = views.filter((v) => v.state.stage !== "closed");
  const addressOf = (v: ProspectView) => [v.state.email, v.prospect.contact.email].filter((e): e is string => Boolean(e)).map((e) => e.toLowerCase());
  const byAddress = open.filter((v) => addressOf(v).some((e) => emails.includes(e)));
  if (byAddress.length) return byAddress.map((v) => v.prospect.id);
  const byDomain = open.filter((v) => [...addressOf(v).map(domainOf), ...v.prospect.signals.map((s) => hostOf(s.url))].some((d) => d && domains.has(d)));
  if (byDomain.length) return byDomain.map((v) => v.prospect.id);
  const folded = ` ${nameKey(text)} `;
  const named = (name: string | undefined) => {
    const k = name ? nameKey(name) : "";
    return k.length >= 4 && folded.includes(` ${k} `);
  };
  return open
    .filter((v) => named(v.prospect.organisation) || named(v.state.name) || named(v.prospect.contact.name))
    .sort((a, b) => Number(b.state.stage !== "new") - Number(a.state.stage !== "new"))
    .map((v) => v.prospect.id);
}

/** The subject the answer goes under: the pasted mail's own, as a reply. */
export function replySubject(text: string, fallback: string): string {
  const line = /^(?:betreff|subject|objet|oggetto)\s*:\s*(.+)$/im.exec(text)?.[1]?.trim();
  const subject = (line || fallback).slice(0, 180);
  return /^(re|aw|antw|r)\s*:/i.test(subject) ? subject : `Re: ${subject}`;
}

/** The address to answer: the first one in the text that is not the sender's own. */
export function replyAddress(text: string, own: readonly string[] = []): string | undefined {
  return found(text).emails.find((e) => !own.includes(domainOf(e)));
}
