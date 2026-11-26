import Image from "next/image";
import Link from "next/link";
import { PHOTOS, photoSrc, type PhotoId } from "@/lib/config/photos";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";

/**
 * The pair of photographs a scene shows: one by day, one by night.
 *
 * TWO IMAGES AND A STYLESHEET, which is how the `next/image` documentation
 * says to do a light and a dark picture: both are in the markup, the theme
 * decides which is displayed (`only-light` / `only-dark` in globals.css, on
 * the same selectors as the colour tokens, so a reader who chose a theme in
 * the settings gets its picture too), and because an image is lazy by default
 * the hidden one is never downloaded. For the same reason neither may be
 * `preload` or `loading="eager"` — that would fetch both — so the opener of a
 * page is hurried with `fetchPriority="high"` instead (`priority`).
 *
 * `sizes` says the truth about a picture that COVERS a tall box: on a phone
 * it is drawn wider than the screen, because its height is the screen's —
 * at 390 by 844 a 16:9 picture is drawn about 1500 pixels wide. It said
 * 150vw, so a phone at DPR 2 was served 1200 pixels for that and they looked
 * soft; at 200vw it is served the whole file. `quality` is one step up from
 * the default 75 for the same reason, and is in `images.qualities`
 * (next.config.mjs), which Next 16 requires of any quality but 75.
 */
/** One step above `next/image`'s default 75, for pictures drawn larger than any screen. */
export const SCENE_QUALITY = 85;

export function ScenePhoto({
  light,
  dark,
  alt,
  priority = false,
  position = "50% 50%",
  sizes = "(min-width: 1024px) 100vw, (min-width: 640px) 130vw, 200vw",
}: {
  light: PhotoId;
  dark: PhotoId;
  /** Null for a picture that is atmosphere and says nothing the words do not. */
  alt: Record<PhotoId, string> | null;
  priority?: boolean;
  /** CSS object-position: which part of the picture a narrow screen keeps. */
  position?: string;
  sizes?: string;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-scrim">
      {(
        [
          [light, "only-light"],
          [dark, "only-dark"],
        ] as const
      ).map(([id, only]) => (
        <Image
          key={id}
          src={photoSrc(id)}
          width={PHOTOS[id].width}
          height={PHOTOS[id].height}
          alt={alt ? alt[id] : ""}
          sizes={sizes}
          quality={SCENE_QUALITY}
          fetchPriority={priority ? "high" : undefined}
          style={{ objectPosition: position }}
          className={`${only} scene-settle h-full w-full object-cover`}
        />
      ))}
    </div>
  );
}

/**
 * What a main page opens with: one place, one line, one thing to do.
 *
 * The photograph is the page, edge to edge and as tall as the screen; the
 * words stand on it at its foot, white on a shade in both themes (`scene-ink`
 * and `scene-scrim` in globals.css; on a wide screen the shade is only where
 * the words are — `scene-shade`). `calm` is the shorter opener of a tool page — Mein Bereich — where the
 * day's action has to be on the first screen.
 *
 * ONE HEADLINE. The `h1` is the only text at this size on the screen; the
 * line under it is body text. `children` is the scene's ONE action, and
 * nothing else belongs there.
 *
 * Rendered OUTSIDE `Shell`: the shell is a 72rem column, and a scene is as
 * wide as the window. Its own words sit on the shell's column.
 *
 * The pictures, their sizes and their credits come from
 * `lib/config/photos.ts`; this component knows no file. The credit under the
 * words names whoever took the picture the theme is showing.
 */
export function Scene({
  light,
  dark,
  photos,
  creditHref,
  kicker,
  title,
  lead,
  size = "full",
  position,
  children,
}: {
  light: PhotoId;
  dark: PhotoId;
  photos: Dictionary["photos"];
  /** The Impressum's list of photographs. */
  creditHref: string;
  /** A small line above the headline: a string, or a line that draws itself. */
  kicker?: React.ReactNode;
  title: string;
  lead?: string;
  size?: "full" | "calm";
  position?: string;
  children?: React.ReactNode;
}) {
  const full = size === "full";
  return (
    <section data-scene={size} className={`scene-ink relative isolate flex items-end overflow-hidden ${full ? "scene-full" : "scene-calm"}`}>
      <ScenePhoto light={light} dark={dark} alt={photos.alt} priority position={position} />
      <div aria-hidden="true" className="scene-scrim pointer-events-none absolute inset-0" />
      <div className={`scene-foot-side relative isolate w-full pt-32 xl:pt-24 ${full ? "pb-6 sm:pb-12" : "pb-5 sm:pb-8"}`}>
      <div aria-hidden="true" className="scene-shade pointer-events-none absolute inset-0 -z-10" />
      <div className="scene-rise mx-auto w-full max-w-shell px-5 sm:px-8">
      <div className="scene-words">
        {typeof kicker === "string" ? <p className="kicker mb-0">{kicker}</p> : kicker}
        <h1 className={`headline max-w-[16ch] text-hero ${kicker ? "mt-3" : ""}`}>{title}</h1>
        {lead && <p className="mb-0 mt-4 max-w-[46ch] text-lead leading-relaxed text-fg-secondary">{lead}</p>}
        {children && <div className="mt-7">{children}</div>}
        <p className="mb-0 mt-3 text-caption text-fg-muted">
          <Link href={creditHref} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-fg-primary hover:underline">
            {([light, dark] as const).map((id, i) => (
              <span key={id} className={i === 0 ? "only-light" : "only-dark"}>
                {fill(photos.credit, { author: PHOTOS[id].author, licence: PHOTOS[id].licence })}
              </span>
            ))}
          </Link>
        </p>
      </div>
      </div>
      </div>
    </section>
  );
}

/**
 * A page's lead, split for a scene: its first sentence stands on the picture,
 * the rest opens the page under it. One short line is all a photograph can
 * carry; the leads were written as two or three.
 */
export function leadParts(lead: string): [first: string, rest: string] {
  const [first, ...rest] = lead.split(/(?<=[.!?])\s+/);
  return [first, rest.join(" ")];
}

/** The one filled button of a scene: as wide as the thumb's reach on a phone. */
export const SCENE_ACTION =
  "flex min-h-14 w-full items-center justify-between gap-4 rounded-control bg-action px-6 py-3 text-lg font-semibold leading-tight text-on-action hover:opacity-90 sm:inline-flex sm:w-auto sm:min-w-72";
