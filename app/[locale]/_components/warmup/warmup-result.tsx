"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { localeForTag, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ALL } from "@/lib/domain/practice/scope";
import { portrait, type sceneLookup, type WarmupRecord } from "@/lib/domain/warmup/run";
import { DISPLAY } from "@/lib/variety/display";
import { LanguageLink } from "../shell/language-link";
import { SessionLink } from "../session/links";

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
  onDecline,
  onAccept,
}: {
  record: WarmupRecord;
  sceneOf: ReturnType<typeof sceneLookup>;
  t: Dictionary["warmup"];
  situationsT: Dictionary["situations"];
  locale: Locale;
  /** Another round: in place on the session screen, or a link to it from the page. */
  again: { onClick: () => void } | { href: string };
  onDecline: () => void;
  onAccept: () => void;
}) {
  const p = portrait(record.answers, sceneOf);
  const title = (scene: string) => situationsT.scenes[scene as keyof typeof situationsT.scenes]?.title ?? scene;
  // The interface written in the variety this course teaches, if there is one:
  // from the pack, so another course offers its own and not Zurich's.
  const own = localeForTag(DISPLAY.tag);
  const offerDialect = p.readsDialect && own !== null && locale !== own && !record.dialect;

  return (
    <div className="max-w-measure">
      <div className="rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
        <h2 className="font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{t.resultTitle}</h2>

        {p.followed.length > 0 ? (
          <>
            <p className="mt-4 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.followedTitle}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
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
          </>
        ) : (
          <p className="mt-3 text-base leading-relaxed text-fg-secondary">{t.followedNone}</p>
        )}
        {p.betweenTheLines && <p className="mt-4 text-base leading-relaxed text-fg-secondary">{t.betweenTheLines}</p>}
      </div>

      {offerDialect && own && (
        <div className="mt-4 rounded-control border border-accent bg-surface-raised p-5 sm:p-6">
          <p className="font-heading text-xl font-semibold tracking-display text-fg-primary">{t.dialectTitle}</p>
          <p className="mt-2 text-base leading-relaxed text-fg-secondary">{t.dialectBody}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <LanguageLink
              language={own}
              href={href(own, "warmup")}
              hrefLang={own}
              onClick={onAccept}
              className="inline-flex min-h-11 items-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90"
            >
              {t.dialectYes}
            </LanguageLink>
            <button
              type="button"
              onClick={onDecline}
              className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-fg-primary hover:bg-surface-page"
            >
              {t.dialectNo}
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 rounded-control border border-border-subtle p-5 sm:p-6">
        {p.startAt ? (
          <>
            <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.startTitle}</p>
            <p className="mt-1 font-heading text-xl font-semibold tracking-display text-fg-primary">{title(p.startAt)}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <SessionLink
                locale={locale}
                scope={{ kind: "scene", id: p.startAt }}
                className="inline-flex min-h-11 items-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90"
              >
                {t.startPractice} →
              </SessionLink>
              <Link
                href={`${href(locale, "situations")}/${p.startAt}`}
                className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-fg-primary hover:bg-surface-raised"
              >
                {t.startScene}
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="font-heading text-xl font-semibold tracking-display text-fg-primary">{t.noMissTitle}</p>
            <p className="mt-2 text-base leading-relaxed text-fg-secondary">{t.noMissBody}</p>
            <SessionLink
              locale={locale}
              scope={ALL}
              className="mt-4 inline-flex min-h-11 items-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90"
            >
              {t.practiceAll} →
            </SessionLink>
          </>
        )}
      </div>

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
  );
}

const AGAIN = "mt-4 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";
