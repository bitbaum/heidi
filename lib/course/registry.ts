/**
 * The courses this product holds — the one list.
 *
 * A COURSE is a taught variety, explained in the learner's language. The
 * variety pack (`lib/variety/packs/`) says what the language IS; the course
 * says that somebody can enrol in it, under which stable id their progress is
 * kept, and how a learner enters it:
 *
 *   `sibling`  from a language they already have that is close to it. The
 *              level of an item is how far it sits from that language.
 *   `zero`     from nothing. The level of an item is declared on the item.
 *
 * WHY THIS FILE IMPORTS NO PACK. It is read by the browser (every stored
 * record names its course) and a pack is thousands of lines of language data.
 * A course names its pack by tag; `lib/variety/active.ts` resolves the tag.
 *
 * AN ID IS PERMANENT. It is written into browser storage and database rows.
 * Renaming one orphans what was stored under it.
 */

/** Stable, lowercase, hyphenated. Never contains `/`: see `scopedId`. */
export type CourseId = string;

/** How a learner enters a course, which decides where an item's level comes from. */
export type EntryMode = "sibling" | "zero";

/**
 * What the interface calls the course, in one interface language.
 *
 * `name` as it stands alone («Which one is {variety}?»), `in` as the phrase
 * for speaking or writing it («Say it {varietyIn}»: «auf Zürichdeutsch»,
 * «по-цюрихски»). A language whose sentences need more declares the forms
 * its strings use in `forms`, by token name: Russian cases
 * (`varietyGen` «цюрихского», `varietyPrep` «цюрихском»), Italian articles
 * (`theVariety` «lo zurighese», `ofTheVariety` «dello zurighese»). Every
 * course must give every form its locale's strings use; a test holds that.
 * Each token also exists capitalised (`{Variety}`, `{VarietyIn}` …).
 *
 * `short` is the name where the header has room for a word or two (the
 * course switcher beside the menu and the account): the language without
 * «Swiss», which every course here is («Französisch», «français»). Absent
 * where `name` is short already. Never in a sentence: `name` and the forms
 * are for those.
 */
export type CourseNames = { name: string; in: string; short?: string; forms?: Readonly<Record<string, string>> };

export type Course = {
  id: CourseId;
  /** The `tag` of the variety pack this course teaches. */
  pack: string;
  entry: EntryMode;
  /**
   * The language the course's meanings are written in: its pack's first
   * bridge (`bridgeLanguageTag`). Here as well, so the browser can say what a
   * course is explained in without loading a pack (`read-in.ts`);
   * `read-in.test.ts` holds the two equal.
   */
  bridge: "de" | "en";
  /** By interface locale. A locale missing here reads the English names. */
  names: { en: CourseNames } & Partial<Record<string, CourseNames>>;
  /**
   * `building`: a deployment CAN be built for it (`NEXT_PUBLIC_HEIDI_COURSE`)
   * so its content can be looked at, but it is not offered to learners and
   * never the default. Absent: live.
   */
  status?: "building";
};

export const COURSES: readonly Course[] = [
  {
    id: "gsw-zh",
    pack: "gsw-u-sd-chzh",
    entry: "sibling",
    bridge: "de",
    names: {
      en: { name: "Zurich German", in: "in Zurich German" },
      de: { name: "Zürichdeutsch", in: "auf Zürichdeutsch" },
      gsw: { name: "Züridütsch", in: "uf Züridütsch" },
      fr: { name: "zurichois", in: "en zurichois" },
      it: { name: "zurighese", in: "in zurighese", forms: { theVariety: "lo zurighese", ofTheVariety: "dello zurighese" } },
      // With the article written out, as Italian does: «il» is «l'» before a vowel («l'englais»), which «il {variety}» in a sentence could not know.
      rm: { name: "tudestg da Turitg", in: "en tudestg da Turitg", forms: { theVariety: "il tudestg da Turitg", ofTheVariety: "dal tudestg da Turitg" } },
      // The whole name, noun included: strings say «на {varietyPrep}», never
      // «на {varietyPrep} немецком», which doubled the noun for every other
      // course («на швейцарском литературном немецком немецком»).
      ru: {
        name: "цюрихский немецкий",
        in: "по-цюрихски",
        short: "цюрихский",
        forms: { varietyGen: "цюрихского немецкого", varietyDat: "цюрихскому немецкому", varietyPrep: "цюрихском немецком", varietyIns: "цюрихским немецким" },
      },
    },
  },
  {
    // A09: Swiss Standard German from zero. Offered since 2026-12-24 (owner's decision: ship what is
    // written, review it while people learn); see `lib/variety/packs/de-ch.ts`.
    id: "de-ch",
    pack: "de-CH",
    entry: "zero",
    bridge: "en",
    names: {
      en: { name: "Swiss Standard German", in: "in Swiss Standard German", short: "Standard German" },
      de: { name: "Schweizer Hochdeutsch", in: "auf Schweizer Hochdeutsch", short: "Hochdeutsch" },
      gsw: { name: "Schwiizer Hochdütsch", in: "uf Schwiizer Hochdütsch", short: "Hochdütsch" },
      fr: { name: "allemand standard suisse", in: "en allemand standard suisse", short: "allemand" },
      it: {
        name: "tedesco standard svizzero",
        in: "in tedesco standard svizzero",
        short: "tedesco",
        forms: { theVariety: "il tedesco standard svizzero", ofTheVariety: "del tedesco standard svizzero" },
      },
      rm: { name: "tudestg standard svizzer", in: "en tudestg standard svizzer", short: "tudestg", forms: { theVariety: "il tudestg standard svizzer", ofTheVariety: "dal tudestg standard svizzer" } },
      ru: {
        name: "швейцарский литературный немецкий",
        in: "на швейцарском литературном немецком",
        short: "немецкий",
        forms: {
          varietyGen: "швейцарского литературного немецкого",
          varietyDat: "швейцарскому литературному немецкому",
          varietyPrep: "швейцарском литературном немецком",
          varietyIns: "швейцарским литературным немецким",
        },
      },
    },
  },
  {
    // Swiss Italian from zero: Standard Italian as used in Ticino, the Swiss words marked, no dialect. Building, not offered; see `lib/variety/packs/it-ch.ts`.
    id: "it-ch",
    pack: "it-CH",
    entry: "zero",
    bridge: "en",
    status: "building",
    names: {
      en: { name: "Swiss Italian", in: "in Swiss Italian" },
      de: { name: "Schweizer Italienisch", in: "auf Schweizer Italienisch", short: "Italienisch" },
      gsw: { name: "Schwiizer Italiänisch", in: "uf Schwiizer Italiänisch", short: "Italiänisch" },
      fr: { name: "italien de Suisse", in: "en italien de Suisse", short: "italien" },
      it: {
        name: "italiano svizzero",
        in: "in italiano svizzero",
        short: "italiano",
        forms: { theVariety: "l'italiano svizzero", ofTheVariety: "dell'italiano svizzero" },
      },
      rm: { name: "talian svizzer", in: "en talian svizzer", short: "talian", forms: { theVariety: "il talian svizzer", ofTheVariety: "dal talian svizzer" } },
      ru: {
        name: "швейцарский итальянский",
        in: "на швейцарском итальянском",
        short: "итальянский",
        forms: {
          varietyGen: "швейцарского итальянского",
          varietyDat: "швейцарскому итальянскому",
          varietyPrep: "швейцарском итальянском",
          varietyIns: "швейцарским итальянским",
        },
      },
    },
  },
  {
    // Swiss French from zero. Offered since 2026-12-24, with Swiss Standard German; see `lib/variety/packs/fr-ch.ts`.
    id: "fr-ch",
    pack: "fr-CH",
    entry: "zero",
    bridge: "en",
    names: {
      en: { name: "Swiss French", in: "in Swiss French" },
      de: { name: "Schweizer Französisch", in: "auf Schweizer Französisch", short: "Französisch" },
      gsw: { name: "Schwiizer Französisch", in: "uf Schwiizer Französisch", short: "Französisch" },
      fr: { name: "français de Suisse romande", in: "en français de Suisse romande", short: "français" },
      it: {
        name: "francese svizzero",
        in: "in francese svizzero",
        short: "francese",
        forms: { theVariety: "il francese svizzero", ofTheVariety: "del francese svizzero" },
      },
      rm: { name: "franzos svizzer", in: "en franzos svizzer", short: "franzos", forms: { theVariety: "il franzos svizzer", ofTheVariety: "dal franzos svizzer" } },
      ru: {
        name: "швейцарский французский",
        in: "на швейцарском французском",
        short: "французский",
        forms: {
          varietyGen: "швейцарского французского",
          varietyDat: "швейцарскому французскому",
          varietyPrep: "швейцарском французском",
          varietyIns: "швейцарским французским",
        },
      },
    },
  },
  {
    // Romansh (Rumantsch Grischun) from zero. Building, not offered; see `lib/variety/packs/rm.ts`
    // for why RG and not an idiom. `rm.in` is the Pledari Grond's «auf Romanisch» → «per rumantsch».
    id: "rm",
    pack: "rm",
    entry: "zero",
    bridge: "en",
    status: "building",
    names: {
      en: { name: "Romansh", in: "in Romansh" },
      de: { name: "Rätoromanisch", in: "auf Rätoromanisch" },
      gsw: { name: "Rätoromanisch", in: "uf Rätoromanisch" },
      fr: { name: "romanche", in: "en romanche" },
      it: { name: "romancio", in: "in romancio", forms: { theVariety: "il romancio", ofTheVariety: "del romancio" } },
      rm: { name: "rumantsch", in: "per rumantsch", forms: { theVariety: "il rumantsch", ofTheVariety: "dal rumantsch" } },
      ru: {
        name: "романшский",
        in: "по-романшски",
        forms: { varietyGen: "романшского", varietyDat: "романшскому", varietyPrep: "романшском", varietyIns: "романшским" },
      },
    },
  },
  {
    // English for people here who read German: the first course explained in German (`lib/variety/packs/en.ts`).
    id: "en",
    pack: "en",
    entry: "zero",
    bridge: "de",
    names: {
      en: { name: "English", in: "in English" },
      de: { name: "Englisch", in: "auf Englisch" },
      gsw: { name: "Änglisch", in: "uf Änglisch" },
      fr: { name: "anglais", in: "en anglais" },
      it: { name: "inglese", in: "in inglese", forms: { theVariety: "l'inglese", ofTheVariety: "dell'inglese" } },
      rm: { name: "englais", in: "en englais", forms: { theVariety: "l'englais", ofTheVariety: "da l'englais" } },
      ru: { name: "английский", in: "по-английски", forms: { varietyGen: "английского", varietyDat: "английскому", varietyPrep: "английском", varietyIns: "английским" } },
    },
  },
];

/**
 * The pairs that may be learnt together (`choice.ts`). One, the A13 pilot:
 * Zurich German spoken, Swiss Standard German read and written. Here, beside
 * the ids, so no file outside the list of courses names one.
 */
export const COURSE_PAIRS: readonly (readonly [CourseId, CourseId])[] = [["gsw-zh", "de-ch"]];

/** Whether learners may be offered a course: in `COURSES` and not `building`. */
export function offered(course: Pick<Course, "status">): boolean {
  return course.status !== "building";
}

/**
 * The course every record stored before courses existed belongs to.
 *
 * Its ids and keys are written BARE (see `scopedId`), which is what keeps
 * every record a learner already has valid without rewriting one of them.
 * This never changes, whatever is added to `COURSES` and in whatever order.
 */
export const DEFAULT_COURSE: Course = COURSES[0]!;

/**
 * The course a deployment serves, from `NEXT_PUBLIC_HEIDI_COURSE`.
 *
 * ONE COURSE PER DEPLOYMENT FIRST. The cheapest way to a second course is a
 * second deployment of the same code with this one variable set: no course
 * switcher, no shared progress table to re-key, no grant that silently
 * widens (`docs/plumbing-architecture.md` §3 lists what sharing one
 * deployment would take). Unset means the default course, so nothing changes
 * for the deployment that exists. A value that names no course is a broken
 * deployment, and it fails the build here rather than serving the wrong
 * language under the right name.
 */
export function courseFromEnv(value: string | undefined): Course {
  const id = value?.trim();
  if (!id) return DEFAULT_COURSE;
  const course = courseById(id);
  if (!course) throw new Error(`NEXT_PUBLIC_HEIDI_COURSE names "${id}", which is not one of: ${COURSES.map((c) => c.id).join(", ")}`);
  return course;
}

/**
 * The course this build serves. Written out in full so Next.js puts the
 * value into the browser's code too: every stored record names its course,
 * and server and browser must agree on it.
 */
export const ACTIVE_COURSE: Course = courseFromEnv(process.env.NEXT_PUBLIC_HEIDI_COURSE);

export function courseById(id: unknown): Course | undefined {
  return typeof id === "string" ? COURSES.find((c) => c.id === id) : undefined;
}

/**
 * Which course a stored record belongs to, from what the record says.
 *
 * Three things were written over time and all three are read: nothing at all
 * (before courses: the default course), the TAG of the variety pack (what the
 * listening records and the shared question sets named until 2026-11-25), and
 * a course id (what everything writes now). A name this build does not know
 * is null: the record is somebody's, but not this course's.
 */
export function courseOfStored(value: unknown): CourseId | null {
  if (value === undefined || value === null || value === "") return DEFAULT_COURSE.id;
  if (typeof value !== "string") return null;
  return (courseById(value) ?? COURSES.find((c) => c.pack === value))?.id ?? null;
}

const SEPARATOR = "/";

/**
 * An id that is unique across courses.
 *
 * The default course's ids stay exactly as they were (`article:tram`), so
 * nothing stored before courses existed has to be rewritten. Every other
 * course's are prefixed (`fr-ch/article:tram`). `/` appears in no item id and
 * no course id; a test holds both.
 */
export function scopedId(course: Pick<Course, "id">, id: string): string {
  return course.id === DEFAULT_COURSE.id ? id : `${course.id}${SEPARATOR}${id}`;
}

/** The inverse of `scopedId`: which course an id belongs to, and its bare form. */
export function parseScopedId(scoped: string): { course: CourseId; id: string } {
  const at = scoped.indexOf(SEPARATOR);
  const prefix = at > 0 ? scoped.slice(0, at) : null;
  if (prefix !== null && prefix !== DEFAULT_COURSE.id && courseById(prefix)) {
    return { course: prefix, id: scoped.slice(at + 1) };
  }
  return { course: DEFAULT_COURSE.id, id: scoped };
}
