"use client";

import type { PlayItem } from "@/lib/domain/play/questions";
import { chosenIndex } from "@/lib/domain/play/questions";
import { VIEWS } from "../exercises/registry";
import { useExerciseWords } from "../exercises/words";

/**
 * One question to play together, drawn by the same view a test uses.
 *
 * ONE SHAPE PER KIND: a «which form» question in a challenge looks exactly
 * like it does in a test, because it is the same component, asked with
 * `reveal="later"`: tap an option, the view reports it, and says nothing. The
 * marking is the server's.
 *
 * NOT `QuestionCard`, for one reason: the card lays the options out afresh
 * each time it is shown, and here every player must see them in the SAME
 * order (`laidOut`, on the server). So this frames the question the way the
 * card does (the «what is asked» line, then the view) and leaves the layout
 * as it came.
 *
 * `inert` for the host's screen: the question is shown to the room, and
 * nobody answers it there.
 */
export function PlayQuestion({ item, onChoose, inert = false }: { item: PlayItem; onChoose?: (index: number) => void; inert?: boolean }) {
  const { t } = useExerciseWords();
  const View = VIEWS[item.kind];
  const ask =
    item.kind === "meaning" && item.relation
      ? t.ask[item.relation]
      : item.kind === "pair"
      ? item.variety === "target"
        ? t.ask.pairTarget
        : t.ask.pairBridge
      : item.kind === "meaning" && item.said === item.focus
        ? t.ask.meaningAlone
        : t.ask[item.kind];

  return (
    <div data-question inert={inert || undefined}>
      <p className="mb-0 text-sm font-medium leading-snug text-fg-secondary">{ask}</p>
      <View
        key={item.id}
        item={item}
        reveal="later"
        onAnswer={(_outcome, chose) => onChoose?.(chosenIndex(item, chose, { yes: t.verifyYes, no: t.verifyNo }))}
        onRecall={() => {
          /* Nothing played together is a card. */
        }}
      />
    </div>
  );
}
