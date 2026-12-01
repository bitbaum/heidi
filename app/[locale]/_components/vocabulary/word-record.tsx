"use client";

import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { useStatsView } from "../sync/sync-stores";

/**
 * The learner's own record of one word, on the word's page: «7 Mal gesehen,
 * 5 richtig, 2 Mal getippt · zuletzt falsch: «Rechnig»».
 *
 * From this browser's answers and, with sync on, the other devices' (`stats.ts`,
 * keyed by `word:<target>` like the sitting's subjects). Nothing before the
 * first answer: a row of zeros on every word is not information.
 */
export function WordRecord({ target, t, locale }: { target: string; t: Dictionary["vocabulary"]["history"]; locale: Locale }) {
  const stats = useStatsView();
  const stat = stats[`word:${target}`];
  if (!stat || stat.seen === 0) return null;
  const parts = [plural(t.seen, stat.seen, locale), plural(t.right, stat.right, locale)];
  if (stat.typed > 0) parts.push(plural(t.typed, stat.typed, locale));
  return (
    <p className="mt-2 text-sm text-fg-secondary" data-word-record>
      {parts.join(", ")}
      {stat.miss && (
        <>
          {" · "}
          {/* No `lang`: a wrong answer may be a German meaning or a Zurich word. */}
          {fill(t.lastWrong, { gave: stat.miss.gave })}
        </>
      )}
    </p>
  );
}
