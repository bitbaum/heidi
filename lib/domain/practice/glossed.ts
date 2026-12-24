import type { Glossary } from "../meaning/meaning.ts";
import type { NearMissTables } from "../../variety/pack.ts";
import { claimsIn } from "./claim-language.ts";
import type { PracticeItem, VerifyItem } from "./types.ts";

/**
 * The meanings an item shows in the BRIDGE language (Standard German): the
 * strings `<Meaning>` turns into the reader's own language.
 *
 * WHY THIS EXISTS (DHE-21). On a page with glosses the reader's language is
 * what is shown (`effectiveBridgeLevel`). An item with a meaning that has no
 * gloss would show its German instead, silently — a third language on a
 * screen that has two. So the session drops such an item (`glossedOnly`)
 * rather than falling back, and a gloss added later brings the item back.
 *
 * A «Stimmt das?» is not here: its false meaning is made, not written, and is
 * made again in the reader's language (`claim-language.ts`).
 *
 * Only the kinds that print a bridge-language MEANING are listed; the others
 * show only Zurich German or numbers.
 */
export function bridgeTextsOf(item: PracticeItem): string[] {
  switch (item.kind) {
    case "article":
    case "form":
    case "cloze":
    case "pick":
      return [item.bridge];
    case "match":
      return [...item.bridges];
    case "auxiliary":
      return item.verbs.map((v) => v.bridge);
    case "build":
    case "translate":
      return [item.prompt];
    case "card":
      return [item.direction === "recognise" ? item.answer : item.prompt];
    case "meaning":
      return [...(item.optionsIn === "bridge" ? item.options : []), ...(item.german ? [item.german] : [])];
    // Every option and the prompt are German in a Zurich course: a reader
    // whose page has glosses meets it only once each is glossed (and a
    // German reader, with no glossary, always).
    case "register":
    case "convention":
      return [...(item.optionsIn === "bridge" ? item.options : []), ...(item.german && item.optionsIn === "bridge" ? [item.german] : [])];
    default:
      return [];
  }
}

/** Whether every meaning the item prints has a gloss. Items with none to print always pass. */
export function isGlossed(item: PracticeItem, glossary: Glossary): boolean {
  return bridgeTextsOf(item).every((text) => Object.hasOwn(glossary, text) && glossary[text]!.trim() !== "");
}

/**
 * The items a reader of this glossary can be asked without a German fallback.
 * Null glossary: nothing to filter by. `tables` are those of the glossary's
 * language (`nearMissTablesFor`).
 */
export function glossedOnly<T extends PracticeItem>(items: readonly T[], glossary: Glossary | null, tables?: NearMissTables): T[] {
  if (!glossary) return [...items];
  const claims = claimsIn((items as readonly PracticeItem[]).filter((item): item is VerifyItem => item.kind === "verify"), glossary, tables);
  const has = (text: string) => Object.hasOwn(glossary, text) && glossary[text]!.trim() !== "";
  return items
    .filter((item) => isGlossed(item, glossary))
    .flatMap((item) => (item.kind === "verify" ? ((claims.get(item.id) ?? []) as T | T[]) : item))
    // A matching board's extra meanings are shown in the same language as the
    // rest: one without a gloss is left out, the board itself stays.
    .map((item) => (item.kind === "match" && item.decoys ? { ...item, decoys: item.decoys.filter(has) } : item));
}
