/**
 * THE PRIMARY ACTION, AS A LINK OR A BUTTON, in one place: a page's one
 * call to action («Pilot anfragen», «Ask Heidi your own») and the smaller one
 * beside other content (a prompt in the chat, a share sheet). The same string
 * had been copied into a dozen pages and was starting to drift (min-h-11 on
 * one, px-5 on another). An exercise's bar has its own weights
 * (`exercises/actions.tsx`), and so does the end of a session
 * (`shared/ending.tsx`).
 */
export const CTA = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-semibold text-on-action hover:opacity-90";

/** The smaller primary action, inside a card, a prompt or a sheet. */
export const CTA_SMALL = "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-4 text-sm font-medium text-on-action hover:opacity-90 disabled:opacity-60";
