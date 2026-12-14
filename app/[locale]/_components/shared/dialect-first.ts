"use client";

import { createBrowserStore, useBrowserStore } from "@/lib/browser/store";

/**
 * Whether meanings are shown at once or after one tap.
 *
 * WHY. Asked by the owner on 2026-12-14: after an answer, the panel showed
 * «ächli — ein bisschen» straight away, which pulls a learner out of Swiss
 * German the moment they are in it. Now the Swiss German comes first (the
 * word, its forms, an example sentence, the scenes it is said in) and the
 * meaning waits behind one tap. A learner who wants it at once says so once,
 * and that is remembered in this browser.
 */
type Pref = { always: boolean };

const store = createBrowserStore<Pref>("heidi.meaning.first.v1", (raw) => {
  try {
    const parsed = JSON.parse(raw) as Partial<Pref> | null;
    return { always: parsed?.always === true };
  } catch {
    return null;
  }
});

export function useAlwaysMeaning(): { always: boolean; setAlways: (on: boolean) => void } {
  const pref = useBrowserStore(store);
  return { always: pref?.always === true, setAlways: (on) => store.write({ always: on }) };
}
