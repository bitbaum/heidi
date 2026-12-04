/**
 * Words that say which language a learner wrote in (`domain/chat/reply-language.ts`).
 * Data about the languages learners arrive with, not engine code.
 */
const LIST = (s: string) => new Set(s.split(/\s+/).filter(Boolean));

export const STOP: Record<string, Set<string>> = {
  en: LIST(
    "the a an is are was were be been am i you he she it we they me my your what whats how why when where who which do does did can could would should will shall have has had not no yes this that these those of to in on at for with from and or but if so as by about please thanks thank mean means meaning say said tell translate explain write there here just really very also too than then them him her us our its it's i'm don't isn't doesn't what's you're like need want help know understand moved arriving arrive welcome hello hi hey won who's any some more much many one two get got go going".replace(/'/g, "'"),
  ),
  de: LIST(
    "der die das den dem des ein eine einen einem einer ist sind war waren bin bist hat haben habe hast nicht kein keine und oder aber wenn weil als wie was wer wo wann warum wieso welche welcher mit von für auf bei nach aus zu zum zur im am vom beim ich du er sie es wir ihr mich mir dich dir ihm ihn uns euch mein dein sein bitte danke bedeutet heisst heißt sagt sagen kannst kann könnte soll muss auch noch nur schon sehr mal doch ja nein hier dort dann dass diese dieser dieses gibt gut".replace(/'/g, "'"),
  ),
  fr: LIST(
    "le la les un une des du de d l et ou mais si que qui quoi est sont suis es être avoir ai as avez ont pas ne ça ce cet cette ces je tu il elle nous vous ils elles me te se mon ma mes ton ta tes son sa ses comment pourquoi quand où est-ce que quel quelle dans sur avec pour par en au aux merci bonjour salut veux voulez peux peut peuvent dire signifie veut vous êtes très aussi encore bien".replace(/'/g, "'"),
  ),
  it: LIST(
    "il lo la le gli i un uno una di del della dei delle e o ma se che chi cosa come perché perche quando dove quale è sono sei siamo ho hai ha abbiamo non ci mi ti si io tu lui lei noi voi loro mio tuo suo con per su da in nel nella al alla questo questa quello grazie ciao significa vuol dire puoi posso può aiuto aiutami anche molto più già ancora bene prego".replace(/'/g, "'"),
  ),
  es: LIST(
    "el la los las un una unos unas de del y o pero si que quién qué cómo por porqué cuándo dónde cuál es son soy eres estoy está están no me te se yo tú él ella nosotros ustedes mi tu su con para en al muy también gracias hola significa puedo puedes ayuda quiero".replace(/'/g, "'"),
  ),
  pt: LIST(
    "o a os as um uma de do da dos das e ou mas se que quem como por porque quando onde qual é são sou és estou está não me te eu tu ele ela nós vocês meu seu com para em no na muito também obrigado obrigada olá significa posso pode ajuda quero".replace(/'/g, "'"),
  ),
  nl: LIST(
    "de het een en of maar als dat die wat wie hoe waarom wanneer waar welke is zijn ben bent heb hebt heeft niet geen ik jij je hij zij wij jullie mij mijn met voor op bij naar uit van dank bedankt hallo betekent kan kun alsjeblieft ook nog heel".replace(/'/g, "'"),
  ),
};

/**
 * A learner talking TO Heidi in German, not pasting German at her: a question
 * mark, a question word, a request or imperative verb, or a first-person ask.
 * Only used on text that already has two German stopword hits.
 */
export const GERMAN_ASKING =
  /\?|\b(wie|was|warum|wieso|weshalb|wozu|wo|wohin|woher|wann|welche[rsmn]?|wer|wen|wem|ich|mir|mich|kann|kannst|könnte|könntest|darf|soll|sollte|bitte|sag|sage|sagt|sagen|übersetze|übersetz|übersetzen|erkläre|erklär|erklären|zeig|zeige|hilf|hilfe|schreib|schreibe|gib|nenn|nenne|antworte|antworten|frage|fragen|bedeutet|heisst|heißt|gibt\s+es)\b/i;
