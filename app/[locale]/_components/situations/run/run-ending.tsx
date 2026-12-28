"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import type { RunEnding as Ended } from "@/lib/domain/situations/run";
import { useDisplay } from "../../course/use-display";
import { CloseLink } from "../../session/links";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../../shared/ending";
import { Meaning } from "../../shared/meaning";
import { NextSituationMark } from "../next-situation";
import { RolePlayLink, SceneFlow, startHref } from "../scene-flow";
import type { SituationKit } from "../situation-kit";

/** The hand-over from a finished situation to the same moment as a text to read. */
export type ReadingHandover = { href: string; kicker: string; body: string; facts: string };

/** The hand-over from a finished situation to a round on its questions with someone else (G01). */
export type PlayHandover = { href: string; kicker: string; body: string };

/** The way back to the lesson a run was opened from, at its test (`lessons/lesson-flow.tsx`). */
export type LessonHandover = { href: string; label: string };

/**
 * The end of a run, in the shape every sitting ends in (`shared/ending.tsx`).
 *
 * THE SENTENCE IS ABOUT THE SITUATION: «Du bist 7 von 8 Sätzen gefolgt» — a
 * count of lines of this moment, never a mark of the person (§8). Under it,
 * what was built and said, and when these lines come back.
 *
 * ONE NEXT STEP. While this situation has a part still ahead, it is that
 * part — «Weiter mit Teil 2» — before any other situation: what was begun is
 * finished first. After the last part it is another situation, named with its
 * reason (`nextSituation`). The quiet second is the same situation with Heidi in
 * the other role, or the list where there is no role play. The lines that were
 * missed are under the fold, each with its German: worth a second look, and
 * nothing more is asked of them here. Under them, when the shelf has a text
 * from this same situation, the way to read it (`reading`).
 *
 * OPENED FROM A LESSON (`lesson`), the next step is that lesson's test: the
 * practice was its third step, and going on to another situation left the
 * lesson untested and the path where it was. A part still ahead is the quiet
 * second then.
 */
export function RunEnding({
  kit,
  scene,
  ended,
  title,
  nextTitle,
  t,
  locale,
  closeHref,
  reading,
  play,
  lesson,
  backLabel,
  onNextPart,
}: {
  kit: SituationKit;
  /** This situation's id. */
  scene: string;
  ended: Ended;
  /** This situation's name. */
  title: string;
  /** The next situation's name, when there is one. */
  nextTitle?: string;
  t: Dictionary["situationRun"];
  locale: Locale;
  closeHref: string;
  /** The text to read from this same situation, when the shelf has one (`/reading`). */
  reading?: ReadingHandover;
  /** «Play together»: a challenge or a live round on this situation, when it has enough questions. */
  play?: PlayHandover;
  /** The lesson this run was opened from: its test is the next step. */
  lesson?: LessonHandover;
  /** The page this was tried from waits for them: the button goes back there. */
  backLabel?: string;
  /** Starts the named part of this situation, counted from 0. */
  onNextPart: (part: number) => void;
}) {
  const display = useDisplay();
  const e = t.ending;
  const base = href(locale, "situations");
  const facts = [
    // A word met again in a new sentence: the knowledge carried over (`RunEnding.transfer`).
    ended.transfer.of > 0 && fill(e.transfer, { right: String(ended.transfer.right), of: String(ended.transfer.of) }),
    ended.built.of > 0 && fill(e.built, { right: String(ended.built.right), of: String(ended.built.of) }),
    ended.spoken > 0 && fill(e.spoken, { n: String(ended.spoken) }),
  ].filter(Boolean);
  const several = ended.parts > 1;
  const partWords = (part: number) => fill(t.brief.part, { n: String(part + 1), of: String(ended.parts) });
  const onward = ended.nextPart;

  return (
    <Ending
      kicker={several ? `${title} · ${partWords(ended.part)}` : title}
      title={ended.of > 0 ? fill(e.followed, { x: String(ended.followed), y: String(ended.of) }) : e.title}
      line={
        <>
          {facts.join(" · ")}
          {facts.length > 0 && ended.comeBack && ". "}
          {ended.comeBack && plural(e.comeBack, ended.comeBack.days, locale, { n: String(ended.comeBack.days) })}
        </>
      }
      // From a lesson the button says what is next (its test); another situation's name would contradict it.
      mark={lesson || backLabel ? undefined : onward !== null ? <p className="mb-0 max-w-measure text-base text-fg-secondary">{fill(e.partLeft, { n: String(onward + 1), of: String(ended.parts) })}</p> : ended.next && nextTitle ? <NextSituationMark title={nextTitle} why={ended.next.why} t={t} /> : <p className="mb-0 max-w-measure text-base text-fg-secondary">{e.nextNone}</p>}
      primary={
        backLabel ? (
          <CloseLink href={closeHref} className={ENDING_PRIMARY}>
            {backLabel}
          </CloseLink>
        ) : lesson ? (
          <Link href={lesson.href} className={ENDING_PRIMARY} data-run-to-lesson>
            {lesson.label} →
          </Link>
        ) : onward !== null ? (
          <button type="button" onClick={() => onNextPart(onward)} className={ENDING_PRIMARY}>
            {fill(e.nextPart, { n: String(onward + 1) })}
          </button>
        ) : ended.next && nextTitle ? (
          <Link href={startHref(kit, ended.next.scene)} className={ENDING_PRIMARY}>
            {t.brief.start} →
          </Link>
        ) : (
          <CloseLink href={closeHref} className={ENDING_PRIMARY}>
            {e.toList}
          </CloseLink>
        )
      }
      secondary={
        (lesson || backLabel) && onward !== null ? (
          <button type="button" onClick={() => onNextPart(onward)} className={ENDING_QUIET}>
            {fill(e.nextPart, { n: String(onward + 1) })}
          </button>
        ) : onward === null && kit.rolePlays.includes(scene) ? (
          // The last part is done: say it yourself, now, while the lines are fresh. The list is the cross.
          <RolePlayLink kit={kit} scene={scene} className={ENDING_QUIET} />
        ) : onward !== null || (ended.next && nextTitle) ? (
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
                <p lang={display.tag} dir={display.dir} className="mb-0 wrap-anywhere font-heading text-lg font-semibold leading-snug tracking-display text-dialect">
                  {line.said}
                </p>
                <p lang={display.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-base leading-snug text-fg-secondary">
                  <Meaning text={line.german} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </EndingPart>
      <SceneFlow kit={kit} scene={scene} done="run" />
      {reading && (
        <EndingPart title={reading.kicker}>
          <Link href={reading.href} data-reading-handover className="group flex min-h-14 items-center gap-4">
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{reading.body}</span>
              <span className="mt-1 block text-sm text-fg-secondary">{reading.facts}</span>
            </span>
            <span aria-hidden="true" className="shrink-0 text-xl text-fg-muted group-hover:text-fg-primary">
              →
            </span>
          </Link>
        </EndingPart>
      )}
      {play && (
        <EndingPart title={play.kicker}>
          <Link href={play.href} data-play-handover className="group flex min-h-14 items-center gap-4">
            <span className="min-w-0 flex-1 text-base leading-relaxed text-fg-primary">{play.body}</span>
            <span aria-hidden="true" className="shrink-0 text-xl text-fg-muted group-hover:text-fg-primary">
              →
            </span>
          </Link>
        </EndingPart>
      )}
    </Ending>
  );
}
