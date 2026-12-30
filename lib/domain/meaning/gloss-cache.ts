import type { Glossary } from "./meaning.ts";

/** A glossary belongs to both a course and an interface language. */
export function createGlossCache(load: (course: string, locale: string) => Promise<Glossary | null>) {
  const loaded = new Map<string, Glossary>();
  const loading = new Set<string>();
  const failed = new Set<string>();
  const listeners = new Set<() => void>();
  const key = (course: string, locale: string) => JSON.stringify([course, locale]);
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    get(course: string, locale: string | null): Glossary | null {
      return locale ? (loaded.get(key(course, locale)) ?? null) : null;
    },
    pending(course: string, locale: string | null): boolean {
      if (!locale) return false;
      const id = key(course, locale);
      return !loaded.has(id) && !failed.has(id);
    },
    ensure(course: string, locale: string): void {
      const id = key(course, locale);
      if (loaded.has(id) || loading.has(id)) return;
      const retry = failed.delete(id);
      loading.add(id);
      if (retry) for (const listener of listeners) listener();
      void load(course, locale)
        .then((value) => { if (value) loaded.set(id, value); else failed.add(id); })
        .catch(() => { failed.add(id); })
        .finally(() => {
          loading.delete(id);
          for (const listener of listeners) listener();
        });
    },
  };
}
