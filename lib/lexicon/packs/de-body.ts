import type { LadderPack } from "../ladder.ts";

/**
 * Standard German: the body, and the polite way to say each thing.
 *
 * Source of the list: a lesson the owner wrote on 2026-12-10 («9 German Body
 * Verbs, and the Polite Way to Say Each One»). Each form was then looked up in
 * the German Wiktionary; `checked: true` means its entry was opened and says
 * what the ladder says (a register label such as «derb», «familiär» or
 * «Medizin», or the synonym list). Where the dictionary was unreachable the
 * form stays `checked: false` and the test lists it as work to do. The
 * dictionary labels coarse words «derb», so «kacken», «furzen» and «kotzen»
 * sit on the `coarse` step; the lesson called them «casual», and the note on
 * each says so rather than choosing silently.
 *
 * NOT CLAIMED: the lesson says people «also say Gesundheit after a cough, but
 * only when it sounds like a sneeze». No source was opened for that, so it is
 * left out.
 *
 * This is the Standard German course (a learner whose bridge is English,
 * French, Russian…). The Zurich German version of the same ladders is
 * `gsw-zh-body.ts`; the concept ids are the same.
 */
export const DE_BODY: LadderPack = {
  id: "de-body",
  variety: "de",
  accessed: "2026-12-10",
  provenance: { nativeReviewed: false },
  ladders: [
    {
      id: "urinate",
      area: "body-functions",
      title: { en: "to pee", de: "Wasser lassen", fr: "uriner", it: "urinare", ru: "мочиться" },
      entries: [
        { form: "pissen", style: "coarse", kind: "verb", gloss: { en: "to piss" }, source: "wiktionary-de", locator: "Wasser lassen: Synonyme: «derb: pissen»", checked: true },
        { form: "pinkeln", style: "casual", kind: "verb", gloss: { en: "to pee" }, source: "wiktionary-de", locator: "pinkeln: [1] umgangssprachlich", checked: true },
        { form: "Pipi machen", style: "child", kind: "phrase", gloss: { en: "to go wee-wee" }, source: "wiktionary-de", locator: "pinkeln: Synonyme: «kindersprachlich: Pipi machen»", checked: true },
        {
          form: "Wasser lassen",
          style: "euphemism",
          kind: "phrase",
          gloss: { en: "to pass water" },
          note: { en: "The dictionary calls it «verhüllend» (a euphemism); the lesson called it polite. Either way, it is what you say to a nurse." },
          source: "wiktionary-de",
          locator: "Wasser lassen: [1] verhüllend",
          checked: true,
        },
        { form: "auf die Toilette gehen", style: "euphemism", kind: "phrase", gloss: { en: "to go to the toilet" }, source: "wiktionary-de", checked: false },
        { form: "urinieren", style: "medical", kind: "verb", gloss: { en: "to urinate" }, source: "wiktionary-de", checked: false },
      ],
    },
    {
      id: "defecate",
      area: "body-functions",
      title: { en: "to poop", de: "Stuhlgang haben", fr: "aller à la selle", it: "defecare", ru: "ходить в туалет по-большому" },
      entries: [
        {
          form: "kacken",
          style: "coarse",
          kind: "verb",
          gloss: { en: "to poop" },
          note: { en: "The dictionary says «derb» (coarse); the lesson called it very casual. Fine among close friends, not with a nurse." },
          source: "wiktionary-de",
          locator: "kacken: [1] derb: seinen Darm entleeren",
          checked: true,
        },
        { form: "groß müssen", style: "euphemism", kind: "phrase", gloss: { en: "to need a number two" }, source: "wiktionary-de", checked: false },
        {
          form: "Stuhlgang haben",
          style: "medical",
          kind: "phrase",
          gloss: { en: "to have a bowel movement" },
          source: "wiktionary-de",
          locator: "Stuhlgang: [1] Physiologie, Medizin",
          checked: true,
        },
      ],
    },
    {
      id: "vomit",
      area: "body-functions",
      title: { en: "to vomit", de: "sich übergeben", fr: "vomir", it: "vomitare", ru: "рвать, тошнить" },
      entries: [
        {
          form: "kotzen",
          style: "coarse",
          kind: "verb",
          gloss: { en: "to puke" },
          note: { en: "The dictionary says «umgangssprachlich, derb»; the lesson called it casual. Avoid it at the doctor's." },
          source: "wiktionary-de",
          locator: "kotzen: [1] umgangssprachlich, derb",
          checked: true,
        },
        {
          form: "sich übergeben",
          style: "neutral",
          kind: "verb",
          gloss: { en: "to vomit" },
          example: {
            target: "Ich habe Durchfall und muss mich übergeben.",
            gloss: { en: "I have diarrhea and I'm vomiting." },
          },
          note: { en: "The lesson called it polite; the dictionary gives it no label, which makes it the ordinary word: right for a nurse, a doctor and anyone else." },
          source: "wiktionary-de",
          locator: "übergeben: [2] reflexiv: seinen Mageninhalt … entleeren",
          checked: true,
        },
      ],
      traps: [
        {
          wrong: "Ich muss übergeben.",
          right: "Ich muss mich übergeben.",
          why: { en: "«sich übergeben» is reflexive: it needs mich / dich / sich. (I'm going to be sick.)" },
          source: "wiktionary-de",
          checked: true,
        },
      ],
    },
    {
      id: "burp",
      area: "body-functions",
      title: { en: "to burp", de: "aufstoßen", fr: "roter", it: "ruttare", ru: "рыгать" },
      entries: [
        { form: "rülpsen", style: "casual", kind: "verb", gloss: { en: "to burp" }, source: "wiktionary-de", locator: "rülpsen: Synonyme aufstoßen, ein Bäuerchen machen", checked: false },
        { form: "aufstoßen", style: "neutral", kind: "verb", gloss: { en: "to burp" }, source: "wiktionary-de", locator: "aufstoßen: [2] aus dem Magen aufsteigende Gase durch den Mund entweichen lassen", checked: true },
        { form: "ein Bäuerchen machen", style: "child", kind: "phrase", gloss: { en: "to burp (said to babies)" }, source: "wiktionary-de", locator: "rülpsen: Synonyme", checked: false },
      ],
    },
    {
      id: "fart",
      area: "body-functions",
      title: { en: "to fart", de: "pupsen", fr: "péter", it: "scoreggiare", ru: "пукать" },
      entries: [
        {
          form: "furzen",
          style: "coarse",
          kind: "verb",
          gloss: { en: "to fart" },
          note: { en: "The dictionary says «derb» (coarse); the lesson called it casual." },
          source: "wiktionary-de",
          locator: "furzen: [1] derb",
          checked: true,
        },
        {
          form: "pupsen",
          style: "child",
          kind: "verb",
          gloss: { en: "to pass wind (cute, used with kids)" },
          source: "wiktionary-de",
          locator: "pupsen: [1] familiär",
          checked: true,
        },
        {
          form: "Blähungen haben",
          style: "medical",
          kind: "phrase",
          gloss: { en: "to have flatulence" },
          source: "wiktionary-de",
          locator: "Blähung: [1] meist Plural",
          checked: true,
        },
      ],
    },
    {
      id: "sneeze",
      area: "symptoms",
      title: { en: "to sneeze", de: "niesen", fr: "éternuer", it: "starnutire", ru: "чихать" },
      entries: [
        {
          form: "niesen",
          style: "neutral",
          kind: "verb",
          gloss: { en: "to sneeze" },
          note: { en: "As a noun it is neuter: das Niesen." },
          source: "wiktionary-de",
          locator: "niesen: [1] intransitiv",
          checked: true,
        },
        {
          form: "Gesundheit!",
          style: "neutral",
          kind: "phrase",
          gloss: { en: "Bless you! (said by someone near you; you answer «Danke!»)" },
          source: "wiktionary-de",
          checked: false,
        },
      ],
    },
    {
      id: "cough",
      area: "symptoms",
      title: { en: "to cough", de: "husten", fr: "tousser", it: "tossire", ru: "кашлять" },
      entries: [
        {
          form: "husten",
          style: "neutral",
          kind: "verb",
          gloss: { en: "to cough" },
          note: { en: "As a noun it is masculine: der Husten." },
          example: { target: "Ich huste seit einer Woche.", gloss: { en: "I've been coughing for a week." } },
          source: "wiktionary-de",
          locator: "husten: [1] heftig Luft aus der Lunge ausstoßen",
          checked: true,
        },
      ],
    },
    {
      id: "sweat",
      area: "symptoms",
      title: { en: "to sweat", de: "schwitzen", fr: "transpirer", it: "sudare", ru: "потеть" },
      entries: [
        {
          form: "schwitzen",
          style: "neutral",
          kind: "verb",
          gloss: { en: "to sweat" },
          example: { target: "Ich schwitze nachts sehr stark.", gloss: { en: "I sweat a lot at night." } },
          source: "wiktionary-de",
          locator: "schwitzen: [1] zur Kühlung des Körpers Schweiß absondern",
          checked: true,
        },
        {
          form: "transpirieren",
          style: "medical",
          kind: "verb",
          gloss: { en: "to perspire" },
          source: "wiktionary-de",
          locator: "schwitzen: Synonyme",
          checked: false,
        },
      ],
    },
    {
      id: "hiccup",
      area: "symptoms",
      title: { en: "to have the hiccups", de: "Schluckauf haben", fr: "avoir le hoquet", it: "avere il singhiozzo", ru: "икать" },
      entries: [
        {
          form: "Schluckauf haben",
          style: "neutral",
          kind: "phrase",
          gloss: { en: "to have the hiccups" },
          note: { en: "der Schluckauf is masculine." },
          source: "wiktionary-de",
          locator: "Schluckauf",
          checked: false,
        },
      ],
    },
    {
      id: "toilet-need",
      area: "toilet",
      title: { en: "needing the toilet", de: "Ich muss mal.", fr: "avoir besoin des toilettes", it: "avere bisogno del bagno", ru: "нужно в туалет" },
      entries: [
        { form: "Ich muss mal.", style: "euphemism", kind: "phrase", gloss: { en: "I need the toilet." }, source: "wiktionary-de", checked: false },
        { form: "Ich muss kurz auf die Toilette.", style: "polite", kind: "phrase", gloss: { en: "I need to go to the toilet quickly." }, source: "wiktionary-de", checked: false },
        { form: "Wo ist die Toilette?", style: "neutral", kind: "phrase", gloss: { en: "Where is the toilet?" }, source: "wiktionary-de", checked: false },
      ],
    },
  ],
};
