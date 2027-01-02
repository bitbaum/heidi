/**
 * The names of the languages a learner can ask the work to be in
 * (`domain/chat/output-language.ts`, C03): how a request names each one in
 * every interface language, and what the model is told. Interface-language
 * data, kept with the dictionaries rather than in engine code (`leak.test.ts`).
 */

/** The language names a request can use, per target code. Stems; the phrase around them is `output-language.ts`'s. */
export const REQUEST_NAMES: Readonly<Record<string, string>> = {
  fr: "französisch|franzö?sisch|französich|franzöösisch|french|français|francais|francese|franzos|французск\\p{L}*|французски",
  en: "englisch|änglisch|english|anglais|inglese|englais|английск\\p{L}*|английски",
  it: "italienisch|italiänisch|italian|italiano|talian|(?<=en\\s)italien|итальянск\\p{L}*|итальянски",
  de: "deutsch|hochdeutsch|schriftdeutsch|german|allemand|tedesco|tudestg|немецк\\p{L}*|немецки",
  es: "spanisch|spanish|espagnol|spagnolo|spagnuel|испанск\\p{L}*|испански",
  ru: "russisch|russian|russe|russo|russ|русск\\p{L}*|русски",
  pt: "portugiesisch|portuguese|portugais|portoghese|португальск\\p{L}*",
};

/** English names, for the model (`EXPLANATION_LANGUAGE` names the site's; these are the targets). */
export const ENGLISH_NAMES: Readonly<Record<string, string>> = { fr: "French", en: "English", it: "Italian", de: "Standard German", es: "Spanish", ru: "Russian", pt: "Portuguese" };

/**
 * Dialects a message can be asked for that are no course (`domain/chat/area-forms.ts`):
 * `names` after «auf/in/en/на», `people` for «the way somebody from there writes».
 */
export const AREA_REQUESTS: readonly { id: string; family: string; english: string; names: string; people: string; /** What the sources say of its endings, for the model. */ grammar: string }[] = [
  {
    id: "wallisertitsch",
    family: "gsw",
    english: "Valais German (the Swiss German dialect of the Upper Valais)",
    names: "(?:ober)?wall?iser[ -]?(?:deutsch|dütsch|d[üu]+tsch|ti+tsch|tütsch|german)|wall?is[ -]?(?:deutsch|dütsch|ti+tsch|german)|valais[ -]german|valaisan german|haut-valaisan|(?:suisse )?allemand du valais|vallesano|tedesco vallesano|tudestg vallesan|валлис\\p{L}*(?: \\p{L}+)?",
    people: "(?:wie|so wie|like|comme|come|sco|как)\\s[^.!?\\n]{0,40}(?:wallis|valais|vallese|vallais|валлис\\p{L}*|вал[её])",
    // Endings: the register's «plural» and «abend» cells (KSDS 115 and 79); full vowels: «Walliserdeutsch», read for `gsw-zh-area-facts.ts`.
    grammar: "Unstressed endings keep a full vowel where other dialects have a faint -e or nothing (Aabu, Wienachtu). The verb has three different plural endings: wier -e, ier -et, schii -unt.",
  },
];
