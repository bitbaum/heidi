"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import type { RunEnding as Ended } from "@/lib/domain/situations/run";
import { DISPLAY } from "@/lib/variety/display";
import { CloseLink } from "../../session/links";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../../shared/ending";
import { Meaning } from "../../shared/meaning";
import { NextSituationMark } from "../next-situation";

/**
 * The end of a run, in the shape every sitting ends in (`shared/ending.tsx`).
 *
 * THE SENTENCE IS ABOUT THE SITUATION: «Du bist 7 von 8 Sätzen gefolgt» — a
 * count of lines of this moment, never a mark of the person (§8). Under it,
 * what was built and said, and when these lines come back.
 *
 * ONE NEXT STEP, AND IT IS ANOTHER SITUATION, named with its reason
 * (`nextSituation`). The quiet second goes to the list. The lines that were
 * missed are under the fold, each with its German: worth a second look, and
 * nothing more is asked of them here.
 */
export function RunEnding({
  ended,
  title,
  nextTitle,
  t,
  locale,
  closeHref,
}: {
  ended: Ended;
  /** This situation's name. */
  title: string;
  /** The next situation's name, when there is one. */
  nextTitle?: string;
  t: Dictionary["situationRun"];
  locale: Locale;
  closeHref: string;
}) {
  const e = t.ending;
  const base = href(locale, "situations");
  const facts = [
    ended.built.of > 0 && fill(e.built, { right: String(ended.built.right), of: String(ended.built.of) }),
    ended.spoken > 0 && fill(e.spoken, { n: String(ended.spoken) }),
  ].filter(Boolean);

  return (
    <Ending
      kicker={title}
      title={ended.of > 0 ? fill(e.followed, { x: String(ended.followed), y: String(ended.of) }) : e.title}
      line={
        <>
          {facts.join(" · ")}
          {facts.length > 0 && ended.comeBack && " "}
          {ended.comeBack && plural(e.comeBack, ended.comeBack.days, locale, { n: String(ended.comeBack.days) })}
        </>
      }
      mark={ended.next && nextTitle ? <NextSituationMark title={nextTitle} why={ended.next.why} t={t} /> : <p className="mb-0 max-w-measure text-base text-fg-secondary">{e.nextNone}</p>}
      primary={
        ended.next && nextTitle ? (
          <Link href={`${base}/${ended.next.scene}`} className={ENDING_PRIMARY}>
            {t.brief.start} →
          </Link>
        ) : (
          <CloseLink href={closeHref} className={ENDING_PRIMARY}>
            {e.toList}
          </CloseLink>
        )
      }
      secondary={
        ended.next && nextTitle ? (
          <Link href={base} className={ENDING_QUIET}>
            {e.toList}
          </Link>
        ) : undefined
      }
    >
      <EndingPart title={ended.revisit.length > 0 ? e.revisit : e.revisitNone}>
        {ended.revisit.length > 0 && (
          <ul className="flex flex-col gap-4">
            {ended.revisit.map((line) => (
              <li key={line.line} className="min-w-0">
                <p lang={DISPLAY.tag} className="mb-0 wrap-anywhere font-heading text-lg font-semibold leading-snug tracking-display text-dialect">
                  {line.said}
                </p>
                <p lang={DISPLAY.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-base leading-snug text-fg-secondary">
                  <Meaning text={line.german} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </EndingPart>
    </Ending>
  );
}
