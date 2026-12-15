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
