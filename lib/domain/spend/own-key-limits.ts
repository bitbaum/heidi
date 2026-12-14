/**
 * The numbers of a reader's own-key limit, with nothing server-side in them,
 * so the settings screen can read them too (`own-key.ts` has the why).
 */

/** What a reader's own key may spend through Heidi in thirty days when they never set a limit. */
export const DEFAULT_OWN_CAP_USD = 2;
/** The range a reader can set: below a cent nothing can be asked; above this is a paste accident. */
export const OWN_CAP_RANGE_USD = { min: 0.01, max: 500 } as const;
