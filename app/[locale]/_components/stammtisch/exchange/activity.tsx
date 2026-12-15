"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { cardAt, explained, orderLanguages, otherRole, roleById, steps, type Activity } from "@/lib/domain/exchange/activity";

type T = Dictionary["stammtisch"]["exchange"]["activity"];

const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const CHOICE = "inline-flex min-h-11 min-w-0 items-center justify-center rounded-control border px-4 text-sm font-medium";
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

/**
 * One authored pair activity (`domain/exchange/activity.ts`), played by one of
 * the two people on their own screen: which language first (an explicit
 * choice, switchable at any step), which role, the card for this round, and
 * the plan that swaps the roles and goes through both languages. The partner
 * opens the same activity and takes the other role; the invitation says which.
 *
 * Started from a partner conversation (`languages` are the pair's, and the
 * invitation goes into the box) or from a lesson (no partner yet: the way to
 * one, and the way to rehearse alone).
 *
 * The cards are authored in German and English, like a lesson's role play,
 * and read in the explanation language; the pair speaks the language they
 * agreed on.
 */
export function PairActivity({
  t,
  locale,
  activity,
  languages,
  languageName,
  onInvite,
  partnerHref,
}: {
  t: T;
  locale: Locale;
  activity: Activity;
  /** The pair's practice languages; empty from a lesson. */
  languages: readonly string[];
  languageName: (code: string) => string;
  onInvite?: (text: string) => void;
  partnerHref?: string;
}) {
  const [first, setFirst] = useState<string | null>(languages[0] ?? null);
  const [start, setStart] = useState(activity.roles[0].id);
  const [at, setAt] = useState(0);
  const lang = locale === "de" || locale === "gsw" ? "de" : "en";
  const plan = steps(activity, orderLanguages(languages, first), start);
  const step = plan[Math.min(at, plan.length - 1)]!;
  const mine = roleById(activity, step.role);
  const theirs = otherRole(activity, step.role);
  const finished = at >= plan.length;
  const rounds = activity.rounds.length;

  function choose(language: string) {
    // Switching language keeps the round and the role; the chosen one is now the language of this round.
    setFirst(language);
    setAt((now) => now % rounds);
  }

  return (
    <div className="flex min-w-0 flex-col gap-3" data-pair-activity={activity.id}>
      <p lang={lang} className="mb-0 text-base leading-relaxed text-fg-secondary">{explained(activity.brief, locale)}</p>

      {languages.length > 1 && (
        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" data-pair-languages>
          <legend className="mb-2 text-sm font-medium text-fg-primary">{t.languageFirst}</legend>
          <div className="flex min-w-0 flex-wrap gap-2">
            {orderLanguages(languages, null).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={step.language === code}
                onClick={() => choose(code)}
                className={`${CHOICE} ${step.language === code ? "border-action bg-action text-on-action" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`}
              >
                {languageName(code)}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" data-pair-roles>
        <legend className="mb-2 text-sm font-medium text-fg-primary">{t.myRole}</legend>
        <div className="flex min-w-0 flex-wrap gap-2">
          {activity.roles.map((role) => (
            <button
              key={role.id}
              type="button"
              lang={lang}
              aria-pressed={step.role === role.id}
              onClick={() => setStart(step.role === role.id ? start : otherRole(activity, start).id)}
              className={`${CHOICE} ${step.role === role.id ? "border-action bg-action text-on-action" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`}
            >
              {explained(role.name, locale)}
            </button>
          ))}
        </div>
        <p className="mb-0 text-sm text-fg-secondary">{fill(t.partnerRole, { role: explained(theirs.name, locale) })}</p>
      </fieldset>

      {finished ? (
        <p role="status" className="mb-0 font-medium text-fg-primary" data-pair-done>{t.done}</p>
      ) : (
        <div className="flex min-w-0 flex-col gap-2 rounded-card border border-border-subtle p-4" data-pair-step={at}>
          <p className="mb-0 text-sm font-medium text-fg-muted" aria-live="polite">
            {step.language
              ? fill(t.step, { round: String(at + 1), rounds: String(plan.length), language: languageName(step.language) })
              : fill(t.stepAlone, { round: String(at + 1), rounds: String(plan.length) })}
          </p>
          <p className="mb-0 text-sm font-medium text-fg-primary">{t.objective}</p>
          <p lang={lang} className="mb-0 leading-relaxed text-fg-secondary">{explained(mine.objective, locale)}</p>
          <p className="mb-0 text-sm font-medium text-fg-primary">{t.card}</p>
          <p lang={lang} className="mb-0 leading-relaxed text-fg-primary" data-pair-card>{explained(cardAt(activity, step), locale)}</p>
        </div>
      )}

      <div className="flex min-w-0 flex-wrap gap-2">
        {!finished && <button type="button" className={QUIET} onClick={() => setAt(at + 1)} data-pair-next>{at + 1 < plan.length ? t.next : t.finish}</button>}
        {!finished && <button type="button" className={QUIET} onClick={() => setStart(otherRole(activity, start).id)} data-pair-swap>{t.swap}</button>}
        {at > 0 && <button type="button" className={QUIET} onClick={() => setAt(0)}>{t.again}</button>}
        {onInvite && !finished && (
          <button
            type="button"
            className={QUIET}
            data-pair-invite
            onClick={() =>
              onInvite(
                fill(step.language ? t.invitation : t.invitationAlone, {
                  title: explained(activity.title, locale),
                  mine: explained(mine.name, locale),
                  theirs: explained(theirs.name, locale),
                  language: step.language ? languageName(step.language) : "",
                  open: t.open,
                }),
              )
            }
          >
            {t.invite}
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-wrap gap-x-4">
        {partnerHref && <Link href={partnerHref} className={LINK}>{t.partner}</Link>}
        {activity.solo && <Link href={href(locale, `situations/${activity.solo.situation}/run`)} className={LINK} data-pair-solo>{t.solo}</Link>}
      </div>
    </div>
  );
}

/** The activities on offer, as a list to open one from; then the one that is open. */
export function ActivityPicker({
  t,
  locale,
  activities,
  initial,
  languages,
  languageName,
  onInvite,
}: {
  t: T;
  locale: Locale;
  activities: readonly Activity[];
  initial: string | null;
  languages: readonly string[];
  languageName: (code: string) => string;
  onInvite?: (text: string) => void;
}) {
  const [open, setOpen] = useState<string | null>(initial && activities.some((a) => a.id === initial) ? initial : activities.length === 1 ? activities[0]!.id : null);
  const lang = locale === "de" || locale === "gsw" ? "de" : "en";
  const chosen = activities.find((a) => a.id === open);
  if (activities.length === 0) return <p className="mb-0 text-fg-secondary">{t.none}</p>;
  if (chosen) {
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <p lang={lang} className="mb-0 font-heading text-lg font-semibold text-fg-primary">{explained(chosen.title, locale)}</p>
        <PairActivity key={chosen.id} t={t} locale={locale} activity={chosen} languages={languages} languageName={languageName} onInvite={onInvite} />
        {activities.length > 1 && <button type="button" className={LINK} onClick={() => setOpen(null)}>{t.all}</button>}
      </div>
    );
  }
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
      {activities.map((a) => (
        <li key={a.id} className="flex min-w-0 flex-col gap-1 py-3">
          <button type="button" lang={lang} className={`${LINK} text-left`} onClick={() => setOpen(a.id)}>{explained(a.title, locale)}</button>
          <p lang={lang} className="mb-0 text-sm text-fg-secondary">{explained(a.brief, locale)}</p>
        </li>
      ))}
    </ul>
  );
}
