import { useEffect, useState } from "react";
import { TEST_SIZE } from "@/lib/domain/practice/mode";
import type { Outcome } from "@/lib/domain/practice/resume";
import { drawTest, forATest, restoreTest } from "@/lib/domain/practice/test-run";
import { seeded } from "@/lib/domain/practice/random";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { testStore } from "@/lib/browser/practice-stores";
import { readHistoryView } from "../sync/sync-stores";
import { commitAnswer } from "@/lib/browser/record-answer";

export type Given = { item: PracticeItem; outcome: Outcome; chose?: string };

/**
 * A test run's state and its clock.
 *
 * Mounted only after storage has been read (`TestSession`), so the first
 * render can restore a run left half way: a reload, a locked phone or a tab
 * the browser discarded used to throw away the whole run.
 *
 * WHEN THE TIME RUNS OUT, not how much is left — and the difference is a bug
 * avoided rather than a preference. Held as a countdown, the remaining
 * milliseconds are both read and written by the interval, so the interval is
 * torn down and rebuilt every second, and drifts. Held as a DEADLINE, the
 * interval only nudges a clock and the remaining time is derived; extending
 * the run is one addition; and a run restored after ten minutes away has ten
 * minutes fewer, which is what a clock means.
 */
export function useTestRun(items: readonly PracticeItem[], sessionKey: string) {
  const [back] = useState(() => restoreTest(testStore.read(), sessionKey, items, new Date()));
  const [run, setRun] = useState<readonly PracticeItem[] | null>(back?.run ?? null);
  const [given, setGiven] = useState<readonly Given[]>(() => (back ? back.given.map((g, i) => ({ item: back.run[i], outcome: g.outcome, chose: g.chose })) : []));
  const [deadline, setDeadline] = useState<number | null>(back?.deadline ?? null);
  const [now, setNow] = useState(() => Date.now());
  // The clock may have run out while the page was closed: the learner comes
  // back to their answers, as if it had run out in front of them.
  const [outOfTime, setOutOfTime] = useState(() => Boolean(back && back.deadline !== null && Date.now() >= back.deadline));

  const at = given.length;
  const total = Math.min(TEST_SIZE, items.length);
  const left = deadline === null ? null : Math.max(0, deadline - now);
  const done = run !== null && (outOfTime || at >= run.length);

  /** Draw the questions (`drawTest`: once, never redrawn) and start, with a clock or without. */
  const start = (minutes: number | null) => {
    // A new mix each time, what was just practised last (`forATest`).
    setRun(drawTest(forATest(items, seeded(Date.now()), readHistoryView()), TEST_SIZE));
    setGiven([]);
    setOutOfTime(false);
    setNow(Date.now());
    setDeadline(minutes === null ? null : Date.now() + minutes * 60_000);
  };

  /**
   * The clock, ticking once a second.
   *
   * IT ENDS THE RUN AND MARKS NOTHING. Reaching zero stops further questions
   * being offered and shows the answers to what was already done — the
   * unanswered ones are listed as unanswered rather than counted wrong. A
   * clock that turned silence into failure would be punishing somebody for
   * choosing to put a clock on it.
   */
  useEffect(() => {
    if (deadline === null || outOfTime) return;
    const tick = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= deadline) setOutOfTime(true);
    }, 1000);
    return () => window.clearInterval(tick);
  }, [deadline, outOfTime]);

  // Written after every answer, so closing the screen keeps the place. A
  // finished run is cleared: reopening means a new test, not the old list.
  useEffect(() => {
    if (run === null || done) {
      testStore.clear();
      return;
    }
    testStore.write({
      key: sessionKey,
      ids: run.map((i) => i.id),
      given: given.map((g) => ({ id: g.item.id, outcome: g.outcome, ...(g.chose === undefined ? {} : { chose: g.chose }) })),
      deadline,
      savedAt: new Date().toISOString(),
    });
  }, [run, given, deadline, done, sessionKey]);

  function record(id: string, outcome: Outcome, chose?: string, ms?: number) {
    const item = run?.[at];
    if (!item || item.id !== id) return;
    // A measured answer: it counts for the day and the answer's record, and
    // nothing else (`record.ts`, rules 4 and 5).
    commitAnswer({ item, outcome, first: true, kind: "measured", how: { given: chose, ms } });
    setGiven((g) => [...g, { item, outcome, chose }]);
  }

  return {
    run,
    at,
    given,
    total,
    left,
    done,
    outOfTime,
    start,
    record,
    /** Back to the start screen. */
    reset: () => setRun(null),
    extend: (minutes: number) => setDeadline((d) => (d ?? Date.now()) + minutes * 60_000),
  };
}
