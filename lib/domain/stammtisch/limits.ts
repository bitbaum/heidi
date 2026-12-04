/**
 * The two lengths a screen has to know, in a file with no imports: the
 * browser reads them from here and never pulls in the model client that
 * `mediate.ts` needs.
 */

/** The longest message a table takes. A chat line, not a letter. */
export const MAX_MESSAGE = 400;

/** The longest topic somebody may name themselves. */
export const OWN_TOPIC_MAX = 60;
