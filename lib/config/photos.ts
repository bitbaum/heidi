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
 * `src` IS A PATH UNDER `public/`, NOT AN IMPORT: it is the source the
 * variants are rendered from (`scripts/media/build-photos.mjs`) and the name
 * the loader looks them up by. With `NEXT_PUBLIC_MEDIA_BASE` set, a page's
 * `<img>` points at the bucket and never at this file (`lib/media/`); unset,
 * `next/image` optimises this file on the box, as before. `width` and
 * `height` are the file's own, which `next/image` lays out by.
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
    // Replaced on 2026-11-26: the blue-hour picture here before had building
    // cranes on its skyline. Author and licence read on this file's page that day.
    src: "/photos/zurich-blue-hour.webp",
    width: 1600,
    height: 900,
    file: "Dark Blue Zurich.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Dark_Blue_Zurich.jpg",
    author: "kuhnmi",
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
    // Replaced on 2026-11-26 (the second time): the hall before this was
    // mostly its roof on a phone. This one is the hall at eye level, its
    // arched windows at the far end. Author and licence read on its page that day.
    src: "/photos/zurich-hauptbahnhof-halle-tag.webp",
    width: 1920,
    height: 1280,
    file: "Zürich - Hauptbahnhof Zürich (48681924853).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_-_Hauptbahnhof_Z%C3%BCrich_(48681924853).jpg",
    author: "Fred Romero from Paris, France",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    changed: true,
  },
  stationDim: {
    // The same hall against the light: the dark theme's station. Read 2026-11-26.
    src: "/photos/zurich-hauptbahnhof-halle-gegenlicht.webp",
    width: 1920,
    height: 1218,
    file: "Zürich - Hauptbahnhof (16233218675).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_-_Hauptbahnhof_(16233218675).jpg",
    author: "Ingolf from Berlin, Deutschland",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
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
    // Replaced on 2026-11-26: the flat autumn shore before it showed a strip of hills and grey water on a phone.
    src: "/photos/zurichsee-glarner-alpen.webp",
    width: 1600,
    height: 900,
    file: "Glarner Alpen - Etzel - Pfannenstiel - Zürichsee - Saffa-Insel (Theaterspektakel) 2010-08-26 19-47-42.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Glarner_Alpen_-_Etzel_-_Pfannenstiel_-_Z%C3%BCrichsee_-_Saffa-Insel_(Theaterspektakel)_2010-08-26_19-47-42.jpg",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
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
    // Replaced on 2026-11-26: a hazy sky over a dark strip of land, empty on a phone.
    src: "/photos/bluemlisalp-night.webp",
    width: 1600,
    height: 900,
    file: "Sleep under a sky of a thousand stars at Blümlisalphütte.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Sleep_under_a_sky_of_a_thousand_stars_at_Bl%C3%BCmlisalph%C3%BCtte.jpg",
    author: "Deralpinbergsteiger",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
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
  tramEvening: {
    // The dark theme's tram: Bahnhofstrasse at the blue hour, flags out, the
    // street wet. Seen from behind, so no driver. Read 2026-11-26.
    src: "/photos/zurich-tram-bahnhofstrasse-abend.webp",
    width: 1920,
    height: 1440,
    file: "Zürich vbz Tram ( Ank kumar) 07.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_vbz_Tram_(_Ank_kumar)_07.jpg",
    author: "Ank Kumar",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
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
  /*
   * Places for the everyday scenes that opened on the old-town lane, and a
   * real Badi for the Badi (it opened on the lake). Chosen and read on
   * 2026-11-26: file, author and licence from each file's own record at
   * Wikimedia Commons. Each is a place, not a person.
   */
  badiDay: {
    src: "/photos/zurich-seebad-utoquai.webp",
    width: 1600,
    height: 1067,
    file: "Zürich - Utoquai Seebad - Zürichsee IMG 0848.JPG",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_-_Utoquai_Seebad_-_Z%C3%BCrichsee_IMG_0848.JPG",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  bakeryDay: {
    // Replaced on 2026-11-26: the Butterzöpfe before it stood behind a paper
    // label that a wide screen showed. These are braided loaves on a baker's
    // board, nothing written anywhere. Author and licence read on its page that day.
    src: "/photos/zopf-brett.webp",
    width: 1920,
    height: 1275,
    file: "Oster-Zopf Allerheiligenstriezel.JPG",
    page: "https://commons.wikimedia.org/wiki/File:Oster-Zopf_Allerheiligenstriezel.JPG",
    author: "Manfred Scheibelauer",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    changed: true,
  },
  guildHousesDay: {
    // The restaurant: the guild houses on the Limmatquai — the Rathaus, the
    // Haue and the Haus zum Rüden, decked out for Sechseläuten 2010 — where
    // Zurich eats out. Read 2026-11-26; the description on its page names the houses.
    src: "/photos/zurich-limmatquai-zunfthaeuser.webp",
    width: 1920,
    height: 1152,
    file: "Zürich - Münsterbrücke - Rathaus-Haue-Rüden IMG 0281.JPG",
    page: "https://commons.wikimedia.org/wiki/File:Z%C3%BCrich_-_M%C3%BCnsterbr%C3%BCcke_-_Rathaus-Haue-R%C3%BCden_IMG_0281.JPG",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  guildHousesNight: {
    // The same row of houses from nearly the same place, lit at night. Read 2026-11-26.
    src: "/photos/zurich-limmatquai-zunfthaeuser-nacht.webp",
    width: 1920,
    height: 1080,
    file: "Limmatquai at nighttime.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Limmatquai_at_nighttime.jpg",
    author: "Tiago Fioreze",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  clubDay: {
    // The Verein: a rowing club's boathouse on the lake at Mythenquai, in low
    // winter sun. Read 2026-11-26.
    src: "/photos/zurich-ruderclub-belvoir.webp",
    width: 1600,
    height: 1200,
    file: "Mythenquai - Belvoir Ruderclub 2015-01-05 15-53-21 (P7800).JPG",
    page: "https://commons.wikimedia.org/wiki/File:Mythenquai_-_Belvoir_Ruderclub_2015-01-05_15-53-21_(P7800).JPG",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  postDay: {
    src: "/photos/zurich-fraumuensterpost.webp",
    width: 1600,
    height: 1067,
    file: "Fraumünsterpost Zürich - Limmatquai 2012-10-06 12-33-30.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Fraum%C3%BCnsterpost_Z%C3%BCrich_-_Limmatquai_2012-10-06_12-33-30.jpg",
    author: "Roland zh",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  courtyardDay: {
    src: "/photos/zurich-erismannhof.webp",
    width: 1600,
    height: 900,
    file: "Wohnsiedlung Erismannhof Innenhof.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Wohnsiedlung_Erismannhof_Innenhof.jpg",
    author: "Paebi",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  /*
   * The dialect pages of the places the course pipeline starts with (Bern)
   * and of Liechtenstein. Author and licence read on each file's own page
   * at Wikimedia Commons (its API's extmetadata) on 2026-12-15. Both are
   * cropped to 16:9 from Commons' 1920-pixel rendering, so `changed`.
   */
  bernDay: {
    src: "/photos/bern-untertorbruecke.webp",
    width: 1600,
    height: 900,
    file: "Altstadt 09.JPG",
    page: "https://commons.wikimedia.org/wiki/File:Altstadt_09.JPG",
    author: "Geri340",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  vaduzDay: {
    src: "/photos/vaduz-schloss.webp",
    width: 1600,
    height: 900,
    file: "2018-10-05 Liechtenstein, Vaduz, Burg (KPFC) 01.jpg",
    page: "https://commons.wikimedia.org/wiki/File:2018-10-05_Liechtenstein,_Vaduz,_Burg_(KPFC)_01.jpg",
    author: "Rafael P. D. Suppmann",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  /*
   * The courses beyond Zurich (`COURSE_PHOTOS` below): Lausanne for Swiss
   * French, Lugano for Swiss Italian, Graubünden for Romansh. Chosen on
   * 2026-12-17; file, author and licence copied from each file's own page
   * at Wikimedia Commons (its wikitext) that day. Each is cropped to 16:9
   * from Commons' 1920-pixel rendering, so `changed`. Places, not people:
   * nobody stands at the metro's front window, and the travellers on the
   * platforms and the promenade are small and seen from afar.
   */
  lausanneMetro: {
    src: "/photos/lausanne-metro-m2.webp",
    width: 1600,
    height: 900,
    file: "Metro M2 Lausanne.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Metro_M2_Lausanne.jpg",
    author: "Gab01",
    licence: "Public domain",
    licenceUrl: null,
    changed: true,
  },
  lausanneOldTown: {
    src: "/photos/lausanne-escaliers-du-marche.webp",
    width: 1600,
    height: 900,
    file: "La Cathédrale de Lausanne et les Escaliers du Marché.jpg",
    page: "https://commons.wikimedia.org/wiki/File:La_Cath%C3%A9drale_de_Lausanne_et_les_Escaliers_du_March%C3%A9.jpg",
    author: "Pkoppenb",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  lausanneLake: {
    src: "/photos/lausanne-ouchy-leman.webp",
    width: 1600,
    height: 900,
    file: "Lac Léman @ Ouchy @ Lausanne (36079973364).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Lac_L%C3%A9man_@_Ouchy_@_Lausanne_(36079973364).jpg",
    author: "Guilhem Vellut from Annecy, France",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    changed: true,
  },
  lausanneStationNight: {
    src: "/photos/lausanne-gare-nuit.webp",
    width: 1600,
    height: 900,
    file: "Lausanne railway station at night.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Lausanne_railway_station_at_night.jpg",
    author: "Christophe95",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  luganoStation: {
    src: "/photos/lugano-stazione-binari.webp",
    width: 1600,
    height: 900,
    file: "Lugano railway station 01.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Lugano_railway_station_01.jpg",
    author: "Chris j wood",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    changed: true,
  },
  luganoStationNight: {
    src: "/photos/lugano-stazione-notte.webp",
    width: 1600,
    height: 900,
    file: "Bahnhof Lugano at night (2018).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Bahnhof_Lugano_at_night_(2018).jpg",
    author: "Hp.Baumeler",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  luganoLake: {
    src: "/photos/lago-di-lugano-monte-bre.webp",
    width: 1600,
    height: 900,
    file: "CH.TI.Lugano Lake-Lugano Monte-Brè 2021-04-17 16x9-R 16384x9216.jpg",
    page: "https://commons.wikimedia.org/wiki/File:CH.TI.Lugano_Lake-Lugano_Monte-Br%C3%A8_2021-04-17_16x9-R_16384x9216.jpg",
    author: "Roy Egloff",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  guardaDay: {
    src: "/photos/guarda-plazetta.webp",
    width: 1600,
    height: 900,
    file: "Engadinerhaus und hölzener Brunnen in Guarda.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Engadinerhaus_und_h%C3%B6lzener_Brunnen_in_Guarda.jpg",
    author: "JoachimKohler-HB",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
  churStation: {
    src: "/photos/chur-bahnhof-postauto.webp",
    width: 1600,
    height: 900,
    file: "Bahnhof und PostAuto-Station Chur.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Bahnhof_und_PostAuto-Station_Chur.jpg",
    author: "JoachimKohler-HB",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    changed: true,
  },
} as const satisfies Record<string, Photo>;

export type PhotoId = keyof typeof PHOTOS;
export const PHOTO_IDS = Object.keys(PHOTOS) as PhotoId[];

/** A photograph's source path, which every loader takes (`lib/media/`). */
export function photoSrc(id: PhotoId): string {
  return PHOTOS[id].src;
}
/**
 * The place a page opens with: a picture by day and one by night, or the same
 * picture twice. Ids only — the pictures, their authors and licences are the
 * list above.
 */
export type ScenePhotos = {
  light: PhotoId;
  dark: PhotoId;
  position?: string;
  /** One night photograph for both themes: the scene wears the dark theme in either (`scene-night`), as Solon's `alwaysDark`. */
  night?: boolean;
};

/**
 * The places one course's pages open with (`scenePhotos`, `coursePhotos`).
 *
 * BY COURSE ID, HERE, AND NOT IN THE COURSE'S PACK. A pack is the language —
 * what a learner learns, every line with its source — and is the same in any
 * deployment that teaches it. Which photograph opens its pages is what THIS
 * deployment shows (the rule at the top of this file), and the photographs,
 * their authors and their licences are this list, which the Impressum
 * renders. A pack that named a picture would hold an id of this deployment's
 * list, and changing a picture would mean editing the language. So the map is
 * beside the photographs it names, and a deployment replaces both at once.
 */
type CoursePhotos = {
  /** Where most of the course's scenes are said: a scene with no picture of its own and none for its domain opens here. */
  place: ScenePhotos;
  /** By domain. */
  domains?: Readonly<Record<string, ScenePhotos>>;
  /** By scene, where a picture shows that very place. */
  scenes?: Readonly<Record<string, ScenePhotos>>;
  /** The situations page: the place the course is spoken in. */
  situations: ScenePhotos;
  /** The reading page, where a quieter place than the course's own fits better; else `place`. */
  reading?: ScenePhotos;
  /** The front page, where another hour of the same place suits it better; else `place`. */
  home?: ScenePhotos;
};

/*
 * ZURICH GERMAN (`gsw-zh`), the deployment's own course: the photographs its
 * pages have opened with since 2026-11-26, unchanged.
 */

/**
 * The old town on the Limmat, by day and on a winter evening: where most of
 * everyday life in these scenes is said. (The lane of the old town before it,
 * removed 2026-11-26, showed a restaurant's name on a wide screen.)
 */
const ZURICH_CITY: ScenePhotos = { light: "zurichDay", dark: "limmatNight", position: "35% 50%" };
const ZURICH_COURTYARD: ScenePhotos = { light: "courtyardDay", dark: "courtyardDay", position: "40% 50%" };
/*
 * The Stadthaus hall, lit from within, in both themes. Its courtyard by
 * night (removed 2026-11-26) was mostly an orange art installation; no
 * outside view of the Stadthaus on Commons was better than this hall.
 */
const ZURICH_TOWN_HALL: ScenePhotos = { light: "townHallDay", dark: "townHallDay", position: "50% 50%" };

const ZURICH: CoursePhotos = {
  place: ZURICH_CITY,
  home: { light: "zurichDay", dark: "zurichNight", position: "35% 50%" },
  /*
   * The care scenes open on the lake under the Glarus Alps, and on the city
   * at the blue hour for a night shift: the two pictures of the hospital
   * itself were a dark office front behind a parked car, and a calm place in
   * good light is the better opener than a poor literal one (removed
   * 2026-11-26). A place photographed by day is shown in both themes: a night
   * picture of a bakery is not a better one.
   */
  domains: {
    care: { light: "lakeDay", dark: "zurichNight", position: "50% 50%" },
  },
  scenes: {
    /*
     * Bahnhofstrasse at the blue hour, in both themes. The tram by day before
     * it (removed 2026-11-26) showed its driver and a parked car; no daylight
     * tram on Commons was free of a face at the windscreen, a car or a shop's
     * name, and this one is seen from behind.
     */
    tram: { light: "tramEvening", dark: "tramEvening", position: "38% 50%", night: true },
    municipality: ZURICH_TOWN_HALL,
    // The station is what the first question of the scene asks for: its hall
    // at eye level by day, and against the light in the dark theme.
    "asking-the-way": { light: "stationDay", dark: "stationDim", position: "70% 50%" },
    // The Seebad Utoquai in evening light: a Badi, in the place a Zurich summer is spent.
    badi: { light: "badiDay", dark: "badiDay", position: "50% 60%" },
    bakery: { light: "bakeryDay", dark: "bakeryDay", position: "30% 50%" },
    // The guild houses on the Limmat, by day and lit at night: where the city eats out.
    restaurant: { light: "guildHousesDay", dark: "guildHousesNight", position: "72% 50%" },
    // The lake in the evening, sailing boats out: where an Apéro and a chat about the weather happen.
    apero: { light: "lakeDay", dark: "zurichNight", position: "50% 50%" },
    "small-talk": { light: "lakeDay", dark: "zurichNight", position: "50% 50%" },
    // A rowing club's boathouse: the Verein the scene joins.
    verein: { light: "clubDay", dark: "clubDay", position: "30% 50%" },
    "post-office": { light: "postDay", dark: "postDay", position: "88% 50%" },
    // A housing co-operative's courtyard: where neighbours, the laundry rota and the Bünzli meet.
    neighbours: ZURICH_COURTYARD,
    "laundry-room": ZURICH_COURTYARD,
    buenzli: ZURICH_COURTYARD,
  },
  // The guild houses on the Limmat, by day and lit at night: the city it is spoken in.
  situations: { light: "guildHousesDay", dark: "guildHousesNight", position: "72% 50%" },
  // The lake under the Glarus Alps by day, the old town on the Limmat by night: where Zurich reads.
  reading: { light: "lakeDay", dark: "limmatNight", position: "50% 50%" },
};

/*
 * SWISS FRENCH (`fr-ch`): Lausanne, where its scenes are set (the
 * relocation pack reads the City of Lausanne's own pages).
 */
const LAUSANNE_LAKE: ScenePhotos = { light: "lausanneLake", dark: "lausanneLake", position: "50% 50%" };
const LAUSANNE: CoursePhotos = {
  // The cathedral above the old town and the covered Escaliers du Marché: Lausanne itself.
  place: { light: "lausanneOldTown", dark: "lausanneOldTown", position: "35% 50%" },
  domains: { employers: LAUSANNE_LAKE, relocation: LAUSANNE_LAKE },
  scenes: {
    // The m2 metro, where asking the way ends («vous prenez le métro, c'est à un arrêt»); the
    // tram scene rides it too, the city's one rail line in this list.
    tram: { light: "lausanneMetro", dark: "lausanneMetro", position: "46% 50%" },
    "asking-the-way": { light: "lausanneMetro", dark: "lausanneMetro", position: "46% 50%" },
  },
  // The lake at Ouchy, mountains across it, by day; the station at dusk in the dark theme.
  situations: { light: "lausanneLake", dark: "lausanneStationNight", position: "50% 50%" },
};

/*
 * SWISS ITALIAN (`it-ch`): Lugano, where its scenes are said («a counter
 * in Lugano or Bellinzona», `it-ch-everyday.ts`).
 */
const LUGANO_LAKE: ScenePhotos = { light: "luganoLake", dark: "luganoLake", position: "52% 50%" };
const LUGANO: CoursePhotos = {
  place: LUGANO_LAKE,
  scenes: {
    // «Alla stazione», a ticket to Locarno: the platforms at Lugano by day, and lit at night.
    tram: { light: "luganoStation", dark: "luganoStationNight", position: "45% 50%" },
  },
  situations: LUGANO_LAKE,
};

/*
 * ROMANSH (`rm`): Graubünden. Its first steps arrive in Chur («Bainvegni a
 * Cuira!»), where the trains and the post buses meet; its everyday opens in
 * Guarda, at an Engadine house on its village square (its Commons page).
 */
const GRAUBUENDEN: CoursePhotos = {
  place: { light: "guardaDay", dark: "guardaDay", position: "55% 50%" },
  scenes: {
    // «Nua è la staziun?» and «cura parta il proxim bus?»: Chur's station, trains below, the post bus deck above.
    "rm-way": { light: "churStation", dark: "churStation", position: "45% 50%" },
  },
  // The lake of Sils in the Engadine, by day and at dusk: already in the list for the languages page.
  situations: { light: "silsDay", dark: "silsDusk", position: "50% 50%" },
};

/*
 * SWISS STANDARD GERMAN (`de-ch`): Bern and Lucerne, already in the list
 * for the dialect pages and the essays.
 */
const BERN_LUCERNE: CoursePhotos = {
  place: { light: "bernDay", dark: "bernDay", position: "50% 50%" },
  domains: { employers: { light: "luzernDay", dark: "luzernNight", position: "52% 50%" } },
  situations: { light: "luzernDay", dark: "luzernNight", position: "52% 50%" },
};

/**
 * A course with no pictures of its own here: Switzerland's lakes and Alps,
 * which say no town. Never Zurich's — a Zurich tram over a ticket to
 * Locarno said the wrong place (2026-12-17).
 */
const SWITZERLAND: CoursePhotos = {
  place: { light: "silsDay", dark: "silsDusk", position: "50% 50%" },
  situations: { light: "aletschDay", dark: "alpsNight", position: "50% 50%" },
};

/** By course id (`lib/course/registry.ts`). A course not named here opens on `SWITZERLAND`. */
export const COURSE_PHOTOS: Readonly<Record<string, CoursePhotos>> = {
  "gsw-zh": ZURICH,
  "fr-ch": LAUSANNE,
  "it-ch": LUGANO,
  rm: GRAUBUENDEN,
  "de-ch": BERN_LUCERNE,
};

/** The places a course's pages open with: its own, or Switzerland's. */
export function coursePhotos(course: string): CoursePhotos {
  return COURSE_PHOTOS[course] ?? SWITZERLAND;
}

/** The place the front page stands in: where the visitor's course is spoken. */
export function homePhotos(course: string): ScenePhotos {
  const photos = coursePhotos(course);
  return photos.home ?? photos.place;
}

/**
 * The place the reading page opens with, in its course. It named Zurich's lake
 * and the Limmat by night for every course, so a learner of Swiss French read
 * under Zurich (2026-12-18); a course with no reading place of its own opens on
 * its own place.
 */
export function readingPhotos(course: string): ScenePhotos {
  const photos = coursePhotos(course);
  return photos.reading ?? photos.place;
}

/**
 * The place a situation opens with (`situations/[id]/page.tsx`), in its
 * course: by scene where a picture shows that very place, else by the scene's
 * domain, else the place the course is spoken in.
 */
export function scenePhotos(scene: string, domain: string, course: string): ScenePhotos {
  const photos = coursePhotos(course);
  return photos.scenes?.[scene] ?? photos.domains?.[domain] ?? photos.place;
}

/**
 * A dialect area's page opens with a picture of its place, where the list
 * has one: Bern's old town, the Valais (the Aletsch glacier by day, the
 * Matterhorn at night), Vaduz castle. An area without one shows none; a
 * picture of somewhere else would say the wrong place.
 */
export const AREA_PHOTOS: Readonly<Record<string, ScenePhotos>> = {
  baerndueuetsch: { light: "bernDay", dark: "bernDay", position: "50% 50%" },
  wallisertitsch: { light: "aletschDay", dark: "matterhornNight", position: "50% 50%" },
  liechtensteinerisch: { light: "vaduzDay", dark: "vaduzDay", position: "45% 50%" },
};
