import { HEARD_MISSES_EN } from "./heard-misses-en.ts";
import type { Bridge, BridgeGrammar } from "../pack.ts";

/**
 * ENGLISH AS THE GLOSS BRIDGE of a course entered from zero (Swiss Standard
 * German, Swiss French, Swiss Italian, Romansh): what the question engine
 * needs to know about the language the meanings are written in. Language
 * data, so it lives with the packs (`leak.test.ts`), like `near-miss-de.ts`
 * for German.
 *
 * WHY. A course glossed in English declared a bare `{ tag: "en", relation:
 * "gloss" }`, so the engine knew no English: no near miss could be made of a
 * line's meaning («I can offer you Thursday» against «… Tuesday»), and a
 * heard line could be asked only through one of its words. Counted on
 * 2026-12-16 with the word fields in place: 25 of 188 Swiss French heard
 * lines, 15 of 156 Swiss Italian, 3 of 24 Romansh had a question. Swiss
 * Standard German, which had no word fields either, had 0 of 154 until both
 * were added (66 of 154, 2026-12-17).
 *
 * WHAT A NEAR MISS IS. The line's own English with ONE thing turned: a day,
 * a number word, a word for its opposite, a modal verb. It has to read as a
 * sentence somebody could have said; a table that cannot promise that for a
 * word leaves the word out, as the German one does:
 *
 *   right/left     «right» is also "correct" («That's right»): only after
 *                  «on the», «to the», «turn»
 *   today/tomorrow the tense gives it away («I saw her tomorrow»)
 *   before/after   fixed phrases («the day after tomorrow»)
 *   not, n't       «I do have» for «I don't have» is not what anybody says
 *   open/closed    also the verb («Open your mouth»): only after «is», «are»
 *   minutes/hours  «the minutes» of a meeting: only after a number
 *   can/must       never a question («Must you see …?»), never «must be»
 *
 * WORD CLASSES are the closed classes of English a gloss can be (the odd one
 * out among four meanings is answered without the word: a preposition among
 * three times). A noun is not recognised by its spelling in English, so a
 * gloss that is in no class and is no infinitive is «other».
 */

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Swapped only in a sentence with exactly one of them («two or three» stays). */
const NUMBERS: readonly (readonly [string, string])[] = [
  ["two", "three"], ["four", "five"], ["six", "seven"], ["eight", "nine"], ["ten", "twelve"],
];

/** Whole word for whole word, same class and same form. */
const PAIRS: readonly (readonly [string, string])[] = [
  ["cheap", "expensive"], ["hot", "cold"], ["early", "late"],
  ["upstairs", "downstairs"], ["coffee", "tea"], ["train", "bus"],
  ["daughter", "sister"], ["son", "brother"],
];

/** Swaps that are only safe with a guard: a pattern and what the match becomes. */
const GUARDED: readonly (readonly [string, string] | readonly [string, string, "cased"])[] = [
  // Left and right only as a direction.
  ["(?<=(?:on the|to the|turn) )right", "left"],
  ["(?<=(?:on the|to the|turn) )left", "right"],
  // The modal verbs after their subject: «you can put your card in» is not
  // «you must put …». Never a question («Must you see any damage?» is not
  // what a person asks), never epistemic «must be» («you must be Ana»), and
  // not «may», whose «must be needed» is not English.
  ["(?<=(?:I|you|we|they|he|she) )can(?= (?!not|be )[\\p{L}]+)", "must", "cased"],
  ["(?<=(?:I|you|we|they|he|she) )must(?= (?!not|be )[\\p{L}]+)", "can", "cased"],
  // Open and closed only as what a shop or a door is, never the verb («Open your mouth»).
  ["(?<=(?:is|are|it's|we're) )open(?![\\p{L}])", "closed"],
  ["(?<=(?:is|are|it's|we're) )closed(?![\\p{L}])", "open"],
  // Minutes and hours only after a number: «the minutes» of a meeting are not hours.
  ["(?<=(?:two|three|four|five|ten|fifteen|twenty|thirty|few) )minutes", "hours"],
  ["(?<=(?:two|three|four|five|ten|few) )hours", "minutes"],
  // The time of day after «this», «in the», «good».
  ["(?<=(?:this|in the|Good|good) )morning", "evening"],
  ["(?<=(?:this|in the|Good|good) )evening", "morning"],
  ["(?<=(?:this|in the) )afternoon", "morning"],
  // Which floor, which one, after «the».
  ["(?<=the )first", "second"], ["(?<=the )second", "third"], ["(?<=the )third", "fourth"],
  // How often, how big, how fast.
  ["(?<!how )often", "rarely"],
  ["slowly", "quickly"], ["quickly", "slowly"],
  ["(?<=(?:a|the) )small", "big"], ["(?<=(?:a|the) )big", "small"],
  // With or without, only before a word a café or a shop adds.
  ["with(?= (?:milk|sugar|ice|salt|cream)(?![\\p{L}]))", "without", "cased"],
  ["without(?= (?:milk|sugar|ice|salt|cream)(?![\\p{L}]))", "with", "cased"],
];

const WORD_CLASSES: Readonly<Record<string, readonly string[]>> = {
  pronoun: ["i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them"],
  indefinite: ["someone", "something", "anything", "everyone", "everything", "all", "both"],
  negation: ["not", "no", "never", "nothing", "nobody", "no longer", "not yet"],
  time: [
    "today", "tomorrow", "yesterday", "now", "already", "still", "soon", "later", "then", "first", "sometimes",
    "always", "often", "rarely", "right away", "again",
  ],
  place: ["here", "there", "everywhere", "nowhere", "at home", "upstairs", "downstairs", "outside", "inside", "back"],
  amount: ["a little", "a bit", "about", "much", "many", "enough", "almost", "very", "quite", "together", "more"],
  conjunction: ["and", "or", "but", "because", "if", "when", "that", "so", "though"],
  question: ["why", "when", "where", "how", "what", "who", "which", "how much", "how many", "where from"],
  preposition: ["with", "without", "for", "to", "at", "from", "after", "before", "between", "by", "of", "on", "in"],
};

const GRAMMAR: BridgeGrammar = {
  wordClasses: WORD_CLASSES,
  // «to pay», «to fill in», «to live (somewhere)»: an English gloss of a verb starts with «to».
  infinitive: /^to [a-z]/u,
  nearMiss: { days: DAYS, numbers: NUMBERS, pairs: PAIRS, guarded: GUARDED, written: HEARD_MISSES_EN },
};

/** The bridge a course from zero declares when English explains its meanings. */
export const ENGLISH_GLOSS: Bridge = { tag: "en", name: "English", relation: "gloss", grammar: GRAMMAR };
