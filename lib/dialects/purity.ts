import type { AtlasData } from "./atlas-types.ts";
import { spellings, spoken } from "./grid.ts";

/**
 * The guard against mixed dialects: a course that teaches one area must not
 * put another area's word into a learner's mouth.
 *
 * HOW. The atlas says, per map, which forms each area's places gave. A form is
 * FOREIGN to the course's area when, on some map, at least half of another
 * area's places gave it and, on every map, fewer than one in twenty of the home
 * area's places did. Every target-language sentence of the course is cut into
 * words and each word is compared, spoken, with those forms.
 *
 * WHAT IT CANNOT KNOW. The comparison is by sound, not by meaning. «Sie» the
 * polite pronoun sounds like «sie», one of Central Switzerland's words for
 * «jeweils»; «dir» the dative is not Bernese «Dir» the polite address. So a
 * hit is a question, not a verdict, and every hit the course keeps is written
 * down in its exceptions with the reason — a homograph, decided here, or a
 * form waiting for a native reviewer. A NEW hit fails the test: nobody can add
 * a sentence with a foreign-looking word without somebody looking at it.
 *
 * It knows no area-specific word: run it with another `home` and the same
 * atlas guards a Bernese or a Valais course against Zurich forms.
 */

export type Foreign = { area: string; map: string; title: string };

export function foreignForms(atlas: AtlasData, home: string, { within = 0.5, rare = 0.05 } = {}): Map<string, Foreign[]> {
  const homeSays = new Set<string>();
  for (const m of atlas.words) {
    const c = m.areas[home];
    if (!c) continue;
    for (const [form, n] of c.forms) if (n / c.places >= rare) for (const s of spellings(form)) homeSays.add(spoken(s));
  }
  const out = new Map<string, Foreign[]>();
  for (const m of atlas.words) {
    // Fragment maps («-li», «[ei]») ask for a part of a word, not a word.
    if (/[-[]/.test(m.title) || !m.areas[home]) continue;
    for (const [area, c] of Object.entries(m.areas)) {
      if (area === home) continue;
      for (const [form, n] of c.forms) {
        if (n / c.places < within) continue;
        for (const s of spellings(form)) {
          if (/\s/.test(s)) continue;
          const k = spoken(s);
          if (k.length < 2 || homeSays.has(k)) continue;
          const list = out.get(k) ?? [];
          if (!list.some((f) => f.map === m.id && f.area === area)) list.push({ area, map: m.id, title: m.title });
          out.set(k, list);
        }
      }
    }
  }
  return out;
}

/**
 * Every target-language string, with where it sits: a `target`, and a drill's
 * `gap` and `decoys` — a wrong option in another area's form would teach that
 * form as plausible, which is the mixing this guards against.
 */
export const TARGET_KEYS = ["target", "gap", "decoys"] as const;

export function targetTexts(root: unknown, path = ""): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [];
  const seen = new Set<unknown>();
  const walk = (o: unknown, at: string) => {
    if (!o || typeof o !== "object" || seen.has(o)) return;
    seen.add(o);
    for (const [k, v] of Object.entries(o)) {
      const here = at ? `${at}.${k}` : k;
      const ours = (TARGET_KEYS as readonly string[]).includes(k);
      if (ours && typeof v === "string") out.push({ path: here, text: v });
      else if (ours && Array.isArray(v) && v.every((x) => typeof x === "string")) v.forEach((x, i) => out.push({ path: `${here}.${i}`, text: x }));
      else walk(v, here);
    }
  };
  walk(root, path);
  return out;
}

export type Hit = { token: string; spoken: string; path: string; text: string; foreign: readonly Foreign[] };

export function scan(texts: readonly { path: string; text: string }[], foreign: ReadonlyMap<string, readonly Foreign[]>): Hit[] {
  const hits: Hit[] = [];
  for (const { path, text } of texts) {
    for (const token of text.split(/[^\p{L}]+/u)) {
      if (!token) continue;
      const k = spoken(token);
      const f = foreign.get(k);
      if (f) hits.push({ token, spoken: k, path, text, foreign: f });
    }
  }
  return hits;
}

/**
 * A foreign-looking form the course keeps, and why.
 *
 * `homograph`  the word in our sentences means something else; settled.
 * `review`     the word is meant, and the atlas gives the home area another
 *              form. Open until a native speaker of the home area decides,
 *              and listed on the review page as such.
 */
export type PurityException = {
  spoken: string;
  map: string;
  kind: "homograph" | "review";
  why: string;
};
