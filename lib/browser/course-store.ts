/**
 * A browser store whose value belongs to a course.
 *
 * The same interface as `createBrowserStore`, so a component that reads the
 * learner model does not know it is one course's model out of several. What
 * differs is underneath: the stored record names every course it holds
 * (`lib/course/stored.ts`), and a value stored before courses existed is read
 * as the default course's without being rewritten.
 */

import { DEFAULT_COURSE, type Course } from "../course/registry.ts";
import { currentCourse } from "../course/current.ts";
import {
  COURSE_STORES,
  readStored,
  valueFor,
  withCourse,
  withoutCourse,
  type ByCourse,
  type CourseStoreName,
} from "../course/stored.ts";
import type { BrowserStore, Decode } from "./store.ts";

/** The storage calls this needs. `window.localStorage` in a browser; a map in a test. */
export type KeyValue = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const browserStorage = (): KeyValue => window.localStorage;

function safe<T>(read: () => T, otherwise: T): T {
  try {
    return read();
  } catch {
    // Private mode, blocked site data or a full quota: the feature failing is
    // acceptable and the page crashing is not (see `store.ts`).
    return otherwise;
  }
}

export function createCourseStore<T>(
  name: CourseStoreName,
  decode: Decode<T>,
  course: Course = currentCourse(),
  storage: () => KeyValue = browserStorage,
): BrowserStore<T> {
  const { key, legacy }: { key: string; legacy?: string } = COURSE_STORES[name];
  const listeners = new Set<() => void>();
  const announce = () => {
    for (const l of listeners) l();
  };

  // Cached on BOTH raw strings: unchanged storage returns the same reference,
  // which `useSyncExternalStore` requires.
  let cachedCurrent: string | null = null;
  let cachedLegacy: string | null = null;
  let cached: ByCourse<T> = readStored(null, null, decode);
  let cachedValue: T | null = null;

  function stored(): ByCourse<T> {
    const current = safe(() => storage().getItem(key), null);
    const before = legacy ? safe(() => storage().getItem(legacy), null) : null;
    if (current !== cachedCurrent || before !== cachedLegacy) {
      cachedCurrent = current;
      cachedLegacy = before;
      cached = readStored(current, before, decode);
      cachedValue = valueFor(cached, course.id);
    }
    return cached;
  }

  function getSnapshot(): T | null {
    stored();
    return cachedValue;
  }

  return {
    read: () => (typeof window === "undefined" && storage === browserStorage ? null : getSnapshot()),
    getSnapshot,
    write(value: T) {
      const next = withCourse(stored(), course.id, value);
      safe(() => storage().setItem(key, JSON.stringify(next)), undefined);
      announce();
    },
    clear() {
      const next = withoutCourse(stored(), course.id);
      safe(() => {
        if (Object.keys(next.courses).length === 0) storage().removeItem(key);
        else storage().setItem(key, JSON.stringify(next));
        // The value from before courses IS the default course's. Left in
        // place it would come back the moment the envelope was gone.
        if (legacy && course.id === DEFAULT_COURSE.id) storage().removeItem(legacy);
      }, undefined);
      announce();
    },
    subscribe(onChange: () => void) {
      listeners.add(onChange);
      window.addEventListener("storage", onChange);
      return () => {
        listeners.delete(onChange);
        window.removeEventListener("storage", onChange);
      };
    },
  };
}
