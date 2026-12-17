"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { localeForTag, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ALL } from "@/lib/domain/practice/scope";
import { portrait, type sceneLookup, type WarmupRecord } from "@/lib/domain/warmup/run";
import { useDisplay } from "../course/use-display";
import { LanguageLink } from "../shell/language-link";
import { CloseLink, SessionLink } from "../session/links";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import { NextSituationMark } from "../situations/next-situation";
import type { SituationKit } from "../situations/situation-kit";
import { useNextSituation } from "../situations/use-situations";

/**
 * What the warm-up found: the situations that were followed, where starting
 * pays off, and, for a reader who followed the dialect lines, the offer of
 * the site in that variety. No grade; see `lib/domain/warmup/run.ts`.
 */
export function Result({
  record,
  sceneOf,
  t,
  situationsT,
  locale,
  again,
  finish,
  onDecline,
  onAccept,
  kit,
  keep,
}: {
  record: WarmupRecord;
  sceneOf: ReturnType<typeof sceneLookup>;
  t: Dictionary["warmup"];
  situationsT: Dictionary["situations"];
  locale: Locale;
  /** Another round: in place on the session screen, or a link to it from the page. */
  again: { onClick: () => void } | { href: string };
  /**
   * On the session screen, where the round was just played: the way out, and
   * the result is the full-screen ending (`shared/ending.tsx`). On the page,
   * where an earlier result is being read again, it is plain rows.
   */
  finish?: { href: string; label: string };
  /**
   * For a guest, the reason to make an account, at the moment there is
   * something to keep: this result lives in this browser only. Absent when
   * signed in, or when this deployment has no accounts.
   */
  keep?: { href: string; lead: string; label: string };
  onDecline: () => void;
  onAccept: () => void;
  /** What the hand-over to a situation is read from. */
  kit: SituationKit;
}) {
  const display = useDisplay();
  // The warm-up's one next step is a situation: the one it pointed at when
  // that is the learner's to do, else whatever is next for them (`next.ts`).
  const onward = useNextSituation(kit);
  const p = portrait(record.answers, sceneOf, kit.warmupLadder);
  const title = (scene: string) => situationsT.scenes[scene as keyof typeof situationsT.scenes]?.title ?? scene;
  // The interface written in the variety this course teaches, if there is one:
  // from the pack, so another course offers its own and not Zurich's.
  const own = localeForTag(display.tag);
  const offerDialect = p.readsDialect && own !== null && locale !== own && !record.dialect;

  const next = onward ? (
    <Link href={onward.href} className={ENDING_PRIMARY}>
      {kit.t.brief.start} →
    </Link>
  ) : (
    <SessionLink locale={locale} scope={ALL} className={ENDING_PRIMARY}>
      {t.practiceAll} →
    </SessionLink>
  );
  // Which situation, and why that one, named under the sentence.
  const where = onward ? <NextSituationMark title={onward.title} why={onward.next.why} t={kit.t} /> : null;

  const parts = (
    <>
      {p.followed.length > 0 && (
        <EndingPart title={t.followedTitle}>
          <ul className="flex flex-wrap gap-2">
            {p.followed.map((scene) => (
              <li key={scene}>
                <Link
                  href={`${href(locale, "situations")}/${scene}`}
                  className="inline-flex min-h-11 items-center rounded-control border border-border-subtle px-3 text-sm text-fg-primary hover:border-border-strong"
                >
                  ✓ {title(scene)}
                </Link>
              </li>
            ))}
          </ul>
          {p.betweenTheLines && <p className="mb-0 mt-4 max-w-measure text-base leading-relaxed text-fg-secondary">{t.betweenTheLines}</p>}
        </EndingPart>
      )}

      {offerDialect && own && (
        <EndingPart title={t.dialectTitle}>
          <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.dialectBody}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <LanguageLink
              language={own}
              href={href(own, "warmup")}
              hrefLang={own}
              onClick={onAccept}
              className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 font-medium text-fg-primary hover:bg-surface-raised"
            >
              {t.dialectYes}
            </LanguageLink>
            <button type="button" onClick={onDecline} className="inline-flex min-h-11 items-center px-3 text-fg-secondary underline-offset-4 hover:text-fg-primary hover:underline">
              {t.dialectNo}
            </button>
          </div>
        </EndingPart>
      )}

      {keep && (
        <Link href={keep.href} prefetch={false} className="flex max-w-measure flex-col gap-1 border-l-2 border-accent pl-4 text-base leading-relaxed text-fg-secondary hover:text-fg-primary" data-warmup-keep>
          <span className="min-w-0">{keep.lead}</span>
          <span className="font-medium text-fg-primary underline underline-offset-4">{keep.label} →</span>
        </Link>
      )}

      <div className="flex flex-wrap gap-x-6 gap-y-1">
        {"href" in again ? (
          <Link href={again.href} className={AGAIN}>
            {t.again}
          </Link>
        ) : (
          <button type="button" onClick={again.onClick} className={AGAIN}>
            {t.again}
          </button>
        )}
      </div>
    </>
  );

  const line = p.followed.length === 0 ? t.followedNone : p.startAt ? undefined : t.noMissTitle;

  if (finish) {
    return (
      <Ending
        title={t.resultTitle}
        line={line}
        mark={where}
        primary={next}
        secondary={
          <CloseLink href={finish.href} className={ENDING_QUIET}>
            {finish.label}
          </CloseLink>
        }
      >
        {parts}
      </Ending>
    );
  }

  return (
    <div className="flex max-w-measure flex-col gap-10">
      <div>
        <h2 className="subhead">{t.resultTitle}</h2>
        {line && <p className="mb-0 mt-3 text-base leading-relaxed text-fg-secondary">{line}</p>}
        {where && <div className="mt-6">{where}</div>}
        <div className="mt-6 flex">{next}</div>
      </div>
      {parts}
    </div>
  );
}

const AGAIN = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
