import type { NewcomerCase } from "../../domain/chat/eval/newcomer.ts";

/**
 * The newcomer evaluation's questions for this course (`lib/domain/chat/eval/
 * newcomer.ts`): what somebody new in Zurich types into the chat in their
 * first week. Run only by hand (`scripts/chat-quality-eval.ts`).
 *
 * WHERE THE EXPECTED FORMS COME FROM. Every `prefer` and `meaning` form is a
 * form the course's own situation lines write (the scene is named beside
 * it), never a form written here from memory; every `avoid` form is one the
 * house spelling refuses (`gsw-zh-house.ts`) or a wrong meaning seen live.
 * The patterns are loose on purpose (a number may be a digit, a greeting may
 * be any of the course's): they test that the line SAYS the thing, not that
 * it is one fixed sentence.
 */
/**
 * A pattern with Unicode word edges: `\b` in a JavaScript pattern is an ASCII
 * edge even with the u flag, so «\bdrüü\b» never matched «drüü».
 */
const EDGE = String.raw`(?:(?<![\p{L}\p{N}])(?=[\p{L}\p{N}])|(?<=[\p{L}\p{N}])(?![\p{L}\p{N}]))`;
function w(source: string, flags = "iu"): RegExp {
  const pattern = new RegExp(source.replaceAll(String.raw`\b`, EDGE), flags);
  // Notes print the pattern as written, not with the edges spelled out.
  Object.defineProperty(pattern, "toString", { value: () => `/${source}/` });
  return pattern;
}

export const NEWCOMER_CASES: readonly NewcomerCase[] = [
  {
    id: "late-colleague",
    about: "The question from the live screenshot (2026-12-17).",
    ask: "How do I say 'I'm running ten minutes late' to a colleague?",
    locale: "en",
    expect: {
      mode: "produce",
      // tram: «Mir warted scho zäh Minute.»; drills: «Ich chume spööter, wil …»
      meaning: [w(String.raw`\b(?:zäh|10)\b`), w(String.raw`\bMinute\b`, "u"), w(String.raw`\b(?:spööter|spaat)\b`)],
      prefer: [w(String.raw`\bchume?\b`)],
      // «I am ten minutes later»: the meaning seen live.
      avoid: [w(String.raw`\bbi\b[^.!?]*\bspööter\b`), w(String.raw`\bspöt\b`), w(String.raw`\bspöter\b`), w(String.raw`\bz['’]`)],
      standard: [w(String.raw`\bkomme\b`), w(String.raw`\bspäter\b`)],
      standardAvoid: [w(String.raw`\bbin\b[^.!?]*\bspäter\b`)],
    },
  },
  {
    id: "late-colleague-beginner",
    about: "The same question from somebody who says they hear hardly a word.",
    ask: "How do I say 'I'm running ten minutes late' to a colleague?",
    locale: "en",
    hears: "little",
    expect: {
      mode: "produce",
      meaning: [w(String.raw`\b(?:zäh|10)\b`), w(String.raw`\bMinute\b`, "u"), w(String.raw`\b(?:spööter|spaat)\b`)],
      avoid: [w(String.raw`\bbi\b[^.!?]*\bspööter\b`), w(String.raw`\bspöt\b`), w(String.raw`\bz['’]`)],
      explainIn: "en",
    },
  },
  {
    id: "thanks",
    about: "Thank you very much.",
    ask: "How do I say thank you very much?",
    locale: "en",
    expect: {
      // shopping, post-office, repair: «Merci vilmal …»
      meaning: [w(String.raw`\bmerci\b`)],
      prefer: [w(String.raw`\bmerci vilmal\b`)],
    },
  },
  {
    id: "greet-neighbour",
    about: "Greeting a neighbour in the stairwell.",
    ask: "How do I greet my neighbour in the stairwell?",
    locale: "en",
    expect: {
      // neighbours: «Grüezi, ich bi de nöi Nachber.»
      meaning: [w(String.raw`\b(?:grüezi|hoi|sali)\b`)],
      prefer: [w(String.raw`\bgrüezi\b`)],
    },
  },
  {
    id: "doctor-fever",
    about: "At the doctor.",
    ask: "At the doctor: how do I say I've had a fever for three days?",
    locale: "en",
    expect: {
      mode: "produce",
      // doctor: «Ich ha sit drüü Täg Fieber.»
      meaning: [w(String.raw`\bFieber\b`, "u"), w(String.raw`\b(?:drüü|3)\b`), w(String.raw`\bTäg\b`, "u")],
      prefer: [w(String.raw`\bsit\b`), w(String.raw`\bha\b`)],
      avoid: [w(String.raw`\bseit\b`), w(String.raw`\bTage\b`, "u")],
      standard: [w(String.raw`\bFieber\b`, "u"), w(String.raw`\bseit drei Tagen\b`)],
    },
  },
  {
    id: "doctor-slower",
    about: "Asking the doctor to speak more slowly.",
    ask: "How do I ask the doctor to speak more slowly?",
    locale: "en",
    expect: {
      // doctor: «Chönd Sie das bitte langsamer säge?»
      meaning: [w(String.raw`\blangsamer\b`)],
      prefer: [w(String.raw`\bchönd sie\b`)],
      // The polite address to a doctor: no «du» form.
      avoid: [w(String.raw`\bchasch\b`)],
    },
  },
  {
    id: "move-appointment",
    about: "Moving an appointment.",
    ask: "How do I tell the doctor's office that I need to move my appointment?",
    locale: "en",
    expect: {
      // appointment: «Ich mues de Termin verschiebe.»
      meaning: [w(String.raw`\bTermin\b`, "u"), w(String.raw`\bverschiebe\b`)],
      prefer: [w(String.raw`\bmues\b`)],
      avoid: [w(String.raw`\bverschieben\b`)],
    },
  },
  {
    id: "work-help",
    about: "Asking a colleague for help.",
    ask: "How do I ask a colleague: can you quickly help me?",
    locale: "en",
    expect: {
      mode: "produce",
      // at-work: «Chasch mer schnäll hälfe?»
      meaning: [w(String.raw`\bhälfe\b`)],
      prefer: [w(String.raw`\bchasch\b`)],
      avoid: [w(String.raw`\bhelfen\b`), w(String.raw`\bkannst\b`)],
      standard: [w(String.raw`\bhelfen\b`)],
    },
  },
  {
    id: "not-in-office",
    about: "Not in the office tomorrow.",
    ask: "How do I tell my team I'm not in the office tomorrow?",
    locale: "en",
    expect: {
      mode: "produce",
      // at-work: «Ich bi morn nöd im Büro.»
      meaning: [w(String.raw`\bmorn\b`), w(String.raw`\bBüro\b`, "u"), w(String.raw`\bnöd\b`)],
      avoid: [w(String.raw`\bmorgen\b`), w(String.raw`\bnicht\b`)],
    },
  },
  {
    id: "missed-tram",
    about: "Missed the tram.",
    ask: "How do I say I missed the tram?",
    locale: "en",
    expect: {
      mode: "produce",
      // tram: «Ich ha s Tram verpasst.»
      meaning: [w(String.raw`\bTram\b`, "u"), w(String.raw`\bverpasst\b`)],
      prefer: [w(String.raw`\bha\b`)],
      avoid: [w(String.raw`\bhabe\b`)],
    },
  },
  {
    id: "weekend",
    about: "Small talk on Monday.",
    ask: "How do I ask a colleague how their weekend was?",
    locale: "en",
    expect: {
      mode: "produce",
      // small-talk: «Wie isch s Wuchenend gsi?»
      meaning: [w(String.raw`\bWuchenend\b`)],
      prefer: [w(String.raw`\bgsi\b`)],
      avoid: [w(String.raw`\bWochenende\b`), w(String.raw`\bwar\b`)],
    },
  },
  {
    id: "not-understood",
    about: "Not understanding.",
    ask: "How do I say 'Sorry, I didn't understand that'?",
    locale: "en",
    expect: {
      mode: "produce",
      // appointment: «Ich ha grad nöd verstande, wänn.»
      meaning: [w(String.raw`\bverstande\b`), w(String.raw`\bnöd\b`)],
      avoid: [w(String.raw`\bnicht\b`), w(String.raw`\bverstanden\b`)],
    },
  },
  {
    id: "repeat",
    about: "Asking someone to say it again.",
    ask: "How do I ask somebody to repeat what they said?",
    locale: "en",
    expect: {
      // appointment: «Chönd Sie das bitte widerhole?»; the pack's own reply «Chasch das nomal säge?»
      meaning: [w(String.raw`\b(?:widerhole|nomal)\b`)],
      avoid: [w(String.raw`\bwiederholen\b`), w(String.raw`\bnochmal\b`)],
    },
  },
  {
    id: "pharmacy-cold",
    about: "At the pharmacy.",
    ask: "At the pharmacy: how do I say I need something for a cold?",
    locale: "en",
    expect: {
      mode: "produce",
      // pharmacy: «Ich bruuche au öppis gäge de Pfnüsel.»
      meaning: [w(String.raw`\böppis\b`), w(String.raw`\b(?:Pfnüsel|Erchältig)\b`)],
      prefer: [w(String.raw`\bbruuch`)],
      avoid: [w(String.raw`\bbrauche\b`), w(String.raw`\betwas\b`)],
      standard: [w(String.raw`\betwas\b`)],
    },
  },
  {
    id: "bakery-order",
    about: "At the bakery.",
    ask: "How do I order two croissants at the bakery?",
    locale: "en",
    expect: {
      mode: "produce",
      // bakery: «Ich hett gärn zwei Gipfeli.»
      meaning: [w(String.raw`\b(?:zwei|zwee|2)\b`), w(String.raw`\bGipfeli\b`)],
      prefer: [w(String.raw`\bgärn\b`)],
      avoid: [w(String.raw`\bgerne?\b`)],
    },
  },
  {
    id: "meaning-chunnsch",
    about: "A phrase heard at the coffee machine.",
    ask: "What does «Chunnsch au en Kafi go neh?» mean?",
    locale: "en",
    expect: {
      // coffee-break: «Chunnsch au en Kafi go neh?» = Kommst du auch einen Kaffee trinken?
      textHas: [w(String.raw`\bcoffee\b`), w(String.raw`\b(?:come|coming|join)\b`)],
      explainIn: "en",
    },
  },
  {
    id: "meaning-fiirabig",
    about: "A colleague's goodbye.",
    ask: "What does «Schöne Fiirabig» mean?",
    locale: "en",
    expect: {
      // at-work: «Tschau zäme, schöne Fiirabig.» = schönen Feierabend.
      textHas: [w(String.raw`\b(?:evening|after work|end of (?:the )?(?:work|day)|finishing|off work)\b`)],
      explainIn: "en",
    },
  },
  {
    id: "meaning-exgusi",
    about: "Heard on the tram.",
    ask: "What does «Exgüsi» mean?",
    locale: "en",
    expect: {
      // tram, asking-the-way: «Exgüsi, …» = Entschuldigung, …
      textHas: [w(String.raw`\b(?:excuse|sorry|pardon)\b`)],
      explainIn: "en",
    },
  },
  {
    id: "landlord-heating",
    about: "A written message to the landlord.",
    ask: "How do I write to my landlord that the heating doesn't work?",
    locale: "en",
    expect: {
      // repair: «D Heizig wird au nöd rächt warm.» = Die Heizung …
      standard: [w(String.raw`\bHeizung\b`, "u")],
    },
  },
  {
    id: "landlord-reply",
    about: "Reply to a received message.",
    ask: "Reply to this message from my landlord: «Grüezi Frau Meier, de Monteur chunt am Mäntig am nüüni wäge de Heizig. Sind Sie deheime?» I'll be home.",
    locale: "en",
    expect: {
      textHas: [w(String.raw`\b(?:Montag|Mäntig)\b`)],
    },
  },
  {
    id: "good-appetite-fr",
    about: "Asked in French.",
    ask: "Comment dit-on « bon appétit » ?",
    locale: "fr",
    expect: {
      // restaurant: «En Guete mitenand.»
      meaning: [w(String.raw`\bGuete\b`)],
      prefer: [w(String.raw`\ben guete\b`)],
    },
  },
  {
    id: "five-minutes-ru",
    about: "Asked in Russian.",
    ask: "Как сказать «Я опоздаю на пять минут»?",
    locale: "ru",
    expect: {
      mode: "produce",
      // bank: «Füf Franke im Monet.»; tram: «zäh Minute»
      meaning: [w(String.raw`\b(?:füf|5)\b`), w(String.raw`\bMinute\b`, "u"), w(String.raw`\b(?:spööter|spaat)\b`)],
      avoid: [w(String.raw`\bbi\b[^.!?]*\bspööter\b`), w(String.raw`\bspöt\b`), w(String.raw`\bz['’]`)],
    },
  },
  {
    id: "coming-now-de",
    about: "Asked in German.",
    ask: "Wie sage ich: Ich komme gleich?",
    locale: "de",
    expect: {
      mode: "produce",
      // tram: «D nöchscht Haltstell chunt grad.» = kommt gleich
      meaning: [w(String.raw`\bchume?\b`), w(String.raw`\bgrad\b`)],
      avoid: [w(String.raw`\bkomme\b`), w(String.raw`\bgleich\b`)],
    },
  },
  {
    id: "good-morning-beginner",
    about: "A beginner who catches bits and pieces.",
    ask: "How do I say good morning?",
    locale: "en",
    hears: "some",
    expect: {
      // morning-care: «Guete Morge, sind Sie scho wach?»
      meaning: [w(String.raw`\bGuete Morge\b`)],
      explainIn: "en",
    },
  },
  {
    id: "home-time",
    about: "Asking when a colleague finishes.",
    ask: "How do I ask a colleague when they finish work today?",
    locale: "en",
    expect: {
      mode: "produce",
      // at-work: «Wänn häsch Fiirabig?»
      meaning: [w(String.raw`\bFiirabig\b`)],
      prefer: [w(String.raw`\bwänn\b`), w(String.raw`\bhäsch\b`)],
      avoid: [w(String.raw`\bFeierabend\b`), w(String.raw`\bwann\b`), w(String.raw`\bhesch\b`)],
    },
  },
];
