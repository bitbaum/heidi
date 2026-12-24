/**
 * THE SAFE TEMPLATE of the exchange's tone gate (`domain/exchange/tone.ts`):
 * what is offered when neither kind version of a hurtful line survives the
 * second pass. Fixed lines, a playful one and a calm one, in the language
 * the message was written in. They cannot carry the message's point; they
 * are an honest, friendly way to carry on, and the writer can still change
 * the line instead.
 *
 * This deployment's own copy, which is why it is here and not in the engine.
 * German is in the familiar form and written the Swiss way. The taught
 * variety has its own pair below, by pack.
 */
export const SAFE_TEMPLATES: Readonly<Record<string, readonly [string, string]>> = {
  en: ["That one was tricky for me 😅 Shall we try it again together?", "I did not quite follow. Could we go over it once more?"],
  de: ["Das war knifflig für mich 😅 Wollen wir es nochmal zusammen versuchen?", "Ich habe nicht alles verstanden. Können wir es noch einmal anschauen?"],
  fr: ["C’était un peu difficile pour moi 😅 On réessaie ensemble ?", "Je n’ai pas tout compris. On peut le revoir encore une fois ?"],
  it: ["Questa era difficile per me 😅 Ci riproviamo insieme?", "Non ho capito tutto. Possiamo rivederlo ancora una volta?"],
  ru: ["Это было непросто для меня 😅 Попробуем ещё раз вместе?", "Мне не всё понятно. Давай посмотрим ещё раз?"],
};

/**
 * The same pair for a message written in a taught variety, by the PACK'S OWN
 * TAG: another dialect's message is never answered with Zurich German lines,
 * and a pack with no pair here is held as before.
 *
 * Until 24 Dec 2026 there was none, and «Du bisch en Tubel, häär uf schriibe.»
 * was held with nothing to pick while the same insult in English got two kind
 * versions. Nobody here makes up dialect: a change to these lines is read by a
 * Zurich German speaker before it is released.
 */
export const VARIETY_SAFE_TEMPLATES: Readonly<Record<string, readonly [string, string]>> = {
  "gsw-u-sd-chzh": ["Das isch für mich chli schwirig gsi 😅 Wämmer s nomal zäme probiere?", "Ich ha nöd alles verstande. Chönd mer s nomal zäme aaluege?"],
};
