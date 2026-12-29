import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BAR_COLOURS, BAR_MARK, DEFAULT_THEME, PAGE_COLOUR, THEME_KEY, SCENE_EAGER_SCRIPT, THEME_SCRIPT, THEMES, applyTheme, barColour, decodeTheme, isTheme } from "./theme.ts";

describe("theme", () => {
  test("only the three known values are themes", () => {
    assert.deepEqual([...THEMES], ["system", "light", "dark"]);
    assert.ok(isTheme("dark"));
    assert.ok(!isTheme("DARK"));
    assert.ok(!isTheme("sepia"));
    assert.ok(!isTheme(null));
  });

  test("anything unrecognised in storage decodes to system", () => {
    // Storage is data a previous version wrote and the reader can edit by
    // hand, so it is validated exactly like something arriving over a wire.
    assert.equal(decodeTheme("dark"), "dark");
    assert.equal(decodeTheme(null), DEFAULT_THEME);
    assert.equal(decodeTheme("nonsense"), DEFAULT_THEME);
    assert.equal(decodeTheme(""), DEFAULT_THEME);
  });

  test("system REMOVES the attribute rather than naming itself", () => {
    // The stylesheet's dark block is guarded by `:not([data-theme="light"])`.
    // A literal data-theme="system" would satisfy that guard today and is a
    // value the CSS never mentions, so it would break the day someone
    // tightened the selector.
    const calls: string[] = [];
    const root = {
      setAttribute: (name: string, value: string) => calls.push(`set ${name}=${value}`),
      removeAttribute: (name: string) => calls.push(`remove ${name}`),
    } as unknown as HTMLElement;

    applyTheme("system", root);
    assert.deepEqual(calls, ["remove data-theme"]);

    calls.length = 0;
    applyTheme("dark", root);
    assert.deepEqual(calls, ["set data-theme=dark"]);
  });
});

describe("the no-flash script", () => {
  test("it reads the same key the module writes", () => {
    // Generated from the constant rather than written out, so this asserts the
    // generation actually happened rather than that someone typed it twice.
    assert.ok(
      THEME_SCRIPT.includes(JSON.stringify(THEME_KEY)),
      "the inline script must read the key the rest of the code writes",
    );
  });

  test("it cannot throw the page down", () => {
    // localStorage THROWS in a private window and where site data is blocked.
    // This runs before React, so an uncaught throw takes the whole page with it.
    assert.match(THEME_SCRIPT, /try\{/, "the script must be wrapped in try/catch");
    assert.match(THEME_SCRIPT, /catch\(e\)\{\}/, "and must swallow the error rather than rethrow");
  });

  test("it sets only the two explicit themes, never system", () => {
    assert.match(THEME_SCRIPT, /"light"\|\|t==="dark"/);
    assert.ok(!THEME_SCRIPT.includes('"system"'), "system means no attribute at all");
  });

  test("it actually does the thing, run for real", () => {
    /**
     * Proved by EXECUTION rather than by reading the string.
     *
     * A test that greps a script for the word `setAttribute` passes just as
     * well when the script is subtly broken — an unbalanced brace, a typo'd
     * property. This runs it against a stand-in document and checks the root
     * came out stamped, which is the behaviour the page depends on.
     */
    for (const [stored, expected] of [
      // The JSON-quoted form is what `createBrowserStore` actually writes, and
      // reading it as-is was a real bug: `"dark"` never equals `dark`, so the
      // script did nothing and the only symptom was the flash it exists to
      // prevent. Both forms are pinned so neither encoding can drift alone.
      ['"dark"', "dark"],
      ['"light"', "light"],
      ["dark", "dark"],
      ["light", "light"],
      ['"system"', null],
      ["system", null],
      ["nonsense", null],
      [null, null],
    ] as const) {
      let attribute: string | null = null;
      const fakeWindow = {
        localStorage: { getItem: (key: string) => (key === THEME_KEY ? stored : null) },
        document: {
          documentElement: {
            setAttribute: (_name: string, value: string) => {
              attribute = value;
            },
          },
        },
      };
      new Function("localStorage", "document", THEME_SCRIPT)(fakeWindow.localStorage, fakeWindow.document);
      assert.equal(attribute, expected, `stored ${String(stored)} should stamp ${String(expected)}`);
    }
  });

  test("it survives storage that throws, which is the private-window case", () => {
    let attribute: string | null = null;
    const throwing = {
      getItem() {
        throw new Error("The operation is insecure.");
      },
    };
    const document = {
      documentElement: {
        setAttribute: (_name: string, value: string) => {
          attribute = value;
        },
      },
    };
    assert.doesNotThrow(() => new Function("localStorage", "document", THEME_SCRIPT)(throwing, document));
    assert.equal(attribute, null);
  });
});

describe("SCENE_EAGER_SCRIPT", () => {
  function run(attr: string | null, deviceDark: boolean, matchThrows = false) {
    const imgs: Record<string, { loading: string }> = { light: { loading: "lazy" }, dark: { loading: "lazy" } };
    const parent = { querySelector: (sel: string) => (sel === "img.only-light" ? imgs.light : sel === "img.only-dark" ? imgs.dark : null) };
    const document = { currentScript: { parentNode: parent }, documentElement: { getAttribute: () => attr } };
    const matchMedia = () => {
      if (matchThrows) throw new Error("no matchMedia");
      return { matches: deviceDark };
    };
    new Function("document", "matchMedia", SCENE_EAGER_SCRIPT)(document, matchMedia);
    return [imgs.light.loading, imgs.dark.loading];
  }

  test("the device decides when the reader chose nothing", () => {
    assert.deepEqual(run(null, false), ["eager", "lazy"]);
    assert.deepEqual(run(null, true), ["lazy", "eager"]);
  });

  test("a chosen theme wins over the device", () => {
    assert.deepEqual(run("dark", false), ["lazy", "eager"]);
    assert.deepEqual(run("light", true), ["eager", "lazy"]);
  });

  test("never both, and a throw leaves both lazy", () => {
    assert.deepEqual(run(null, false, true), ["lazy", "lazy"]);
  });
});

/**
 * THE BAR ABOVE THE PAGE (2026-12-29). No `theme-color` was sent at all, so
 * the installed app opened with the manifest's white bar over a black page.
 * A stand-in head rather than a grep: what counts is which tag a browser
 * finds FIRST, and a string match cannot say that.
 */
type Tag = { attrs: Record<string, string>; setAttribute(name: string, value: string): void; remove(): void };

function head(...already: Record<string, string>[]) {
  const tags: Tag[] = [];
  const make = (attrs: Record<string, string> = {}): Tag => {
    const tag: Tag = {
      attrs: { ...attrs },
      setAttribute: (name, value) => {
        tag.attrs[name] = value;
      },
      remove: () => {
        tags.splice(tags.indexOf(tag), 1);
      },
    };
    return tag;
  };
  for (const attrs of already) tags.push(make(attrs));
  const node = {
    get firstChild() {
      return tags[0] ?? null;
    },
    insertBefore(tag: Tag, before: Tag | null) {
      tags.splice(before ? tags.indexOf(before) : tags.length, 0, tag);
      return tag;
    },
    querySelector(selector: string) {
      const mark = /^meta\[([\w-]+)\]$/.exec(selector)?.[1];
      return tags.find((tag) => mark !== undefined && mark in tag.attrs) ?? null;
    },
  };
  const document = { head: node, createElement: () => make() };
  return { tags, document };
}

/** The server's two tags, as `viewport.themeColor` sends them. */
const SERVERS = BAR_COLOURS.map((entry) => ({ name: "theme-color", media: entry.media, content: entry.color }));

/** The colour a browser paints the bar with: the first `theme-color` tag whose `media` holds (HTML, «theme-color»). */
function bar(tags: readonly Tag[], deviceDark: boolean): string | undefined {
  const holds = (media: string | undefined) => media === undefined || media === `(prefers-color-scheme: ${deviceDark ? "dark" : "light"})`;
  return tags.find((tag) => tag.attrs.name === "theme-color" && holds(tag.attrs.media))?.attrs.content?.toLowerCase();
}

describe("the bar above the page", () => {
  const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");

  test("its two colours are the stylesheet's own page colours", () => {
    // `globals.css` is the one source of colour. A tag in the head cannot read a custom property, so the two values are
    // repeated in `theme.ts`, and this is what holds them together.
    const primitive = (name: string) => new RegExp(`--primitive-${name}:\\s*(#[0-9a-f]{6});`).exec(css)?.[1];
    assert.equal(PAGE_COLOUR.light, primitive("white"));
    assert.equal(PAGE_COLOUR.dark, primitive("black"));
    // And those two primitives ARE the page, wherever it is declared: light by default, dark for a dark device and for
    // a reader who chose dark, light again on paper. A third colour here would be a page the bar does not know.
    const pages = [...css.matchAll(/--color-surface-page:\s*var\(--primitive-(\w+)\);/g)].map((m) => m[1]);
    assert.equal(pages[0], "white", "light is the default");
    assert.ok(pages.filter((page) => page === "black").length >= 2, "dark for the device and dark for a choice");
    assert.ok(pages.every((page) => page === "white" || page === "black"), `the page is one of the two: ${pages.join(", ")}`);
  });

  test("with nothing chosen it follows the device, from the server's first HTML", () => {
    const { tags } = head(...SERVERS);
    assert.equal(bar(tags, false), PAGE_COLOUR.light);
    assert.equal(bar(tags, true), PAGE_COLOUR.dark);
    const layout = readFileSync(new URL("../../app/[locale]/layout.tsx", import.meta.url), "utf8");
    assert.match(layout, /themeColor: BAR_COLOURS/, "the locale layout sends them with every page");
  });

  test("a chosen theme wins over the device, before the first paint", () => {
    for (const [stored, deviceDark, expected] of [
      ['"dark"', false, PAGE_COLOUR.dark],
      ['"light"', true, PAGE_COLOUR.light],
      ['"dark"', true, PAGE_COLOUR.dark],
      ['"system"', true, PAGE_COLOUR.dark],
      ['"system"', false, PAGE_COLOUR.light],
      [null, true, PAGE_COLOUR.dark],
    ] as const) {
      const { tags, document } = head(...SERVERS);
      const storage = { getItem: () => stored };
      new Function("localStorage", "document", THEME_SCRIPT)(storage, { ...document, documentElement: { setAttribute() {} } });
      assert.equal(bar(tags, deviceDark), expected, `stored ${String(stored)} on a ${deviceDark ? "dark" : "light"} device`);
      assert.equal(tags.length, stored === '"dark"' || stored === '"light"' ? 3 : 2, "one tag more for a choice, none for the device's own");
    }
  });

  test("and it follows the choice when the reader changes it", () => {
    const { tags, document } = head(...SERVERS);
    const root = { setAttribute() {}, removeAttribute() {}, ownerDocument: document } as unknown as HTMLElement;

    applyTheme("dark", root);
    assert.equal(bar(tags, false), PAGE_COLOUR.dark);
    applyTheme("light", root);
    assert.equal(bar(tags, true), PAGE_COLOUR.light);
    assert.equal(tags.filter((tag) => BAR_MARK in tag.attrs).length, 1, "the same tag is rewritten, not a second one added");

    applyTheme("system", root);
    assert.equal(tags.length, 2, "back to the device: the chosen tag is gone");
    assert.equal(bar(tags, true), PAGE_COLOUR.dark);
    assert.equal(bar(tags, false), PAGE_COLOUR.light);
  });

  test("the chosen tag is spelled so that React does not take it for the server's", () => {
    // React adopts a <meta> already in the head by its `content` and `name` (not `media`): spelled like the server's
    // entry, this tag would be adopted as that entry and removed with it. Capitals are the same colour to a browser.
    for (const theme of ["light", "dark"] as const) {
      assert.notEqual(barColour(theme), PAGE_COLOUR[theme]);
      assert.equal(barColour(theme).toLowerCase(), PAGE_COLOUR[theme]);
      assert.ok(BAR_COLOURS.every((entry) => entry.color !== barColour(theme)));
    }
    assert.ok(THEME_SCRIPT.includes(JSON.stringify(barColour("dark"))) && THEME_SCRIPT.includes(JSON.stringify(barColour("light"))));
  });

  test("the app's manifest takes its one colour from the same place", () => {
    const manifest = readFileSync(new URL("../../app/manifest.ts", import.meta.url), "utf8");
    assert.match(manifest, /background_color: PAGE_COLOUR\.dark/);
    assert.match(manifest, /theme_color: PAGE_COLOUR\.dark/);
    assert.ok(!/#[0-9a-fA-F]{6}/.test(manifest), "no colour of its own");
  });
});
