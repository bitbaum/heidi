"use client";

import { useState } from "react";
import { invitation } from "@/lib/domain/review/invite";
import { CopyText } from "./copy-text";

/** What the server hands over, per recipient language: the message and the topics' names in it. */
export type InviteLanguage = {
  locale: string;
  /** The language's own name. */
  name: string;
  template: string;
  /** The message for Heidi's own wording (`interfaceReview.invitation`). */
  interfaceTemplate: string;
  topicLine: string;
  topicNames: Readonly<Record<string, string>>;
};

export type InviteWords = {
  title: string;
  lead: string;
  language: string;
  topic: string;
  anyTopic: string;
  code: string;
  codeNote: string;
  message: string;
  what: string;
  whatLines: string;
  whatInterface: string;
  topicOnlyLines: string;
};

const FIELD = "min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";

/**
 * Invite someone: three choices and one message to copy.
 *
 * The owner picks the recipient's language and, if they like, a topic; the
 * message is in that language, the link opens the review page in it, and it
 * promises only what the page keeps (one tap per line, no account, stop any
 * time, the count shown up front). Nothing is sent from here: the owner sends
 * it themselves, from wherever they talk to that person.
 */
export function InviteBuilder({
  site,
  languages,
  topics,
  defaultLocale,
  words,
  copyWords,
}: {
  site: string;
  languages: readonly InviteLanguage[];
  /** Situation domain ids, in the order to offer them. */
  topics: readonly string[];
  defaultLocale: string;
  words: InviteWords;
  copyWords: { copy: string; copied: string };
}) {
  const [locale, setLocale] = useState(languages.some((l) => l.locale === defaultLocale) ? defaultLocale : languages[0]!.locale);
  const [kind, setKind] = useState<"lines" | "interface">("lines");
  const [topic, setTopic] = useState("");
  const [via, setVia] = useState("");
  const language = languages.find((l) => l.locale === locale) ?? languages[0]!;
  const made = invitation({
    site,
    kind,
    locale: language.locale,
    via,
    topic: topic || undefined,
    template: kind === "interface" ? language.interfaceTemplate : language.template,
    topicLine: language.topicLine,
    topicName: topic ? language.topicNames[topic] : undefined,
  });

  return (
    <div className="mt-6 rounded-control border border-border-strong p-5" data-owner-invite>
      <h3 className="m-0 text-base font-semibold text-fg-primary">{words.title}</h3>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.lead}</p>
      <fieldset className="mt-4 flex flex-col gap-2">
        <legend className="text-sm font-medium text-fg-primary">{words.what}</legend>
        {(["lines", "interface"] as const).map((k) => (
          <label key={k} className="flex min-h-11 items-center gap-3 text-sm text-fg-primary">
            <input type="radio" name="invite-kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="h-5 w-5" />
            {k === "lines" ? words.whatLines : words.whatInterface}
          </label>
        ))}
      </fieldset>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1 text-sm font-medium text-fg-primary">
          {words.language}
          <select value={locale} onChange={(event) => setLocale(event.target.value)} className={FIELD}>
            {languages.map((l) => (
              <option key={l.locale} value={l.locale}>{l.name}</option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm font-medium text-fg-primary">
          {words.topic}
          <select value={kind === "interface" ? "" : topic} disabled={kind === "interface"} onChange={(event) => setTopic(event.target.value)} className={`${FIELD} disabled:opacity-50`}>
            <option value="">{words.anyTopic}</option>
            {topics.map((id) => (
              <option key={id} value={id}>{language.topicNames[id] ?? id}</option>
            ))}
          </select>
          {kind === "interface" && <span className="text-xs font-normal text-fg-muted">{words.topicOnlyLines}</span>}
        </label>
      </div>
      <label className="mt-4 flex min-w-0 flex-col gap-1 text-sm font-medium text-fg-primary">
        {words.code}
        <input value={via} onChange={(event) => setVia(event.target.value)} placeholder="link" autoComplete="off" spellCheck={false} className={FIELD} />
        <span className="text-xs font-normal leading-relaxed text-fg-muted">{words.codeNote}</span>
      </label>
      <p className="mb-0 mt-4 text-sm font-medium text-fg-primary">{words.message}</p>
      <div lang={language.locale}>
        <CopyText text={made.text} words={copyWords} />
      </div>
    </div>
  );
}
