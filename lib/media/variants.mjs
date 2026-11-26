/**
 * Photographs served straight from object storage, in fixed sizes rendered
 * once at build time: the app box never resizes, re-encodes or caches an
 * image for a reader.
 *
 * WHY. `next/image`'s own loader sends every photograph through
 * `/_next/image` on the server that runs the site: it fetches the original,
 * resizes it, encodes AVIF or WebP and keeps the result in `.next/cache/images`
 * — memory, CPU and disk on a small box, for work that has one right answer
 * per width. Here that answer is computed once (`scripts/media/build-photos.mjs`,
 * with sharp), uploaded to a bucket (`scripts/media/upload-photos.mjs`,
 * Cloudflare R2) and served from its public address with a year-long,
 * immutable Cache-Control. The custom loader (`./loader.mjs`, `images.loaderFile`
 * in `next.config.mjs`) only spells addresses.
 *
 * ONE MODULE, NO APP IMPORTS. This folder imports nothing from the app, so it
 * can move into `@bitbaum/sitekit` as it is (pending: see `package-plan.json`).
 * The app hands it two things: its manifest (generated next to this file) and
 * the base address (`NEXT_PUBLIC_MEDIA_BASE`).
 *
 * THE NAME CARRIES THE CONTENT. A variant is `photos/<name>.<hash12>/<width>.<avif|webp>`,
 * where the hash is the first twelve hex characters of the source file's
 * sha256: a changed photograph is a new address, so an immutable cache can
 * never show the old one. The same widths, key scheme, manifest shape and
 * environment names as Solon's `src/lib/media/` (branch claude/photos-r2),
 * so the move into sitekit is mechanical. Changing `ENCODER` does not rename
 * anything: delete the bucket's `photos/` variants and let the build upload
 * them again.
 */

/**
 * What `next/image` hands a loader.
 * @typedef {{ src: string; width: number; quality?: number }} LoaderProps
 * @typedef {{ hash: string; width: number; height: number; widths: number[] }} MediaEntry
 * @typedef {{ photos: Record<string, MediaEntry> }} MediaManifest
 */

/** The widths every photograph is rendered at, where its source is at least that wide. */
export const WIDTHS = Object.freeze([640, 960, 1280, 1920, 2560]);

/** The formats rendered: AVIF first (about half the bytes), WebP for a browser without it. */
export const FORMATS = Object.freeze(["avif", "webp"]);

export const CONTENT_TYPES = Object.freeze({ avif: "image/avif", webp: "image/webp" });

/**
 * How each format is encoded. Part of every variant's hash: changing a
 * setting renames every file, so nothing stale is served from a cache.
 */
export const ENCODER = Object.freeze({
  avif: { quality: 58, effort: 4 },
  webp: { quality: 80, effort: 5 },
  blur: { width: 24, quality: 40 },
});

/** The folder under the base where photographs live, and where `public/` keeps their sources. */
export const PREFIX = "photos/";

/**
 * The widths a source of this width is rendered at: every fixed width it
 * reaches, and its own width too when it lies between two of them, so a wide
 * screen gets all of it. Never wider than the source.
 * @param {number} sourceWidth
 * @returns {number[]}
 */
export function widthsFor(sourceWidth) {
  const fit = WIDTHS.filter((w) => w <= sourceWidth);
  const top = fit.at(-1) ?? 0;
  if (sourceWidth > top && sourceWidth < WIDTHS[WIDTHS.length - 1]) fit.push(sourceWidth);
  return fit;
}

/**
 * `/photos/zurich-tram.webp` → `zurich-tram`; null for anything that is not a photograph's source path.
 * @param {string} src
 * @returns {string | null}
 */
export function stemOf(src) {
  const match = /^\/photos\/([a-z0-9-]+)\.(?:webp|jpe?g|png|avif)$/u.exec(src);
  return match ? match[1] : null;
}

/**
 * The object key of one variant: `photos/<name>.<hash>/<width>.<format>`.
 * @param {string} name @param {{ hash: string }} entry @param {number} width @param {string} format
 */
export function variantKey(name, entry, width, format) {
  return `${PREFIX}${name}.${entry.hash}/${width}.${format}`;
}

/**
 * The smallest rendered width that covers what was asked for, else the largest there is.
 * @param {readonly number[]} widths @param {number} requested @returns {number}
 */
export function pickWidth(widths, requested) {
  for (const w of widths) if (w >= requested) return w;
  return widths[widths.length - 1];
}

/**
 * The base as origin plus path, without a trailing slash; null when unset or not an http(s) URL.
 * @param {string | null | undefined} base @returns {string | null}
 */
export function mediaBase(base) {
  const trimmed = typeof base === "string" ? base.trim() : "";
  if (!trimmed) return null;
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  return `${url.origin}${url.pathname.replace(/\/+$/u, "")}`;
}

/**
 * What `next/image` asks for with its own loader: the box's optimiser. Used when there is no base.
 * @param {LoaderProps} props @returns {string}
 */
export function defaultLoader({ src, width, quality }) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`;
}

/**
 * A `next/image` loader. A photograph the manifest knows is
 * `<base>/photos/<stem>.<hash>-<width>.<format>` at the nearest rendered
 * width. An image it does not know is its own file, as it is: with the custom
 * loader on, the box's `/_next/image` answers 404 by design, and a file under
 * `public/` is still a working address. Without a base this is the default
 * loader's address — but `next.config.mjs` only turns the custom loader on
 * when a base is set, so development and a site without a bucket never get here.
 *
 * @param {{ manifest: MediaManifest; base: string | null | undefined; format?: "avif" | "webp" }} options
 * @returns {(props: LoaderProps) => string}
 */
export function createPhotoLoader({ manifest, base, format = "avif" }) {
  const at = mediaBase(base);
  return function photoLoader({ src, width, quality }) {
    if (!at) return defaultLoader({ src, width, quality });
    const stem = stemOf(src);
    const entry = stem ? manifest.photos[stem] : undefined;
    if (!stem || !entry || entry.widths.length === 0) return src;
    return `${at}/${variantKey(stem, entry, pickWidth(entry.widths, width), format)}`;
  };
}
