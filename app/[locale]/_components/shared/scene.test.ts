import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * The words on a scene stay readable over ANY photograph.
 *
 * A scene's picture melts into the page's colour where its words begin, and
 * on a wide screen they stand on a shade beside it (`globals.css`, "A
 * SCENE"). What a photographer found under that is unknown, so the numbers
 * are checked against the worst: pure black under the white melt, pure white
 * under the black one. These are the alphas the stylesheet actually uses,
 * read from it, so a softer melt that would fail a reader cannot land by
 * accident. (The built pages are measured too, pixel by pixel, in light and
 * dark; this is the guarantee that does not depend on today's pictures.)
 */

const CSS = readFileSync(fileURLToPath(new URL("../../../globals.css", import.meta.url)), "utf8");
const SCENE = fileURLToPath(new URL("./scene.tsx", import.meta.url));

type Rgb = readonly [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as Rgb;

/** WCAG 2.x relative luminance. */
function luminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
/** `veil` at `alpha` over `ground`. */
const over = (veil: Rgb, alpha: number, ground: Rgb): Rgb => veil.map((v, i) => v * alpha + ground[i] * (1 - alpha)) as unknown as Rgb;

const THEMES = {
  light: { page: hex("#ffffff"), worst: hex("#000000"), primary: hex("#0d0d0d"), secondary: hex("#2b2b2b") },
  dark: { page: hex("#0d0d0d"), worst: hex("#ffffff"), primary: hex("#ffffff"), secondary: hex("#d4d4d4") },
} as const;

/** The alpha of the page colour at one stop of a utility's gradient, as written. */
function alphaAt(utility: string, stop: RegExp): number {
  const body = CSS.slice(CSS.indexOf(`@utility ${utility} {`));
  const m = body.slice(0, body.indexOf("\n}\n")).match(new RegExp(String.raw`rgb\(var\(--scene-veil\) / ([\d.]+)\) ` + stop.source));
  assert.ok(m, `${utility}: no stop ${stop}`);
  return Number(m[1]);
}

describe("scene legibility over the worst picture", () => {
  test("words start in the melt at the secondary ink's AA, in both themes", () => {
    const alpha = alphaAt("scene-melt", /calc\(100% - var\(--scene-overlap\)\),/);
    for (const [name, t] of Object.entries(THEMES)) {
      const ratio = contrast(t.secondary, over(t.page, alpha, t.worst));
      assert.ok(ratio >= 4.5, `${name}: ${ratio.toFixed(2)}:1 where the words start`);
    }
  });

  test("the credit chip keeps its small text at AA", () => {
    const m = CSS.match(/@utility scene-credit \{[^}]*background-color: rgb\(var\(--scene-veil\) \/ ([\d.]+)\)/);
    assert.ok(m);
    for (const [name, t] of Object.entries(THEMES)) {
      const ratio = contrast(t.secondary, over(t.page, Number(m[1]), t.worst));
      assert.ok(ratio >= 4.5, `${name}: credit at ${ratio.toFixed(2)}:1`);
    }
  });

  test("on a wide screen the shade holds the lead (to 45%) at AA and the headline (to 58%) at AA large", () => {
    const lead = alphaAt("scene-shade", /45%/);
    const headline = alphaAt("scene-shade", /58%/);
    for (const [name, t] of Object.entries(THEMES)) {
      assert.ok(contrast(t.secondary, over(t.page, lead, t.worst)) >= 4.5, `${name}: lead`);
      assert.ok(contrast(t.primary, over(t.page, headline, t.worst)) >= 3, `${name}: headline`);
    }
  });
});

describe("one way of showing a photograph", () => {
  const source = readFileSync(SCENE, "utf8");

  test("every scene's picture melts into the page, and none is a boxed band", () => {
    assert.match(source, /scene-band scene-melt/);
    assert.match(source, /scene-stage scene-melt/);
    assert.doesNotMatch(source, /data-scene="band"[\s\S]{0,400}rounded-control/, "a band in a rounded box again");
  });

  test("the band's picture is the page's opener: hurried, and asked for at the width it is drawn", () => {
    assert.match(source, /<ScenePhoto light=\{light\} dark=\{dark\} alt=\{null\} priority position=\{position\} night=\{night\} sizes="100vw" \/>/);
  });

  test("a picture's evening and its grade follow the same selectors as the theme", () => {
    for (const v of ["--scene-dusk: 1;", "--scene-veil: 13 13 13;"]) {
      // The system's setting, and the reader's own choice: both, or a reader who chose dark gets a day sky.
      assert.equal(CSS.split(v).length - 1 >= 3, true, `${v} set for prefers-color-scheme, data-theme and scene-night`);
    }
  });
});
