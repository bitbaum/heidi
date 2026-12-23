import type { PhotoId } from "@/lib/config/photos";
import { Actions } from "../exercises/actions";
import { ScenePhoto } from "./scene";

/**
 * The end of a sitting, as a moment: one place, one sentence about what the
 * learner just did, one next step and a quiet way out.
 *
 * ONE SHAPE FOR EVERY ENDING. Practice ended in a grey box of five ruled
 * sections, the warm-up in three boxes and the test in a list under a section
 * heading — three screens for the same event, none of which looked like
 * anything had been finished. Each flow keeps its own next-step logic and
 * hands it in; what the screen looks like is decided here.
 *
 * The first screen is the moment and nothing else: the photograph fills it,
 * the sentence stands at its foot, in the theme's ink on a veil of the
 * theme's page colour (`scene-ink`, `scene-foot`),
 * and the two actions are in the bar under the thumb (`Actions`). What a
 * learner may want to read afterwards — the new words, the ones to see again,
 * the answers of a test — is `children`, on the plain page under the fold.
 *
 * Inside `SessionFrame` this needs the frame's `bleed`, so the picture reaches
 * the edges of the screen. The picture is atmosphere and carries no `alt`:
 * the sentence says what happened, and the credit is on the Impressum with
 * every other photograph's.
 */
export function Ending({
  light = "matterhornDusk",
  dark = "matterhornNight",
  kicker,
  title,
  line,
  mark,
  primary,
  secondary,
  children,
}: {
  light?: PhotoId;
  dark?: PhotoId;
  kicker?: string;
  /** The one sentence: what the learner just did. */
  title: string;
  /** One quieter line under it — the count, the time, what comes back. */
  line?: React.ReactNode;
  /** Something small above the sentence: the week's cells landing. */
  mark?: React.ReactNode;
  /** The one next step. Use `ENDING_PRIMARY`. */
  primary: React.ReactNode;
  /** The quiet way out. Use `ENDING_QUIET`. */
  secondary?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div data-ending>
      <section className="scene-ink relative isolate flex min-h-[calc(var(--app-height,100dvh)-5.5rem)] items-end supports-[height:1cqh]:min-h-[100cqh] overflow-hidden">
        <ScenePhoto light={light} dark={dark} alt={null} position="50% 30%" />
        <div className="scene-foot relative w-full pb-8 pt-32 sm:pb-10">
        <div className="scene-rise mx-auto w-full max-w-2xl px-5 sm:px-6">
          {kicker && <p className="kicker mb-3">{kicker}</p>}
          <h2 className="headline max-w-[14ch] text-hero">{title}</h2>
          {line && <p className="mb-0 mt-4 max-w-measure text-lead leading-relaxed text-fg-secondary">{line}</p>}
          {mark && <div className="mt-6">{mark}</div>}
        </div>
        </div>
      </section>
      {children && <div className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-5 pb-10 pt-4 sm:px-6">{children}</div>}
      <Actions>
        {primary}
        {secondary}
      </Actions>
    </div>
  );
}

/** One part of what lies under an ending: a small label and its rows. */
export function EndingPart({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="kicker mb-3 border-b border-border-subtle pb-3">{title}</p>
      {children}
    </section>
  );
}

export const ENDING_PRIMARY =
  "inline-flex min-h-14 min-w-[56%] flex-1 items-center justify-center rounded-control bg-action px-4 text-center text-lg font-semibold text-on-action hover:opacity-90 sm:flex-none sm:min-w-64 sm:px-6";
export const ENDING_QUIET =
  "inline-flex min-h-14 min-w-0 items-center justify-center rounded-control px-2 max-[350px]:w-full text-center text-base font-medium text-fg-secondary sm:px-4 underline-offset-4 hover:text-fg-primary hover:underline";
