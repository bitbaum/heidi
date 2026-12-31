"use client";

import { useState } from "react";
import { readingStore } from "@/lib/browser/reading-store";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { NO_READING_LOG, stateOf } from "@/lib/domain/reading/progress";
import { RowLink, RowList } from "../shared/rows";
import type { ShelfRow } from "./reading-kit";

/**
 * The shelf, as rows: easiest first, each with where it comes from, how long
 * it is and where this reader stands with it — new, read, or worth reading
 * again. The state is this browser's (`readingStore`), so the row says «Neu»
 * until storage has been read and never jumps to a state it then takes back.
 */
/** Rows before «show more»: two screens of a phone. */
const PAGE = 12;

export function ReadingList({ rows, base, t, more }: { rows: readonly ShelfRow[]; base: string; t: Dictionary["reading"]; /** «{count} weitere zeigen». */ more: string }) {
  const ready = useStorageReady();
  const log = useBrowserStore(readingStore) ?? NO_READING_LOG;
  const [now] = useState(() => new Date());
  const [limit, setLimit] = useState(PAGE);
  // Where every text comes from the same place, the heading's note says it once and sixty rows need not.
  const mixed = new Set(rows.map((row) => row.origin)).size > 1;
  return (
    <>
    <RowList ordered>
      {rows.slice(0, limit).map((row) => (
        <RowLink
          key={row.id}
          href={`${base}/${row.id}`}
          title={row.title}
          lang={row.lang}
          {...(mixed ? { body: row.origin } : {})}
          meta={`${row.facts} · ${t.state[ready ? stateOf(log, row.id, now) : "new"]}`}
        />
      ))}
    </RowList>
    {rows.length > limit && (
      <button
        type="button"
        onClick={() => setLimit(rows.length)}
        className="mt-6 min-h-11 rounded-control border border-border-strong px-5 text-base font-medium text-fg-primary hover:bg-surface-raised"
      >
        {fill(more, { count: String(rows.length - limit) })}
      </button>
    )}
    </>
  );
}
