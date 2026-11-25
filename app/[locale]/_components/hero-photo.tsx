import Image from "next/image";
import { PHOTOS, type PhotoId } from "@/lib/config/photos";

/**
 * The picture a page opens with: one photograph by day, another by night.
 *
 * TWO IMAGES AND A STYLESHEET, which is how the `next/image` documentation
 * says to do a light and a dark picture: both are in the markup, the theme
 * decides which one is displayed (`only-light` / `only-dark` in globals.css,
 * written on the same selectors as the colour tokens, so a reader who chose a
 * theme in the settings gets its picture too), and because an image is lazy
 * by default the hidden one is never downloaded. For the same reason neither
 * may be `preload` or `loading="eager"` — that would fetch both — so the one
 * that is shown is hurried with `fetchPriority="high"` instead.
 *
 * NO WORDS ON THE PHOTOGRAPH. The headline stays on the sky ground under it,
 * where its contrast is the tokens' and does not depend on what a photographer
 * found on the day; the picture fades into that ground (`photo-fade`) instead
 * of ending at an edge. Calm on purpose: one picture, nothing moves.
 *
 * The addresses, sizes and credits come from `lib/config/photos.ts`; this
 * component knows no file.
 */
export function HeroPhoto({
  light,
  dark,
  alt,
  className = "",
}: {
  light: PhotoId;
  dark: PhotoId;
  alt: Record<PhotoId, string>;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-surface-sky ${className}`}>
      {([
        [light, "only-light"],
        [dark, "only-dark"],
      ] as const).map(([id, only]) => (
        <Image
          key={id}
          src={PHOTOS[id].src}
          width={PHOTOS[id].width}
          height={PHOTOS[id].height}
          alt={alt[id]}
          // The band is the shell's full width: the screen on a phone, the
          // 1216px content column on a wide one.
          sizes="(min-width: 1280px) 1216px, 100vw"
          fetchPriority="high"
          className={`${only} h-full w-full object-cover object-[50%_15%]`}
        />
      ))}
      <div aria-hidden="true" className="photo-fade pointer-events-none absolute inset-x-0 bottom-0 h-2/5" />
    </div>
  );
}
