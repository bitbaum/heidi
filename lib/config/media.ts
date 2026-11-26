/**
 * Where media is served from: ONE setting, `NEXT_PUBLIC_MEDIA_BASE`.
 *
 * The owner's rule: media does not live on the app box or in a database. The
 * photographs go to an S3-compatible bucket (Cloudflare R2, like Solon's
 * place photographs, `PHOTOS_S3_*`), uploaded by `scripts/media/upload-photos.mjs`,
 * and served from the bucket's public address.
 *
 * Until that address is set nothing changes: unset (or empty), a photograph's
 * address is its path under `public/`, as it always was. Set — for example to
 * the bucket's public URL — every photograph resolves to `<base>/photos/<file>`,
 * and `next.config.mjs` adds the same host to `images.remotePatterns` (from the
 * same variable, through `remotePatternFor`), so `next/image` may fetch it.
 *
 * A `NEXT_PUBLIC_` variable is read when the site is BUILT: setting it means
 * building again, which is what the deploy does anyway.
 */
export const MEDIA_BASE: string | undefined = process.env.NEXT_PUBLIC_MEDIA_BASE;

/** The base as an origin plus path, with no trailing slash; null when unset or not an http(s) URL. */
export function mediaBase(base: string | undefined = MEDIA_BASE): string | null {
  const trimmed = base?.trim();
  if (!trimmed) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  return `${url.origin}${url.pathname.replace(/\/+$/u, "")}`;
}

/**
 * The address of a file under `public/` (`/photos/zurich-tram.webp`): the
 * same path at the media base when one is set, else the path itself.
 */
export function mediaUrl(path: string, base: string | undefined = MEDIA_BASE): string {
  if (!path.startsWith("/")) throw new Error(`a media path starts with /: ${path}`);
  const at = mediaBase(base);
  return at ? `${at}${path}` : path;
}

/** The `images.remotePatterns` entry the base needs, or none. Mirrored in `next.config.mjs`. */
export function remotePatternFor(base: string | undefined = MEDIA_BASE): { protocol: "http" | "https"; hostname: string; port: string; pathname: string } | null {
  const at = mediaBase(base);
  if (!at) return null;
  const url = new URL(at);
  return { protocol: url.protocol === "http:" ? "http" : "https", hostname: url.hostname, port: url.port, pathname: `${url.pathname.replace(/\/$/u, "")}/photos/**` };
}
