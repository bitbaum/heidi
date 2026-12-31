import type { NearMissTables } from "../../variety/pack.ts";
import type { Glossary } from "../meaning/meaning.ts";
import { claimIn } from "../practice/claim-language.ts";
import { missSets, nearMisses } from "./near-miss.ts";
import type { FollowEntry, FollowItem, RunScene } from "./scene.ts";

/** A small stable number from a string, so the options keep their order from one visit to the next. */
function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/**
 * A guided run for a reader whose meanings are glosses: every wrong meaning
 * it made by turning the bridge sentence is made again in the reader's
 * language (`claim-language.ts` says why).
 *
 * The question keeps its id, so the ledger and the scene's progress are the
 * same in every language. A way of asking that cannot be put in the reader's
 * language is left out; a line left with none is asked as a claim, and where
 * even that cannot be put, its meaning is chosen among those of other lines of
 * the scene, which are all written in the reader's language. It is asked
 * something, because progress counts it (`outlineOf`), and never in a language
 * the reader did not choose.
 */
export function runSceneIn(scene: RunScene, glossary: Glossary | null, tables: NearMissTables | undefined): RunScene {
  if (!glossary) return scene;
  const has = (text: string) => Object.hasOwn(glossary, text);
  const follow = scene.follow.map((entry): FollowEntry => {
    let fair = true;
    const items = entry.items.map((item): FollowItem => {
      if (item.kind !== "verify") return item;
      const claim = claimIn(item, glossary, tables);
      if (!claim) fair = false;
      return claim ?? item;
    });
    const { pick, words, claim, ...rest } = entry;
    const line = scene.lines[entry.line]!;
    const picked = !pick || pick.options.every(has) ? pick : pickIn(line.bridge, `${scene.id}:${entry.line}`, glossary, tables);
    const asked = words?.filter((w) => w.optionsIn !== "bridge" || w.options.every(has));
    const next: FollowEntry = {
      ...rest,
      items,
      ...(asked && asked.length > 0 ? { words: asked } : {}),
      ...(picked ? { pick: picked } : {}),
      ...(claim === false || !fair ? { claim: false as const } : {}),
    };
    const askable = items.some((item) => item.kind !== "verify") || next.claim !== false || next.words || next.which || next.back || next.pick;
    if (askable) return next;
    // Its one way is gone. The claim, which the reader's language can state, is better than a line skipped.
    const { claim: _held, ...asClaim } = next;
    void _held;
    if (fair) return asClaim;
    const among = amongLines(scene, entry.line, glossary);
    return among ? { ...next, pick: among } : entry;
  });
  return { ...scene, follow };
}

/** What the line means, among what two other heard lines of the scene mean: the ones nearest to it in length. */
function amongLines(scene: RunScene, line: number, glossary: Glossary): FollowEntry["pick"] {
  const said = (text: string) => (Object.hasOwn(glossary, text) ? glossary[text]!.trim() : "");
  const truth = said(scene.lines[line]!.bridge);
  if (!truth) return undefined;
  const others = [...new Set(scene.lines.filter((l) => l.index !== line && l.direction === "hear").map((l) => said(l.bridge)))].filter((text) => text && text !== truth);
  const wrong = others.sort((a, b) => Math.abs(a.length - truth.length) - Math.abs(b.length - truth.length)).slice(0, 2);
  if (wrong.length < 2) return undefined;
  const options = [truth, ...wrong].sort((a, b) => hash(`${a}:${scene.id}:${line}`) - hash(`${b}:${scene.id}:${line}`));
  return { options, answer: options.indexOf(truth), own: true };
}

function pickIn(bridge: string, key: string, glossary: Glossary, tables: NearMissTables | undefined): FollowEntry["pick"] {
  const truth = Object.hasOwn(glossary, bridge) ? glossary[bridge]!.trim() : "";
  const wrong = truth ? missSets(truth, nearMisses(truth, key, tables, 6))[0] : undefined;
  if (!wrong || wrong.length < 2) return undefined;
  // ALL of them in the reader's language. The true one used to stay in the bridge's, for the screen to gloss, and the
  // screen glosses only when every option has one: the right answer stood in English among French ones (live, 2026-12-24).
  const options = [truth, ...wrong].sort((a, b) => hash(`${a}:${key}`) - hash(`${b}:${key}`));
  return { options, answer: options.indexOf(truth), own: true };
}
