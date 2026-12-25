import type { NearMissTables } from "../../variety/pack.ts";
import type { Glossary } from "../meaning/meaning.ts";
import { nearMisses } from "../situations/near-miss.ts";
import { givesItselfAway } from "./kinds/build.ts";
import type { VerifyItem } from "./types.ts";

/**
 * «Stimmt das?» in the reader's own language.
 *
 * A false claim is the line's meaning with one thing turned, made from the
 * BRIDGE sentence, so no gloss set can hold it: on a page with glosses every
 * true claim stood in the reader's language and every false one in the
 * bridge's, and the language alone was the answer (found 2026-12-24, English
 * readers of the Zurich course). Here the turn is made in the gloss itself,
 * with the tables of the gloss's language (`near-miss-tables.ts`).
 *
 * Null where that cannot be done: no gloss, no tables, or no fair turn. True
 * claims are refused with the false ones where there are no tables, because
 * a question that is always true asks nothing.
 */
export function claimIn(item: VerifyItem, glossary: Glossary, tables: NearMissTables | undefined): VerifyItem | null {
  const own = (text: string) => (Object.hasOwn(glossary, text) ? glossary[text]!.trim() : "");
  const truth = own(item.truth);
  if (!truth || !tables) return null;
  if (item.correct || own(item.meaning)) return item;
  return falseClaim(item, truth, tables);
}

/** The claim made false, in the language of `truth`; null where no turn is fair. */
function falseClaim(item: VerifyItem, truth: string, tables: NearMissTables): VerifyItem | null {
  const meaning = nearMisses(truth, item.id, tables, 4).find((made) => !givesItselfAway(truth, made));
  return meaning ? { ...item, meaning, correct: false } : null;
}

/**
 * Every claim of a pool in the reader's language, with AS MANY FALSE ONES AS
 * THE POOL HAD: a turn the bridge sentence allows and the gloss does not
 * would leave nearly only true ones, and «yes» would be the way to pass.
 * The true claims that can be turned make up for them, in the pool's order,
 * and where too few can (Russian declines, so its tables are short), true
 * ones are left out, evenly over the pool, until the shares are the pool's.
 */
export function claimsIn(items: readonly VerifyItem[], glossary: Glossary, tables: NearMissTables | undefined): Map<string, VerifyItem> {
  const out = new Map<string, VerifyItem>();
  if (!tables) return out;
  let owed = 0;
  for (const item of items) {
    const claim = claimIn(item, glossary, tables);
    if (claim) out.set(item.id, claim);
    else if (!item.correct) owed += 1;
  }
  for (const [id, item] of out) {
    if (owed === 0) break;
    const made = item.correct ? falseClaim(item, glossary[item.truth]!.trim(), tables) : null;
    if (!made) continue;
    out.set(id, made);
    owed -= 1;
  }
  if (owed > 0) thinTrue(out, items);
  return out;
}

function thinTrue(claims: Map<string, VerifyItem>, pool: readonly VerifyItem[]): void {
  const wrong = pool.filter((item) => !item.correct).length;
  const truths = [...claims].filter(([, item]) => item.correct).map(([id]) => id);
  const keep = Math.round(((claims.size - truths.length) * (pool.length - wrong)) / wrong);
  // The n-th stays where the running share passes a whole number, so what goes is spread over the pool.
  truths.forEach((id, n) => {
    if (keep < truths.length && Math.floor(((n + 1) * keep) / truths.length) === Math.floor((n * keep) / truths.length)) claims.delete(id);
  });
}
