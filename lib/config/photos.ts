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
    src: "/photos/zurich-schipfe.webp",
    width: 1600,
    height: 900,
    file: "Zürich - Schipfe - Lindenhof IMG 1104.JPG",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_-_Schipfe_-_Lindenhof_IMG_1104.JPG",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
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
   * were read on the file's own page at Wikimedia Commons on 2026-11-25
   * (the ones named in the note further down, on 2026-11-26). The
   * two night skies are named for what their pages say they show — the Alps —
   * and for no particular valley.
   */
  stationDay: {
    src: "/photos/zurich-hauptbahnhof.webp",
    width: 1600,
    height: 900,
    file: "Zürich (Schweiz), Bahnhof -- 2011 -- 1386.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_(Schweiz),_Bahnhof_--_2011_--_1386.jpg",
    author: "Dietmar Rabich",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  luzernDay: {
    src: "/photos/luzern-kapellbruecke.webp",
    width: 1600,
    height: 900,
    file: "Luzern Kapellbruecke.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Luzern_Kapellbruecke.jpg",
    author: "Ikiwaner",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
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
  laneDay: {
    src: "/photos/zurich-augustinergasse.webp",
    width: 1600,
    height: 900,
    file: "Zürich Augustinergasse 02.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_Augustinergasse_02.jpg",
    author: "Balise42",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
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
  /*
   * The places situations open with (`scenePhotos` below), and three openers
   * replaced on 2026-11-26 because a crane, a scaffold or a flat grey sky was
   * the first thing in them. Author and licence of each were read from the
   * file's own record at Wikimedia Commons that day.
   */
  tramDay: {
    src: "/photos/zurich-tram.webp",
    width: 1600,
    height: 900,
    file: "Zürich Switzerland Tram-Line-6-01.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_Switzerland_Tram-Line-6-01.jpg",
    author: "CEphoto, Uwe Aranas",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  townHallDay: {
    src: "/photos/zurich-stadthaus-hall.webp",
    width: 1600,
    height: 900,
    file: "Zürich Stadthaus(Ank Kumar ) 08.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_Stadthaus(Ank_Kumar_)_08.jpg",
    author: "Ank Kumar",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  townHallNight: {
    src: "/photos/zurich-stadthaus-court.webp",
    width: 1600,
    height: 900,
    file: "Zürich Stadthaus(Ank Kumar ) 02.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_Stadthaus(Ank_Kumar_)_02.jpg",
    author: "Ank Kumar",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  hospitalDusk: {
    src: "/photos/zurich-spital-dusk.webp",
    width: 1600,
    height: 900,
    file: "University Hospital of Zürich (Universitätsspital Zürich, USZ) (Ank Kumar, Infosys Limited) 09.jpg",
    page: "https://commons.wikimedia.org/wiki/File:University_Hospital_of_Z%C3%BCrich_(Universit%C3%A4tsspital_Z%C3%BCrich,_USZ)_(Ank_Kumar,_Infosys_Limited)_09.jpg",
    author: "Ank Kumar",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  hospitalNight: {
    src: "/photos/zurich-spital-evening.webp",
    width: 1600,
    height: 900,
    file: "University Hospital of Zürich (Universitätsspital Zürich, USZ) (Ank Kumar, Infosys Limited) 03.jpg",
    page: "https://commons.wikimedia.org/wiki/File:University_Hospital_of_Z%C3%BCrich_(Universit%C3%A4tsspital_Z%C3%BCrich,_USZ)_(Ank_Kumar,_Infosys_Limited)_03.jpg",
    author: "Ank Kumar",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
} as const satisfies Record<string, Photo>;

export type PhotoId = keyof typeof PHOTOS;
export const PHOTO_IDS = Object.keys(PHOTOS) as PhotoId[];

/**
 * The place a situation opens with (`situations/[id]/page.tsx`): by scene
 * where a picture shows that very place, else by the scene's domain, else the
 * city. Ids only — the pictures, their authors and licences are the list above.
 */
type ScenePhotos = { light: PhotoId; dark: PhotoId; position?: string };

/** A lane of the old town: where most of everyday life in these scenes is said. */
const CITY: ScenePhotos = { light: "laneDay", dark: "limmatNight", position: "50% 30%" };
/** By domain: the care scenes are a shift in a house where the lights stay on. */
const DOMAIN_PHOTOS: Readonly<Record<string, ScenePhotos>> = {
  care: { light: "hospitalDusk", dark: "hospitalNight", position: "60% 50%" },
};
const TOWN_HALL: ScenePhotos = { light: "townHallDay", dark: "townHallNight", position: "50% 50%" };
/** By scene, where a picture shows that very place. */
const SCENE_PHOTOS: Readonly<Record<string, ScenePhotos>> = {
  tram: { light: "tramDay", dark: "zurichNight", position: "40% 50%" },
  municipality: TOWN_HALL,
};

/** The opener of the practice page: the station everybody in these scenes passes through. */
export const PRACTICE_PHOTOS: ScenePhotos = { light: "stationDay", dark: "zurichNight", position: "55% 50%" };

export function scenePhotos(scene: string, domain: string): ScenePhotos {
  return SCENE_PHOTOS[scene] ?? DOMAIN_PHOTOS[domain] ?? CITY;
}
