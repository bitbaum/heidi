/**
 * Every photograph on the site, with who made it and under what licence.
 *
 * ONE LIST, so the credits cannot miss a picture a page uses: a page takes its
 * photo from here, and the Impressum renders this. `photos.test.ts` fails when
 * an entry has no author, no licence or no source page, when the licence is
 * not one of the kinds named below, or when its file is not there.
 *
 * WHAT MAY BE LISTED. Public domain, CC0, CC BY or CC BY-SA, read on the
 * file's own page at Wikimedia Commons — never "all rights reserved", never a
 * licence that is unclear, and no picture whose subject is an identifiable
 * person.
 *
 * IN `config/` because which pictures open the site is a fact about THIS
 * deployment — Zürich, its lake — and is replaced wholesale with it
 * (`variety/leak.test.ts`).
 *
 * `src` IS AN ADDRESS, NOT AN IMPORT. Today it is a path under `public/`,
 * because this is where two small files can live; media belongs in object
 * storage, and the day it moves there only this string changes — no component
 * reads a file or imports an image. (A remote `src` also needs its host in
 * `images.remotePatterns` in `next.config.mjs`.) `width` and `height` are the
 * file's own, which `next/image` needs for an address it cannot measure.
 */
export type PhotoLicence = "Public domain" | "CC0 1.0" | "CC BY 2.0" | "CC BY 4.0" | "CC BY-SA 3.0" | "CC BY-SA 4.0";

export type Photo = {
  src: string;
  width: number;
  height: number;
  /** The file's name at Wikimedia Commons. */
  file: string;
  /** Its page there: where the author and the licence can be checked. */
  page: string;
  author: string;
  licence: PhotoLicence;
  /** Null only for the public domain, which has no licence text to link. */
  licenceUrl: string | null;
  /** Whether this copy differs from the original — CC BY asks that it be said. */
  changed: boolean;
};

export const PHOTOS = {
  zurichDay: {
    src: "/photos/zurich-day.webp",
    width: 1600,
    height: 900,
    file: "Zürichsee Dezember 2020.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrichsee_Dezember_2020.jpg",
    author: "albinfo",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    changed: true,
  },
  zurichNight: {
    src: "/photos/zurich-night.webp",
    width: 1600,
    height: 900,
    file: "Zurich during Blue Hour (44006539702).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Zurich_during_Blue_Hour_(44006539702).jpg",
    author: "kuhnmi (Michael Kuhn)",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    changed: true,
  },
} as const satisfies Record<string, Photo>;

export type PhotoId = keyof typeof PHOTOS;
export const PHOTO_IDS = Object.keys(PHOTOS) as PhotoId[];
