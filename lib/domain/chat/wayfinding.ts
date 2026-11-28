import type { RouteKey } from "../../i18n/routes.ts";

/**
 * The page a question is really asking for.
 *
 * WHY. The chat is where people ask everything, including what the chat is
 * the wrong place for: "how can I practise this", "is there something to
 * listen to", "what does it cost". Heidi answered in words and the reader
 * had to find the page themselves. Asked for by the owner on 2026-11-28: in
 * the right situations the chat should lead to the right page.
 *
 * WITHOUT A MODEL. Which page a word like «üben» or «podcast» means is not a
 * judgement, and a model asked to pick a link invents ones that do not
 * exist. This reads the learner's own message, in the seven languages the
 * site speaks, and names at most two pages from the route list — so a link
 * here is a page that exists, or the build fails.
 *
 * ONLY UNDER AN ANSWER TO A QUESTION (the caller's rule): a text handed over
 * to be translated that happens to say "exercise" is not asking for one.
 */
const WAYS: readonly (readonly [RouteKey, RegExp])[] = [
  ["practice", /(?<![\p{L}])(practi[cs]e|practi[cs]ing|exercises?|quiz|drill|üben|uebe|üebe|übig[\p{L}]*|üebig[\p{L}]*|übung[\p{L}]*|exercices?|entra[iî]ner|esercizi[\p{L}]*|esercitar[\p{L}]*|exercizis?)(?![\p{L}])|упражн|тренир/iu],
  ["situations", /(?<![\p{L}])(situations?|scenarios?|role.?play|situatione?n?|szenen?|rollenspiel[\p{L}]*|situazion[ei]|situaziuns?)(?![\p{L}])|ситуац/iu],
  ["vocabulary", /(?<![\p{L}])(vocabulary|word list|wortschatz|vokabel[\p{L}]*|wörterliste|vocabulaire|vocabolario|vocabulari)(?![\p{L}])|словар/iu],
  ["grammar", /(?<![\p{L}])(grammar|grammatik|grammaire|grammatica)(?![\p{L}])|граммат/iu],
  ["listen", /(?<![\p{L}])(listen|listening|podcasts?|radio|zuhören|zuelose|hörverst[\p{L}]*|écouter|écoute|ascolt[\p{L}]+|tadlar)(?![\p{L}])|слуша|подкаст/iu],
  ["speaking", /(?<![\p{L}])(speaking|pronunciation|pronounce|aussprache|aussprechen|sprechen üben|prononc[\p{L}]+|pronuncia[\p{L}]*)(?![\p{L}])|произнош|говорить/iu],
  ["pass", /(?<![\p{L}])(price|prices|pricing|subscription|how much|preise?|kostet|kosten|abo|abonnement|prix|tarif|prezz[oi]|pretsch)(?![\p{L}])|цена|сколько стоит/iu],
];

/** How many pages one answer may point to: a row of links is a menu. */
export const MAX_WAYS = 2;

export function pagesFor(asked: string | undefined): RouteKey[] {
  if (!asked) return [];
  return WAYS.filter(([, pattern]) => pattern.test(asked))
    .map(([key]) => key)
    .slice(0, MAX_WAYS);
}
