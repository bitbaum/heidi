"use client";

import { useState } from "react";
import { readingStore } from "@/lib/browser/reading-store";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { NO_READING_LOG, stateOf } from "@/lib/domain/reading/progress";
import { RowLink, RowList } from "../shared/rows";
import type { ShelfRow } from "./reading-kit";

/**
 * The shelf, as rows: easiest first, each with where it comes from, how long
 * it is and where this reader stands with it — new, read, or worth reading
 * again. The state is this browser's (`readingStore`), so the row says «Neu»
 * until storage has been read and never jumps to a state it then takes back.
 */
export function ReadingList({ rows, base, t }: { rows: readonly ShelfRow[]; base: string; t: Dictionary["reading"] }) {
  const ready = useStorageReady();
  const log = useBrowserStore(readingStore) ?? NO_READING_LOG;
  const [now] = useState(() => new Date());
  return (
    <RowList ordered>
      {rows.map((row) => (
        <RowLink
          key={row.id}
          href={`${base}/${row.id}`}
          title={row.title}
          lang={row.lang}
          body={row.origin}
          meta={`${row.facts} · ${t.state[ready ? stateOf(log, row.id, now) : "new"]}`}
        />
      ))}
    </RowList>
  );
}
