import { useMemo, useState } from "react";
import { useBrowserStore } from "@/lib/browser/store";
import { learnerOf, leanOf, type Lean, type LeanTable } from "@/lib/domain/practice/lean";
import { profileStore } from "../profile/profile-store";

/**
 * What this learner's rounds lean toward (`lean.ts`), from the course's
 * table (built on the server, `course/lean.ts`) and the profile in this
 * browser. Null with no table or nothing chosen.
 */
export function useLean(table: LeanTable | undefined): Lean | null {
  const record = useBrowserStore(profileStore);
  const [now] = useState(() => new Date());
  return useMemo(() => (table ? leanOf(table, learnerOf(record), now) : null), [table, record, now]);
}
