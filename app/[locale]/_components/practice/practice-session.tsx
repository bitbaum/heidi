"use client";

import type { Dictionary } from "@/lib/i18n";
import { useState } from "react";
import { wayFor } from "@/lib/domain/practice/ladder";
import { readStatsView } from "../sync/sync-stores";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { sessionSize, type Mode } from "@/lib/domain/practice/mode";
import { profileStore } from "../profile/profile-store";
import type { Catalog } from "@/lib/domain/practice/round";
import type { Scope } from "@/lib/domain/practice/scope";
import { sittingProgress } from "@/lib/domain/practice/session";
import { rightRun } from "@/lib/domain/practice/sitting-run";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { Momentum } from "../exercises/chrome";
import { QuestionCard } from "../exercises/question-card";
import { AskedWay } from "../exercises/asked-way";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { SessionFrame } from "../session/frame";
import { LevelRow } from "../session/level-row";
import { Summary } from "../session/summary";
import { UsedUp } from "../session/used-up";
import { useSaved } from "../vocabulary/use-saved";
import type { SituationKit } from "../situations/situation-kit";
import { useSitting } from "./use-sitting";
import { NailSummary } from "./nail-summary";
import { nailProgress } from "@/lib/domain/practice/nail";
import type { Goal } from "@/lib/domain/practice/sitting";
import type { Order } from "@/lib/domain/practice/order";
import { whyText } from "@/lib/domain/practice/why";
import type { LeanTable } from "@/lib/domain/practice/lean";

/**
 * A practice sitting, on the session screen (`session/frame.tsx`) — the first
 * place in this product where the learner is asked eight things in a row.
 *
 * WHY THE PACK'S ITEMS ARRIVE AS A PROP.
 *
 * They are generated on the server, from the pack, and handed down. The
 * alternative — importing `VARIETY` here — would ship every rule's prose and
 * every grammar topic's explanation to the browser to build eight questions
 * out of them. The learner's own words go the other way and never leave the
 * browser at all: `recallItems` runs on this side, on what is in storage, and
 * `orderSession` puts the two halves in one order.
 *
 * WHERE THE REST IS. The sitting's state and what an answer does to it are
 * `use-sitting.ts`; the rules it calls are in `lib/domain/practice/`. This
 * file draws.
 */

// One empty list for every sitting without one: a fresh `[]` default would be
// a new dependency each render and rebuild the session under the learner.
const NOTHING: readonly string[] = [];
const NO_ITEMS: readonly PracticeItem[] = [];

type SittingProps = {

  /** The learner's kept words, already read from storage. */
  saved: ReturnType<typeof useSaved>;
  /**
   * What the pack can ask, generated on the server — already NARROWED to the
   * scope, if there is one. The filtering happens up there because that is
   * where the items and the URL both are, and because a component that took a
   * scope would have to be told what the scope means.
   */
  packItems: readonly PracticeItem[];
  /** The words every exercise under this sitting reads (`exercises/words.tsx`). */
  words: ExerciseWords;
  sessionT: Dictionary["session"];
  /** For the end of the sitting: the day just earned, and the week. */
  streakT: Dictionary["streak"];
  /** Where closing the screen goes. */
  closeHref: string;
  /** What this sitting is, and its choices (`session/settings.tsx`). */
  about?: React.ReactNode;
  /** Which sitting this is, for picking it up again — see `resume.ts`. */
  sessionKey: string;
  /**
   * Which answering style this sitting is for.
   *
   * IT REACHES HERE BECAUSE OF THE ONE POOL THE SERVER CANNOT FILTER. The
   * page narrows `packItems` by mode before sending them, but a learner's own
   * kept words never go through the server at all — they are turned into
   * items on this side, from storage. Without this, choosing "tapping" would
   * still deal out reveal-and-self-mark cards from the learner's own words,
   * which is precisely the "I asked for no typing and got a text box"
   * complaint in its other form.
   */
  mode: Mode;
  /**
   * Whether the learner's own kept words join this sitting.
   *
   * False for a scoped session. See `scope.ts`: a session opened from one
   * grammar topic that quietly mixed in four unrelated words somebody kept
   * last week is not a session about that topic, it is the general drill
   * wearing the topic's name.
   */
  includeSaved?: boolean;
  /** Words this sitting promised to ask, each at least once. See `planSession`. */
  cover?: readonly string[];
  /** What the sitting is about — compared with the learner's own situations, below. */
  scope: Scope;
  /**
   * The questions NEXT to the scope (`adjacentPool`), already narrowed to the
   * mode. Used only when this sitting IS the learner's chosen situations: a
   * sitting opened from one scene's page promised that scene.
   */
  beyondItems?: readonly PracticeItem[];
  /** Each word's other questions, for the ladder (`ladder.ts`). */
  ladderItems?: readonly PracticeItem[];
  /** What the course holds, for "how far through" at the end. */
  catalog: Catalog;
  /** The three level names. */
  levels: Dictionary["progressBy"]["levels"];
  /** The scope's name and the way to everything — absent when the sitting is everything. */
  scopeLabel?: string;
  widenHref?: string;
  /** For the ending's hand-over to a situation (`session/summary.tsx`). */
  kit: SituationKit;
  /** A round, or «Nail it» (`nail.ts`). */
  goal?: Goal;
  /** Shuffled, or hardest first (`order.ts`). */
  order?: Order;
  /** «Started fresh because …» (`learning.resume`, L05). */
  freshT?: Dictionary["learning"]["resume"];
  /** What a free round may lean toward, for this course (`course/lean.ts`). */
  leanTable?: LeanTable;
};

export function PracticeSession(props: Omit<SittingProps, "saved">) {
  const saved = useSaved();
  // Once storage has been read, and not before: a sitting planned on an empty
  // word list would leave out every word that was actually due. Until then,
  // nothing rather than a flash of the signed-out shape at somebody who has
  // forty words waiting. `Sitting` mounts on the read and plans as it mounts.
  if (!saved.ready) return <SessionFrame t={props.sessionT} closeHref={props.closeHref} about={props.about} />;
  return (
    <ExerciseWordsProvider {...props.words}>
      <Sitting {...props} saved={saved} />
    </ExerciseWordsProvider>
  );
}

function Sitting({
  saved,
  packItems,
  words,
  sessionT,
  streakT,
  closeHref,
  about,
  sessionKey,
  mode,
  includeSaved = true,
  cover = NOTHING,
  scope,
  beyondItems = NO_ITEMS,
  ladderItems = NO_ITEMS,
  catalog,
  levels,
  scopeLabel,
  widenHref,
  kit,
  goal = "round",
  order = "shuffled",
  freshT,
  leanTable,
}: SittingProps) {
  const { t, locale } = words;
  const sitting = useSitting({ saved, packItems, beyondItems, ladderItems, sessionKey, mode, includeSaved, cover, scope, goal, order, t: t.fresh, levels, scopeName: scopeLabel, leanTable });
  const { session, at, outcomes, plan, item } = sitting;

  // The planned total stays put; a requeued miss is counted beside it.
  const stand = sittingProgress(session.map((i) => i.id), at);
  const progress = item ? fill(t.progress, { n: String(stand.n), total: String(stand.total) }) : undefined;
  const repeats = stand.repeats > 0 ? plural(t.repeats, stand.repeats, locale) : undefined;
  // «Nail it» counts what is known, not where the queue is: «12 von 20 sitzen».
  const drill = plan.nail ? nailProgress(plan.nail, outcomes, plan.once === true) : null;
  const bar = drill
    ? { n: drill.nailed, done: drill.nailed, total: drill.total, label: fill(t.nail.progress, { n: String(drill.nailed), total: String(drill.total) }), note: t.nail.nailed }
    : { n: stand.n, done: stand.done, total: stand.total, label: [progress, repeats].filter(Boolean).join(", "), note: repeats };

  return (
    <SessionFrame
      t={sessionT}
      closeHref={closeHref}
      about={about}
      progress={item ? bar : undefined}
      scrollKey={item ? `${at}:${item.id}` : "done"}
      bleed={!item}
    >
      {!item && session.length === 0 ? (
        <UsedUp t={t} sessionT={sessionT} scopeLabel={scopeLabel} widenHref={widenHref} closeHref={closeHref} onAgain={() => sitting.build("fill")} />
      ) : !item && plan.nail ? (
        <NailSummary
          kit={kit}
          scope={scope}
          t={t.nail}
          sessionT={sessionT}
          targets={plan.nail}
          outcomes={outcomes}
          once={plan.once === true}
          pool={new Map([...packItems, ...ladderItems].map((i) => [i.id, i]))}
          closeHref={closeHref}
          onRestart={() => sitting.build()}
        />
      ) : !item ? (
        <Summary
          t={t}
          sessionT={sessionT}
          streakT={streakT}
          levels={levels}
          outcomes={outcomes}
          session={session}
          plan={plan}
          size={sessionSize(mode, profileStore.read()?.sessionLength)}
          catalog={catalog}
          groupNames={words.vocabularyT.groups}
          scope={scope}
          scopeLabel={scopeLabel}
          widenHref={widenHref}
          locale={locale}
          closeHref={closeHref}
          onRestart={() => sitting.build()}
          onDifficulty={sitting.setDifficulty}
          kit={kit}
        />
      ) : (
        <>
          {/* Said, not hidden. A question the learner already answered arriving
              again with no explanation reads as a bug; saying it is the second
              attempt is also the honest reason the total just went up by one. */}
          {/* A sitting left half way that could not be picked up says why (L05). */}
          {freshT && sitting.freshWhy && at === 0 && (
            <p className="mb-4 max-w-measure text-sm leading-relaxed text-fg-secondary" data-fresh-why={sitting.freshWhy}>
              {freshT[sitting.freshWhy]}
            </p>
          )}
          {/* «Why this round»: what it holds and why, counted from the plan that seated it (`why.ts`). */}
          {sitting.why && !drill && at === 0 && (
            <p className="mb-4 max-w-measure text-sm leading-relaxed text-fg-secondary" data-round-why>
              {whyText(sitting.why, t.roundWhy, locale)}
            </p>
          )}
          {sitting.isRepeat && !drill && <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.secondTry}</p>}
          {drill && at === 0 && (
            <p className="mb-4 max-w-measure text-sm leading-relaxed text-fg-muted" data-nail-rule>
              {plan.once
                ? fill(t.nail.mix, { n: String(drill.total) })
                : plan.unknown !== undefined && plan.unknown > drill.total
                ? `${fill(t.nail.capped, { n: String(drill.total), total: String(plan.unknown) })} ${t.nail.rule}`
                : t.nail.rule}
            </p>
          )}

          {/* Keyed on the item so every answer starts a genuinely new card:
              without it, React keeps the previous question's revealed state and
              the next one arrives already answered. */}
          {/* No switch above the question (G, 2026-12-06): Heidi picks the
              way from the learner's record (`ladder.ts`), keyed on the seat so
              it is read once, when the question arrives. */}
          <Momentum.Provider value={rightRun(outcomes)}>
            <Asked key={`${at}:${item.id}`} item={item} written={sitting.askWritten}>
              <QuestionCard key={item.id} item={item} reveal="now" onAnswer={sitting.record} onRecall={sitting.recordRecall} />
            </Asked>
          </Momentum.Provider>

          {!drill && <LevelRow
            t={t.fresh}
            notice={sitting.notice}
            canEasier={sitting.canStep(-1)}
            canHarder={sitting.canStep(1)}
            onStep={sitting.stepLevel}
            onUndo={sitting.undoLevel}
          />}
          {/* A fresh mix opens with questions answered by choosing. «Too easy?» asks the ones still ahead in
              their written form, which is where Hard is (`nail.ts`, `harderAhead`); one tap takes it back. */}
          {drill && plan.once && (sitting.canHarderMix || sitting.notice) && (
            <LevelRow t={t.fresh} notice={sitting.notice} canEasier={false} canHarder={sitting.canHarderMix} onStep={sitting.stepMixHarder} onUndo={sitting.undoMixHarder} />
          )}
        </>
      )}
    </SessionFrame>
  );
}

/**
 * The way this question is answered, read once from the learner's record as
 * it arrives (`wayFor`): answering writes the record, and the way must not
 * change under the answer.
 */
function Asked({ item, written = false, children }: { item: PracticeItem; /** «Too easy?» in a mix: asked written, whatever the record says. */ written?: boolean; children: React.ReactNode }) {
  const [way] = useState(() => wayFor(item, readStatsView(), written));
  return <AskedWay.Provider value={way}>{children}</AskedWay.Provider>;
}
