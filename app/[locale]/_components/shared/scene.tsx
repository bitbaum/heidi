import { getImageProps, type ImageProps } from "next/image";
import Link from "next/link";
import { PHOTOS, photoSrc, type PhotoId } from "@/lib/config/photos";
import blurs from "@/lib/media/blurs.json";
import webpLoader, { avifLoader } from "@/lib/media/loader.mjs";
import { mediaBase, stemOf } from "@/lib/media/variants.mjs";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { SCENE_EAGER_SCRIPT } from "@/lib/browser/theme";

/**
 * The photograph a scene shows, following the theme, the way Solon's
 * `ThemedPhoto` does it.
 *
 * A PAIR — a place by day and the same kind of place at dusk or by night — is
 * two pictures and a stylesheet, which is how the `next/image` documentation
 * says to do a light and a dark picture: both are in the markup, the theme
 * decides which is displayed (`only-light` / `only-dark` in globals.css, on
 * the same selectors as the colour tokens, so a reader who chose a theme in
 * the settings gets its picture too), and because an image is lazy by default
 * the hidden one is never downloaded. For the same reason neither may be
 * `preload` or `loading="eager"` — that would fetch both — so the opener of a
 * page is hurried with `fetchPriority="high"` instead, and a one-line script
 * after the pair (`SCENE_EAGER_SCRIPT`) makes only the one the theme shows
 * eager, before layout.
 *
 * ONE PICTURE, where no evening photograph of that place is worth showing
 * (`light === dark`): drawn once, eager, and a little quieter in the dark
 * theme (`scene-dim`), so a bright noon does not glare out of a black page.
 *
 * WHERE THE BYTES COME FROM. With `NEXT_PUBLIC_MEDIA_BASE` set, a `<picture>`
 * offers the AVIF variant and falls back to the WebP one, both rendered at
 * build time and served by the bucket (`lib/media/`); the box does no image
 * work. Unset, `next/image`'s own optimiser over the file in `public/`. While
 * either loads, a 24-pixel blur of the photograph stands in its place, inline.
 *
 * `sizes` says the truth about a picture that COVERS a tall box: on a phone
 * it is drawn wider than the screen, because its height is the screen's —
 * at 390 by 844 a 16:9 picture is drawn about 1500 pixels wide.
 */
/** One step above `next/image`'s default 75, for pictures drawn larger than any screen. */
export const SCENE_QUALITY = 85;

const BASE = mediaBase(process.env.NEXT_PUBLIC_MEDIA_BASE);

function Photo({
  id,
  alt,
  sizes,
  position,
  className,
  eager,
  priority,
}: {
  id: PhotoId;
  alt: string;
  sizes: string;
  position: string;
  className: string;
  eager: boolean;
  priority: boolean;
}) {
  const src = photoSrc(id);
  const stem = stemOf(src);
  const blur = stem ? (blurs as Record<string, string>)[stem] : undefined;
  const common: ImageProps = {
    src,
    alt,
    width: PHOTOS[id].width,
    height: PHOTOS[id].height,
    sizes,
    quality: SCENE_QUALITY,
    loading: eager ? "eager" : "lazy",
    fetchPriority: priority ? "high" : undefined,
    style: {
      objectPosition: position,
      ...(blur ? { backgroundImage: `url("${blur}")`, backgroundSize: "cover", backgroundPosition: position } : {}),
    },
    className: `${className} scene-settle h-full w-full object-cover`,
  };
  if (!BASE) {
    const { props } = getImageProps(common);
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- the props of next/image, alt included
    return <img {...props} />;
  }
  const avif = getImageProps({ ...common, loader: avifLoader }).props;
  const webp = getImageProps({ ...common, loader: webpLoader }).props;
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={avif.srcSet} sizes={avif.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the props of next/image, alt included */}
      <img {...webp} />
    </picture>
  );
}

export function ScenePhoto({
  light,
  dark,
  alt,
  priority = false,
  position = "50% 50%",
  night = false,
  sizes = "(min-width: 1024px) 100vw, (min-width: 640px) 130vw, 110vw",
}: {
  light: PhotoId;
  dark: PhotoId;
  /** Null for a picture that is atmosphere and says nothing the words do not. */
  alt: Record<PhotoId, string> | null;
  priority?: boolean;
  /** CSS object-position: which part of the picture a narrow screen keeps. */
  position?: string;
  /** A night photograph shown in both themes: never dimmed, it is dark already. */
  night?: boolean;
  sizes?: string;
}) {
  const one = light === dark;
  return (
    <div className={`scene-grade absolute inset-0 overflow-hidden bg-surface-sky ${one && !night ? "scene-dim" : ""}`}>
      {one ? (
        <Photo id={light} alt={alt ? alt[light] : ""} sizes={sizes} position={position} className="" eager={priority} priority={priority} />
      ) : (
        (
          [
            [light, "only-light"],
            [dark, "only-dark"],
          ] as const
        ).map(([id, only]) => (
          <Photo key={id} id={id} alt={alt ? alt[id] : ""} sizes={sizes} position={position} className={only} eager={false} priority={priority} />
        ))
      )}
      {!one && priority && <script dangerouslySetInnerHTML={{ __html: SCENE_EAGER_SCRIPT }} />}
      {/* The light the place is seen in: warm sun by day, the evening sky by night (`scene-air`). */}
      <div aria-hidden="true" className="scene-air pointer-events-none absolute inset-0" />
    </div>
  );
}

/**
 * What a main page opens with: one place, one line, one thing to do.
 *
 * The photograph is the page's sky, edge to edge, and it melts into the
 * page's own colour where the words begin — white by day, black by night, as
 * on Solon (`scene-melt` in globals.css). On a phone the picture takes the
 * part of the screen the words leave; from 80rem it is the whole scene and the
 * words stand on it, on a shade only where they are (`scene-shade`). `calm` is
 * the shorter opener of a tool page, where the day's action has to be on the
 * first screen; `band` is a learner's page's, its work first.
 *
 * ONE HEADLINE. The `h1` is the only text at this size on the screen; the
 * line under it is body text. `children` is the scene's ONE action, and
 * nothing else belongs there.
 *
 * Rendered OUTSIDE `Shell`: the shell is a 72rem column, and a scene is as
 * wide as the window. Its own words sit on the shell's column.
 *
 * The pictures, their sizes and their credits come from
 * `lib/config/photos.ts`; this component knows no file. The credit on the
 * picture's corner names whoever took the one the theme is showing.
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
  night = false,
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
  /** `band`: a learner's page — its words and action first, the photograph a short band under them. */
  size?: "full" | "calm" | "band";
  position?: string;
  /** One night photograph for both themes: seen in the evening's light, and where its words stand on it the scene wears the dark theme in either (`scene-night`). */
  night?: boolean;
  children?: React.ReactNode;
}) {
  // A LEARNER'S PAGE OPENS ON ITS WORK. The page's name, one line and the
  // action are the first screen; the place is a short band above them. The
  // full-screen photograph put the action at the foot of a phone's screen,
  // and the owner took it off «Mein Bereich» and «Üben» (2026-12-16/17).
  //
  // THE BAND IS THE PAGE'S SKY, NOT A PICTURE ON IT. Edge to edge under the
  // header, it melts into the page's own colour (`scene-band`), and the
  // page's name starts in that melt: a boxed photograph between the button
  // and the content read as a stock-photo slot (owner, 2026-12-18).
  if (size === "band") {
    return (
      <section data-scene="band" className="scene-ink relative isolate">
        <div className="scene-band scene-melt relative overflow-hidden">
          <ScenePhoto light={light} dark={dark} alt={null} priority position={position} night={night} sizes="100vw" />
          <SceneCredit light={light} dark={dark} photos={photos} creditHref={creditHref} />
        </div>
        <div className="scene-under relative mx-auto w-full max-w-shell px-5 pb-2 sm:px-8">
          {typeof kicker === "string" ? <p className="kicker mb-0">{kicker}</p> : kicker}
          <h1 className={`headline text-title ${kicker ? "mt-3" : ""}`}>{title}</h1>
          {lead && <p className="mb-0 mt-3 max-w-measure text-lead leading-relaxed text-fg-secondary">{lead}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </section>
    );
  }
  const full = size === "full";
  // ON A PHONE THE PLACE IS ABOVE THE WORDS, NOT UNDER THEM. The picture gets
  // the part of the screen the words leave (`scene-stage`), so a wide
  // photograph is cropped to that part and its subject is in it, and it melts
  // into the page where the headline starts. Spread under the whole scene, a
  // phone showed the top of the picture (sky and treetops) and its subject
  // under a pale wash behind the words (owner, 2026-12-18). From 80rem the
  // picture is the whole scene again and the words stand on a shade beside it.
  return (
    <section data-scene={size} className={`scene-ink ${night ? "scene-night" : ""} relative isolate flex flex-col overflow-hidden ${full ? "scene-full" : "scene-calm"}`}>
      <div className="scene-stage scene-melt overflow-hidden">
        <ScenePhoto light={light} dark={dark} alt={photos.alt} priority position={position} night={night} />
        <SceneCredit light={light} dark={dark} photos={photos} creditHref={creditHref} />
      </div>
      <div className={`scene-under relative isolate w-full xl:pt-24 ${full ? "pb-6 sm:pb-12" : "pb-5 sm:pb-8"}`}>
      <div aria-hidden="true" className="scene-shade pointer-events-none absolute inset-0 -z-10" />
      <div className="scene-rise mx-auto w-full max-w-shell px-5 sm:px-8">
      <div className="scene-words">
        {typeof kicker === "string" ? <p className="kicker mb-0">{kicker}</p> : kicker}
        <h1 className={`headline max-w-[16ch] text-hero ${kicker ? "mt-3" : ""}`}>{title}</h1>
        {lead && <p className="mb-0 mt-4 max-w-[46ch] text-lead leading-relaxed text-fg-secondary">{lead}</p>}
        {children && <div className="mt-6 sm:mt-7">{children}</div>}
      </div>
      </div>
      </div>
    </section>
  );
}

/**
 * Whoever took the picture the theme is showing, linked to the Impressum's
 * list: what the licence asks for. Small, on the picture's top corner, on a
 * frosted chip of the page's colour (`scene-credit`): under the title it read
 * as the page's subtitle (owner, 2026-12-16), and as a line under a band it
 * made the band a stock-photo slot (2026-12-18).
 */
function SceneCredit({ light, dark, photos, creditHref }: { light: PhotoId; dark: PhotoId; photos: Dictionary["photos"]; creditHref: string }) {
  return (
    <p className="scene-credit m-0 text-caption leading-none">
      <Link href={creditHref} className="inline-flex min-h-6 items-center px-2 underline-offset-4 hover:text-fg-primary hover:underline">
        {light === dark ? (
          fill(photos.credit, { author: PHOTOS[light].author, licence: PHOTOS[light].licence })
        ) : (
          ([light, dark] as const).map((id, i) => (
            <span key={id} className={i === 0 ? "only-light" : "only-dark"}>
              {fill(photos.credit, { author: PHOTOS[id].author, licence: PHOTOS[id].licence })}
            </span>
          ))
        )}
      </Link>
    </p>
  );
}

/**
 * A photograph beside a page's title, for the pages that are an argument
 * rather than a place: the white paper, the method, the roadmap.
 *
 * Those pages opened on a headline and a rule and nothing else, and read as
 * documents filed on a website. The same catalogue the scenes use
 * (`lib/config/photos.ts`) gives each of them somewhere in Zürich to stand,
 * with the credit the licence asks for directly under the picture.
 *
 * Goes in `PageHeader`'s `aside`. Follows the theme like a scene does.
 */
export function HeaderPhoto({
  light,
  dark = light,
  photos,
  creditHref,
  position = "50% 50%",
  night = false,
}: {
  light: PhotoId;
  dark?: PhotoId;
  photos: Dictionary["photos"];
  creditHref: string;
  position?: string;
  night?: boolean;
}) {
  return (
    <figure className="m-0" data-header-photo>
      <div className="scene-frame relative aspect-video overflow-hidden rounded-control lg:aspect-3/2">
        <ScenePhoto light={light} dark={dark} alt={photos.alt} priority position={position} night={night} sizes="(min-width: 1024px) 42rem, 100vw" />
        <figcaption>
          <SceneCredit light={light} dark={dark} photos={photos} creditHref={creditHref} />
        </figcaption>
      </div>
    </figure>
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
