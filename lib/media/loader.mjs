/**
 * next/image's loader while `NEXT_PUBLIC_MEDIA_BASE` is set (`images.loaderFile`
 * in next.config.mjs, which switches it on then and only then; unset, Next's
 * own optimiser runs as before). A photograph of the manifest is answered with
 * its variant in the bucket at the nearest rendered width; any other address
 * is used as it is, because with this loader the box has no optimiser.
 * The default is WebP, which every browser draws; `avifLoader` is for a
 * `<source type="image/avif">`. Shaped like Solon's `src/lib/media/loader.ts`.
 *
 * Not a client module: getImageProps calls it in server components too.
 */
import manifest from "./manifest.json" with { type: "json" };
import { createPhotoLoader } from "./variants.mjs";

const base = process.env.NEXT_PUBLIC_MEDIA_BASE;

/** The WebP variant: what every browser that draws the `<img>` gets. */
const webpLoader = createPhotoLoader({ manifest, base, format: "webp" });
export default webpLoader;

/** The AVIF variant, for `<source type="image/avif">`. */
export const avifLoader = createPhotoLoader({ manifest, base, format: "avif" });
