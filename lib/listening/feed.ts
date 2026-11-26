import type { ListeningSource } from "./sources.ts";

/**
 * Whether a row has a feed of episodes Heidi can watch: a podcast or a
 * YouTube channel, not a film or a station. The one rule behind «Folgen» on a
 * row, the suggestions on the channels page and what can be suggested for an
 * interest. Its own file, types only, because a row is drawn in the browser
 * too and must not bring the register with it.
 */
export function hasFeed(source: Pick<ListeningSource, "medium" | "linkKind">): boolean {
  return (source.medium === "podcast" || source.medium === "youtube") && source.linkKind === "play";
}
