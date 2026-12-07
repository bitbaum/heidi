/**
 * THE SAFE TEMPLATE of the exchange's tone gate (`domain/exchange/tone.ts`):
 * what is offered when neither kind version of a hurtful line survives the
 * second pass. Fixed lines, a playful one and a calm one, in the language
 * the message was written in. They cannot carry the message's point; they
 * are an honest, friendly way to carry on, and the writer can still change
 * the line instead.
 *
 * This deployment's own copy, which is why it is here and not in the engine.
 * There is none for the taught variety: nobody here makes up dialect, so a
 * line in it with no kind version left is held. German is in the familiar
 * form and written the Swiss way.
 */
export const SAFE_TEMPLATES: Readonly<Record<string, readonly [string, string]>> = {
  en: ["That one was tricky for me 😅 Shall we try it again together?", "I did not quite follow. Could we go over it once more?"],
  de: ["Das war knifflig für mich 😅 Wollen wir es nochmal zusammen versuchen?", "Ich habe nicht alles verstanden. Können wir es noch einmal anschauen?"],
  fr: ["C’était un peu difficile pour moi 😅 On réessaie ensemble ?", "Je n’ai pas tout compris. On peut le revoir encore une fois ?"],
  it: ["Questa era difficile per me 😅 Ci riproviamo insieme?", "Non ho capito tutto. Possiamo rivederlo ancora una volta?"],
  ru: ["Это было непросто для меня 😅 Попробуем ещё раз вместе?", "Мне не всё понятно. Давай посмотрим ещё раз?"],
};
