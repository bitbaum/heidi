/**
 * What a model writes ABOUT the conversation instead of IN it: a label for its
 * own tone, a description of the question, a note on the answer's neutrality.
 * Data for `domain/chat/meta.ts`, which removes it before a learner sees it.
 * Seen live 2026-12-05 under an answer: «neutral — Provides factual information
 * without bias.» and «The question mixes a historical comparison…».
 */

/** The tone labels the answer format offers: a line that opens with one of these and a dash or colon is an annotation. */
export const TONE_LABELS = ["warm", "neutral", "formal", "curt", "playful", "annoyed", "freundlich", "förmlich", "chaleureux", "neutre", "formel", "нейтральный", "тёплый"] as const;

/**
 * A sentence that starts like this describes the message, the answer or the
 * user, in the languages learners write in. The language of the model's own
 * description is the one it was prompted in, so English leads.
 */
export const META_SENTENCE_STARTS: readonly RegExp[] = [
  /^(provides|provide|the question|the user|the learner|this message|this answer|this question|this response|classification|sentiment|bias|the answer|the message)(?!\p{L})/iu,
  /^(liefert|die frage|der benutzer|die nutzerin|der nutzer|diese nachricht|diese antwort|klassifikation|stimmung|voreingenommenheit)(?!\p{L})/iu,
  /^(fournit|la question|l['’]utilisateur|ce message|cette réponse|classification|sentiment|biais)(?!\p{L})/iu,
  /^(предоставляет|вопрос|пользователь|это сообщение|этот ответ|классификация|тональность)(?!\p{L})/iu,
];

/**
 * The subset safe to apply to the answer's own `text` (mode answer or produce):
 * openings no real reply in the taught variety begins with.
 */
export const META_TEXT_STARTS: readonly RegExp[] = [
  /^(provides|the question|the user|this message|this answer|classification|sentiment|bias)(?!\p{L})/iu,
  /^(liefert|klassifikation|voreingenommenheit)(?!\p{L})/iu,
  /^(fournit|biais)(?!\p{L})/iu,
  /^(предоставляет|классификация)(?!\p{L})/iu,
];
