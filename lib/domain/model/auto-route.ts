import { seeingLinks, type Link } from "@bitbaum/ai-kit";
import { speechChain } from "./speech.ts";

/**
 * WHAT «AUTO» DECIDES (AI03), as one function the screen's explanation and
 * the tests read. Three separate decisions, never one:
 *
 *   text     the chat chain for the person's tier, in its order, the
 *            reader's pick first (`chain.ts` `modelChain`, `preferred`);
 *   picture  the same chain narrowed to links that can read an image
 *            (ai-kit `seeingLinks`: declared blind is skipped, unclassified is
 *            tried). None left: the chat says it cannot read the picture
 *            rather than let a blind model answer about nothing
 *            (`respond.ts`, `NoVisionLinkError` → `blind`);
 *   speech   a different chain altogether: transcription models
 *            (`speech.ts`), never the chat's, because the capabilities differ.
 *
 * The task's INTENT (translate or talk) is the reader's switch, not part of
 * this: Auto never changes what is asked, only who answers it.
 */
export type TurnKind = "text" | "picture" | "speech";

export function linksFor(kind: TurnKind, chatChain: readonly Link[], speech: () => Link[] = speechChain): Link[] {
  if (kind === "speech") return speech();
  if (kind === "picture") return seeingLinks([...chatChain]);
  return [...chatChain];
}
