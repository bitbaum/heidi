/**
 * Light, dark, or whatever the device says.
 *
 * WHY THIS WAS MISSING AND WHY IT IS ODD THAT IT WAS. `globals.css` has
 * carried a complete dark palette since the cow retheme, in three blocks:
 * `prefers-color-scheme: dark` guarded by `:root:not([data-theme="light"])`,
 * and `:root[data-theme="dark"]`. Those guards only mean something if
 * something stamps `data-theme` on the root — and nothing ever did. The CSS
 * was written for a control that was never built, so a reader whose device is
 * light had no way to ask for dark and a reader whose device is dark had no
 * way to ask for light.
 *
 * THREE STATES, NOT TWO. "System" is a real choice and the right default: it
 * follows the reader's device, including when the device changes at dusk. A
 * two-state toggle has to pick a side at first paint and is then wrong for
 * half the world until somebody touches it.
 */

export const THEME_KEY = "heidi.theme.v1";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "system";

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

/** What a stored string means. Anything unrecognised is "system". */
export function decodeTheme(raw: string | null): Theme {
  return isTheme(raw) ? raw : DEFAULT_THEME;
}

/**
 * Stamp the choice on the root element.
 *
 * "system" REMOVES the attribute rather than setting it to "system", because
 * the stylesheet's dark block is guarded by `:not([data-theme="light"])` — an
 * attribute with an unexpected value would still satisfy that guard, but it
 * would also be a value the CSS never mentions, which is the kind of thing
 * that silently stops matching when somebody tightens a selector.
 */
export function applyTheme(theme: Theme, root: HTMLElement): void {
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  paintBar(theme, root.ownerDocument);
}

/**
 * The page's own colour in each theme, for the two places that cannot read
 * the stylesheet: the bar a phone paints above the page (the status bar of
 * the installed app, the toolbar of the browser) and the app manifest.
 * `globals.css` stays the source (`--primitive-white`, `--primitive-black`);
 * `theme.test.ts` fails when these two leave it.
 */
export const PAGE_COLOUR = { light: "#ffffff", dark: "#0d0d0d" } as const;

/**
 * THE BAR ABOVE THE PAGE IS THE PAGE'S COLOUR.
 *
 * No `theme-color` was ever sent, so a phone chose the bar itself: in the
 * installed app that is the manifest's one colour, which was white, over a
 * page that is black for every reader whose device is dark. The two entries
 * below follow the DEVICE, one per scheme, and go out with the server's
 * first HTML (`viewport` in the locale layout).
 */
export const BAR_COLOURS: { media: string; color: string }[] = [
  { media: "(prefers-color-scheme: light)", color: PAGE_COLOUR.light },
  { media: "(prefers-color-scheme: dark)", color: PAGE_COLOUR.dark },
];

/** Marks the one tag written for a reader who CHOSE a theme; the server's two follow the device. */
export const BAR_MARK = "data-theme-bar";

/**
 * What that tag says: the page's colour, in CAPITALS.
 *
 * The capitals are load-bearing. React adopts a `<meta>` it finds in the
 * head when the name and the content are the ones it is about to render, and
 * it does not look at `media`: written as the server writes it, this tag
 * would be taken for the server's own dark or light entry, and removed with
 * it the next time the head is rendered. A browser reads both spellings as
 * the same colour.
 */
export function barColour(theme: "light" | "dark"): string {
  return PAGE_COLOUR[theme].toUpperCase();
}

/**
 * A reader who chose the other theme than their device's: the bar follows
 * the choice, like the page. A browser takes the FIRST `theme-color` tag
 * whose `media` matches, so the chosen colour goes in first, with no
 * condition, and comes out again for "system".
 */
function paintBar(theme: Theme, doc: Document | null | undefined): void {
  const head = doc?.head;
  if (!doc || !head) return;
  const own = head.querySelector(`meta[${BAR_MARK}]`);
  if (theme === "system") {
    own?.remove();
    return;
  }
  const tag = own ?? doc.createElement("meta");
  tag.setAttribute("name", "theme-color");
  tag.setAttribute(BAR_MARK, "");
  tag.setAttribute("content", barColour(theme));
  if (!own) head.insertBefore(tag, head.firstChild);
}

/**
 * The script that runs before the page is painted.
 *
 * WHY AN INLINE SCRIPT AND NOT A REACT EFFECT. An effect runs after the first
 * paint, so a reader who chose dark would see a white page flash to black on
 * every navigation — the defect is called FOUC and it is worse than having no
 * toggle at all, because it happens on every single load.
 *
 * Kept to one statement and wrapped in try/catch: `localStorage` THROWS rather
 * than returning null in a private window and in a browser set to block site
 * data, and an uncaught throw here would run before React and take the whole
 * page down. A reader who blocks storage gets the system theme, which is the
 * correct fallback anyway.
 *
 * It is generated from the constants above rather than written out as a
 * string, so the key and the attribute cannot drift from the module that reads
 * them back.
 *
 * THE QUOTES ARE LOAD-BEARING. `createBrowserStore` writes every value through
 * `JSON.stringify`, so the stored string is `"dark"` — five characters, quotes
 * included. Comparing it to `dark` fails, silently, and the only symptom is
 * the flash this script exists to prevent. Stripping them here is the one
 * place the two encodings meet, and `decodeTheme` does the same on the React
 * side.
 *
 * AND THE BAR ABOVE THE PAGE, in the same breath: a reader who chose a theme
 * gets the bar's colour stamped before the first paint too (`paintBar` is
 * the same act after it), or the installed app would open with the device's
 * bar over the reader's page.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t){t=t.replace(/^"|"$/g,"")}if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);var h=document.head;if(h){var m=document.createElement("meta");m.setAttribute("name","theme-color");m.setAttribute(${JSON.stringify(BAR_MARK)},"");m.setAttribute("content",t==="dark"?${JSON.stringify(barColour("dark"))}:${JSON.stringify(barColour("light"))});h.insertBefore(m,h.firstChild)}}}catch(e){}`;

/**
 * Hurry the opener's VISIBLE photograph, from the same parse as the page.
 *
 * A light and a dark photograph are both in the markup and lazy, so the hidden
 * one is never fetched (`shared/scene.tsx`). But lazy waits for layout, and on
 * a mid-range phone layout waits for the scripts: Lighthouse measured the
 * opener of Home starting its download 5.4 s in (LCP 7.2 s, `lcp-lazy-loaded`).
 * The server cannot pick the one to load eagerly — the theme is in the
 * reader's browser — so this runs right after the pair, while the document is
 * still being parsed: `THEME_SCRIPT` has already stamped `data-theme`, else
 * the device decides, exactly as `globals.css`'s `only-light`/`only-dark` do.
 * The other photograph stays lazy and is still never fetched. Without
 * JavaScript, or after a client-side navigation (where React does not run an
 * inline script), the pair is simply lazy, as before.
 */
export const SCENE_EAGER_SCRIPT = `try{var s=document.currentScript,r=document.documentElement,t=r.getAttribute("data-theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}var i=s&&s.parentNode&&s.parentNode.querySelector("img.only-"+t);if(i){i.loading="eager"}}catch(e){}`;
