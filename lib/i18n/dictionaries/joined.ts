/**
 * What a small word and a course's name that starts with a vowel become, in
 * the languages whose sentences write the small word themselves
 * (`course-words.ts`): «Combien de {variety}» is «Combien d’anglais».
 * Italian and Romansh write theirs into the name's own forms (`course/registry.ts`).
 */
export const JOINED: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  fr: { le: "l’", de: "d’", du: "de l’", au: "à l’", que: "qu’" },
};
