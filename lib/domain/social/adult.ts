/**
 * ONE ADULT GATE for every place a person meets strangers (X01): the
 * Stammtisch, groups and the exchange all read the same answer, a date of
 * birth that is 18 or older today plus the statement
 * (`stammtisch/store.ts` `adultNow`, the exchange's rule in `exchange/age.ts`).
 *
 * The seam a route asks, so a route test can replace it.
 */
export async function adultNowFor(actorId: string, now: number = Date.now()): Promise<boolean> {
  const [{ run }, { person, adultNow }] = await Promise.all([import("../../db/run.ts"), import("../stammtisch/store.ts")]);
  return adultNow(await person(run, actorId), now);
}
