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
 * because this is where a handful of small files can live; media belongs in object
 * storage, and the day it moves there only this string changes — no component
 * reads a file or imports an image. (A remote `src` also needs its host in
 * `images.remotePatterns` in `next.config.mjs`.) `width` and `height` are the
 * file's own, which `next/image` needs for an address it cannot measure.
 */
export type PhotoLicence = "Public domain" | "CC0 1.0" | "CC BY 2.0" | "CC BY 4.0" | "CC BY-SA 2.0" | "CC BY-SA 3.0" | "CC BY-SA 4.0";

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
  /*
   * One place per main page, by day and by night (`shared/scene.tsx`), and one
   * for the end of a sitting (`shared/ending.tsx`). Author and licence of each
   * were read on the file's own page at Wikimedia Commons on 2026-11-25. The
   * two night skies are named for what their pages say they show — the Alps —
   * and for no particular valley.
   */
  bernDay: {
    src: "/photos/bern-day.webp",
    width: 1600,
    height: 900,
    file: "Blick von der Kirchfeldbrücke Bern.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Blick_von_der_Kirchfeldbr%C3%BCcke_Bern.jpg",
    author: "JoachimKohler-HB",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  bernNight: {
    src: "/photos/bern-night.webp",
    width: 1600,
    height: 900,
    file: "Blue hour in Bern 2024.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Blue_hour_in_Bern_2024.jpg",
    author: "karlheinz klingbeil",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    changed: true,
  },
  luzernDay: {
    src: "/photos/luzern-day.webp",
    width: 1600,
    height: 900,
    file: "Luzern Wasserturm Kapellbrücke-20130829-RM-104703.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Luzern_Wasserturm_Kapellbr%C3%BCcke-20130829-RM-104703.jpg",
    author: "Reinhold Möller (Ermell)",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  luzernNight: {
    src: "/photos/luzern-night.webp",
    width: 1600,
    height: 900,
    file: "Kapellbrücke in Luzern1.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Kapellbr%C3%BCcke_in_Luzern1.jpg",
    author: "Bohyunlee",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  lauterbrunnenDay: {
    src: "/photos/lauterbrunnen-day.webp",
    width: 1600,
    height: 900,
    file: "Lauterbrunnen Valley (50105559891).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Lauterbrunnen_Valley_(50105559891).jpg",
    author: "kuhnmi",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    changed: true,
  },
  alpsStars: {
    src: "/photos/alps-stars.webp",
    width: 1600,
    height: 900,
    file: "Stars and Alps.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Stars_and_Alps.jpg",
    author: "Eddie basler",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  limmatDay: {
    src: "/photos/limmat-day.webp",
    width: 1600,
    height: 900,
    file: "Zürich - Lindenhof - Limmat - rechtsseitige Altstadt.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_-_Lindenhof_-_Limmat_-_rechtsseitige_Altstadt.jpg",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  limmatNight: {
    src: "/photos/limmat-night.webp",
    width: 1600,
    height: 900,
    file: "Limmat und Altstadt Zürich an einem Winterabend.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Limmat_und_Altstadt_Z%C3%BCrich_an_einem_Winterabend.jpg",
    author: "Barbara Steinemann",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  lakeDay: {
    src: "/photos/zurichsee-day.webp",
    width: 1600,
    height: 900,
    file: "Albis-Uetliberg - Zürichsee - Strandbad Tiefenbrunnen 2011-10-26 14-26-46.JPG",
    page: "https://commons.wikimedia.org/wiki/File:Albis-Uetliberg_-_Z%C3%BCrichsee_-_Strandbad_Tiefenbrunnen_2011-10-26_14-26-46.JPG",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  lakeDawn: {
    src: "/photos/zurichsee-dawn.webp",
    width: 1600,
    height: 900,
    file: "CHE — ZH — Zürich — Enge — Mythenquai — Sonnenaufgang am Zürichsee 2019-03-22 (flickr 32569691157).jpg",
    page: "https://commons.wikimedia.org/wiki/File:CHE_%E2%80%94_ZH_%E2%80%94_Z%C3%BCrich_%E2%80%94_Enge_%E2%80%94_Mythenquai_%E2%80%94_Sonnenaufgang_am_Z%C3%BCrichsee_2019-03-22_(flickr_32569691157).jpg",
    author: "Thomas Woodtli",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    changed: true,
  },
  silsDay: {
    src: "/photos/sils-day.webp",
    width: 1600,
    height: 900,
    file: "2011-08-01 10-31-42 Switzerland Segl-Maria.jpg",
    page: "https://commons.wikimedia.org/wiki/File:2011-08-01_10-31-42_Switzerland_Segl-Maria.jpg",
    author: "Hansueli Krapf",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  silsDusk: {
    src: "/photos/sils-dusk.webp",
    width: 1600,
    height: 900,
    file: "Tree silhoutte at lake sils.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Tree_silhoutte_at_lake_sils.jpg",
    author: "Kuhnmi",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  aletschDay: {
    src: "/photos/aletsch-day.webp",
    width: 1600,
    height: 900,
    file: "Glacier d'Aletsch.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Glacier_d'Aletsch.jpg",
    author: "Gzzz",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  alpsNight: {
    src: "/photos/alps-night.webp",
    width: 1600,
    height: 900,
    file: "Blood Moon, Planets and Milky Way (41890911590).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Blood_Moon,_Planets_and_Milky_Way_(41890911590).jpg",
    author: "Kaustav Ghose",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    changed: true,
  },
  matterhornDusk: {
    src: "/photos/matterhorn-dusk.webp",
    width: 1600,
    height: 900,
    file: "043 Matterhorn reflecting in Stellisee at sunset Photo by Giles Laurent.jpg",
    page: "https://commons.wikimedia.org/wiki/File:043_Matterhorn_reflecting_in_Stellisee_at_sunset_Photo_by_Giles_Laurent.jpg",
    author: "Giles Laurent",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  matterhornNight: {
    src: "/photos/matterhorn-night.webp",
    width: 1600,
    height: 900,
    file: "Milky way over the Stellisee and view of the Matterhorn.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Milky_way_over_the_Stellisee_and_view_of_the_Matterhorn.jpg",
    author: "Jean Schmitt",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
} as const satisfies Record<string, Photo>;

export type PhotoId = keyof typeof PHOTOS;
export const PHOTO_IDS = Object.keys(PHOTOS) as PhotoId[];
