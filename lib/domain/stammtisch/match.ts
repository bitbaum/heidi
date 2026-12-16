import { INTERESTS, decodeInterests, type Interest } from "../../listening/interests.ts";
import { cleanName, readingLevel, type ProfileRecord } from "../profile/profile.ts";

/**
 * «Who here likes what I like?»: Stammtisch suggestions by shared interests
 * and level. Every rule about them is here; the store only reads rows.
 *
 * OPT-IN BOTH WAYS. Somebody with suggestions off sees nobody and is shown to
 * nobody: their row holds no interests, no level and no name
 * (`shareOf(false)`), and a candidate whose `meet` is off is dropped here as
 * well, so a stale row could not leak either.
 *
 * WHAT IS SHOWN OF A PERSON is the name or handle they chose and the
 * interests they share with the one asking. Never an account name, an
 * address or a picture; never an id the browser could look up. A person
 * without a handle is shown as «someone».
 *
 * BLOCKS, SUSPENSIONS AND THE ADULT CONFIRMATION are the store's to filter
 * (`meetPeople` in `store.ts`): a person either of the two blocked, somebody
 * suspended, or somebody who never confirmed they are an adult is never a
 * candidate.
 *
 * Pure: the caller hands in the asking person and the candidates.
 */
export const SUGGESTED_PEOPLE = 5;
export const SUGGESTED_TABLES = 3;

export type Share = { meet: boolean; interests: Interest[]; level: 1 | 2 | 3 | null; handle: string | null };

export const NOT_SHARED: Share = { meet: false, interests: [], level: null, handle: null };

/** What a person's switch and profile put on their row: everything while on, nothing while off. */
export function shareOf(meet: boolean, from: { interests?: unknown; level?: unknown; handle?: unknown } = {}): Share {
  if (!meet) return NOT_SHARED;
  const level = from.level === 1 || from.level === 2 || from.level === 3 ? from.level : null;
  return { meet: true, interests: decodeInterests(from.interests) ?? [], level, handle: cleanName(from.handle) };
}

/** What the profile sends when its switch or answers change (`/api/stammtisch/me`). */
export function shareFromProfile(record: Pick<ProfileRecord, "meet" | "interests" | "hears" | "name"> | null): Share {
  return shareOf(record?.meet === true, { interests: record?.interests ?? [], level: record?.hears ? readingLevel(record.hears) : null, handle: record?.name ?? null });
}

export type Candidate = Share & {
  /** Only to group people at the same table; never sent to the browser. */
  actorId: string;
  /** The open table of this course they sit at now, if any. */
  tableId: string | null;
};

export type SuggestedPerson = { handle: string | null; shared: Interest[]; level: 1 | 2 | 3 | null; atTable: boolean };
export type SuggestedTable = { id: string; shared: Interest[]; people: number };
export type Suggestions = {
  people: SuggestedPerson[];
  tables: SuggestedTable[];
  /** Per interest of the asking person: how many opted-in people share it, and how many of those sit at a table now. */
  counts: { interest: Interest; people: number; atTables: number }[];
};

export const NO_SUGGESTIONS: Suggestions = { people: [], tables: [], counts: [] };

const sharedWith = (me: readonly Interest[], them: readonly Interest[]) => INTERESTS.filter((i) => me.includes(i) && them.includes(i));

export function suggestionsFor(me: Share, candidates: readonly Candidate[]): Suggestions {
  if (!me.meet || me.interests.length === 0) return NO_SUGGESTIONS;
  const matched = candidates
    .filter((c) => c.meet)
    .map((c) => ({ c, shared: sharedWith(me.interests, c.interests), distance: me.level && c.level ? Math.abs(me.level - c.level) : 1 }))
    .filter((m) => m.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length || a.distance - b.distance || Number(b.c.tableId !== null) - Number(a.c.tableId !== null));

  const tables = new Map<string, { shared: Set<Interest>; people: number }>();
  for (const { c, shared } of matched) {
    if (!c.tableId) continue;
    const t = tables.get(c.tableId) ?? { shared: new Set<Interest>(), people: 0 };
    shared.forEach((i) => t.shared.add(i));
    t.people += 1;
    tables.set(c.tableId, t);
  }

  return {
    people: matched.slice(0, SUGGESTED_PEOPLE).map(({ c, shared }) => ({ handle: c.handle, shared, level: c.level, atTable: c.tableId !== null })),
    tables: [...tables.entries()]
      .map(([id, t]) => ({ id, shared: INTERESTS.filter((i) => t.shared.has(i)), people: t.people }))
      .sort((a, b) => b.shared.length - a.shared.length || b.people - a.people)
      .slice(0, SUGGESTED_TABLES),
    counts: INTERESTS.filter((i) => me.interests.includes(i))
      .map((interest) => {
        const with_ = matched.filter((m) => m.shared.includes(interest));
        return { interest, people: with_.length, atTables: with_.filter((m) => m.c.tableId !== null).length };
      })
      .filter((x) => x.people > 0),
  };
}

/**
 * TABLES BY TOPIC (I02): the suggestions grouped under each of the asking
 * person's interests, in the profile's order. A topic lists the tables where
 * somebody who shares it sits, and how many opted-in people share it. A topic
 * nobody else shares is still listed, with no tables: the page offers the
 * solo version with Heidi there, so no topic is a dead end.
 */
export type TopicTable = { interest: Interest; people: number; atTables: number; tables: SuggestedTable[] };

export function tablesByTopic(mine: readonly Interest[], got: Suggestions | null): TopicTable[] {
  return INTERESTS.filter((interest) => mine.includes(interest)).map((interest) => {
    const count = got?.counts.find((c) => c.interest === interest);
    return {
      interest,
      people: count?.people ?? 0,
      atTables: count?.atTables ?? 0,
      tables: (got?.tables ?? []).filter((table) => table.shared.includes(interest)),
    };
  });
}
