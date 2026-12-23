/**
 * Where the pitch lives, so it is found in one place: the back office's
 * Investors page lists these for the people who run Heidi, and the investor room on
 * OrangeCat takes the deck from here (`investor-room.ts`).
 *
 * WHY HERE AND NOT ON /investors. The deck, the application draft and the
 * models are private pages of their owner until shared. A link on a public
 * page to a page its reader cannot open is a broken link, so `shared` says
 * which ones may leave the back office. Turn it on only after sharing the page.
 *
 * The numbers inside them are copied from `investors.ts`, the checked source;
 * when those change, the deck is updated from there, never the other way.
 */
export type PitchItem = {
  key: "deck" | "application" | "model" | "economics";
  url: string;
  /** Set once the page is shared with whoever will be sent the link. */
  shared: boolean;
};

export const PITCH: readonly PitchItem[] = [
  { key: "deck", url: "https://claude.ai/artifact/ScWmCChpQfHAjrasJcnKS8", shared: false },
  { key: "application", url: "https://claude.ai/artifact/2b1CAda9vUfvfY6qNDjDRx", shared: false },
  { key: "model", url: "https://claude.ai/artifact/5Eg9AnUnYKur4XoSHpjnHw", shared: false },
  { key: "economics", url: "https://claude.ai/artifact/68Qpn7qwwoLrBmqQfZXWBz", shared: false },
];

/** The deck, once it may be sent; null until then. */
export const sharedDeckUrl = (items: readonly PitchItem[] = PITCH): string | null =>
  items.find((item) => item.key === "deck" && item.shared)?.url ?? null;
