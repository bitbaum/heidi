import type { GistTemplate } from "../../../../domain/practice/templates/template.ts";

/**
 * «What is meant?» on the care scenes of the Swiss Italian course: a
 * colleague, a daughter, a patient or the person who interviews says
 * something, and the learner chooses what it means for the shift. Written for
 * the care check before and after.
 *
 * ITS OWN LIST, not the shared one (`../care-gist.ts`): that one is written on
 * scenes only the High German and French courses have. The rule is the same:
 * THE WRONG READINGS ARE MISTAKES THAT WOULD COST SOMETHING on a shift (she
 * can only talk after two instead of not after two, March instead of May on
 * the form). Never a joke, never another topic, and all four of one length
 * and shape, or the question is answered without the language.
 */
export type CareReading = { scene: string; line: number; id: string; word: string; means: string; right: string; wrong: readonly [string, string, string] };

export const CARE_READINGS: readonly CareReading[] = [
  { scene: "shift-handover", line: 1, id: "how-he-is", word: "come sta", means: "how is", right: "She wants to know how he is", wrong: ["She wants to know who he is", "She wants to know where he is", "She wants to know what he ate"] },
  { scene: "shift-handover", line: 3, id: "did-he-fall", word: "caduto", means: "fallen", right: "She asks if he fell down", wrong: ["She asks if he got up alone", "She asks if he ate his lunch", "She asks if he slept well"] },
  { scene: "shift-handover", line: 5, id: "in-the-meantime", word: "intanto", means: "in the meantime", right: "She asks what to do until then", wrong: ["She asks what to do after that", "She asks what the nurse will do", "She asks what you did today"] },
  { scene: "shift-handover", line: 7, id: "tea-noted", word: "segnato", means: "noted down", right: "She has written down the tea", wrong: ["She has already made the tea", "She has forgotten the tea", "She will bring the tea later"] },
  { scene: "shift-handover", line: 9, id: "off-yesterday", word: "libera", means: "off work", right: "She had the day off yesterday", wrong: ["She was very busy yesterday", "She worked very late yesterday", "She was on her own yesterday"] },
  { scene: "shift-handover", line: 11, id: "no-call-any-more", word: "non chiama più", means: "no longer calls", right: "The son may not call at all", wrong: ["The son may call too late", "The son may call once more", "The son may call at night"] },
  { scene: "shift-handover", line: 13, id: "left-to-finish", word: "altro", means: "anything else", right: "She asks if any work is left", wrong: ["She asks if you are off today", "She asks if you need any help", "She asks if she may leave now"] },
  { scene: "relatives-call", line: 0, id: "heard-from-cousin", word: "lo vengo a sapere", means: "I find out about it", right: "Her cousin told her about it", wrong: ["Her mother told her about it", "A nurse told her about it", "A neighbor told her about it"] },
  { scene: "relatives-call", line: 2, id: "mother-in-pain", word: "Ha male", means: "is she in pain", right: "She asks if her mother has pain", wrong: ["She asks if her mother is angry", "She asks if her mother has eaten", "She asks if her mother is alone"] },
  { scene: "relatives-call", line: 4, id: "nobody-called", word: "nessuno", means: "nobody", right: "She asks why nobody called her", wrong: ["She asks why you called so late", "She asks who called her mother", "She asks when you will call her"] },
  { scene: "relatives-call", line: 6, id: "because-of-the-pills", word: "per quello", means: "because of that", right: "She thinks the pills caused the fall", wrong: ["She thinks the pills were forgotten", "She thinks the pills help her mother", "She wants to bring the pills herself"] },
  { scene: "relatives-call", line: 8, id: "you-know-something", word: "qualcosa", means: "something", right: "She thinks you know more than this", wrong: ["She thinks you know nothing at all", "She thinks you should ask a doctor", "She thinks you told her too much"] },
  { scene: "relatives-call", line: 10, id: "from-two-onward", word: "in poi", means: "from then on", right: "She cannot talk after two", wrong: ["She cannot talk before two", "She can only talk after two", "She can only talk at two"] },
  { scene: "relatives-call", line: 12, id: "talk-to-her-now", word: "adesso", means: "now", right: "You should take the phone to her mother", wrong: ["You should take the phone to the nurse", "You should tell her mother she called", "You should call her back in a moment"] },
  { scene: "interview-care", line: 0, id: "how-many-years", word: "Da quanti anni", means: "for how many years", right: "They ask how long you have done it", wrong: ["They ask how old the residents are", "They ask how many people you nurse", "They ask how old you were back then"] },
  { scene: "interview-care", line: 2, id: "refuses-lunch", word: "rifiuta", means: "refuses", right: "She has not eaten lunch for two days", wrong: ["She has eaten only lunch for two days", "She has to skip lunch for two days", "She has asked for lunch in her room"] },
  { scene: "interview-care", line: 4, id: "wants-to-leave", word: "andare via", means: "go away, leave", right: "Somebody wants to leave at night", wrong: ["Somebody wants to eat at night", "Somebody calls for help at night", "Somebody cannot sleep at night"] },
  { scene: "interview-care", line: 6, id: "counts-here", word: "riconosciuto", means: "recognized", right: "They ask if it is valid here yet", wrong: ["They ask if you have it with you", "They ask if you got it in Italy", "They ask if it is translated yet"] },
  { scene: "interview-care", line: 8, id: "lower-pay", word: "più basso", means: "lower", right: "You would earn less at first", wrong: ["You would earn more at first", "You would earn nothing at first", "You would earn the same as now"] },
  { scene: "interview-care", line: 10, id: "nights-too", word: "turni di notte", means: "night shifts", right: "They ask if you work nights too", wrong: ["They ask if you work only nights", "They ask if you work Sundays too", "They ask if you work only Sundays"] },
  { scene: "interview-care", line: 12, id: "trial-day", word: "giornata di prova", means: "trial day", right: "You should come and try out the job", wrong: ["You should come and sign the contract", "You should come back for another talk", "You should come and see the building"] },
  { scene: "interview-care", line: 14, id: "quarter-to-seven", word: "meno un quarto", means: "a quarter to", right: "You start before seven o'clock", wrong: ["You start after seven o'clock", "You start at seven on the dot", "You start at four o'clock"] },
  { scene: "patient-arrival", line: 1, id: "speak-louder", word: "più forte", means: "louder", right: "You should speak louder", wrong: ["You should speak slower", "You should speak Italian", "You should write it down"] },
  { scene: "patient-arrival", line: 3, id: "born-in-may", word: "maggio", means: "May", right: "He was born in May", wrong: ["He was born in March", "He was born in June", "He was born in July"] },
  { scene: "patient-arrival", line: 5, id: "very-cold", word: "freddo", means: "cold", right: "He feels very cold", wrong: ["He feels very hot", "He feels very weak", "He feels very dizzy"] },
  { scene: "patient-arrival", line: 7, id: "since-saturday", word: "sabato", means: "Saturday", right: "It started one day before Sunday", wrong: ["It started one day after Sunday", "It started on Sunday morning", "It started on Sunday evening"] },
  { scene: "patient-arrival", line: 9, id: "two-pills", word: "la sera", means: "in the evening", right: "He takes two pills a day", wrong: ["He takes four pills a day", "He takes two pills a night", "He takes four pills a night"] },
  { scene: "patient-arrival", line: 11, id: "talk-to-his-wife", word: "Le dica", means: "tell her", right: "You should talk to his wife", wrong: ["You should wait for his wife", "You should write to his wife", "You should call his wife later"] },
  { scene: "patient-arrival", line: 13, id: "how-long-to-wait", word: "aspettare", means: "to wait", right: "He wants to know if it takes long", wrong: ["He wants to know if it hurts a lot", "He wants to know if he can go home", "He wants to know if he must return"] },
  { scene: "patient-pain", line: 0, id: "it-will-pass", word: "Passerà", means: "it will pass", right: "She expects the pain to go away", wrong: ["She expects the pain to come back", "She expects the pain to get worse", "She expects the pain to last long"] },
  { scene: "patient-pain", line: 2, id: "low-on-the-right", word: "a destra", means: "on the right", right: "It hurts low down on the right", wrong: ["It hurts high up on the right", "It hurts low down on the left", "It hurts high up on the left"] },
  { scene: "patient-pain", line: 4, id: "since-last-night", word: "stanotte", means: "last night", right: "She has had pain since last night", wrong: ["She has had pain since this morning", "She has had pain for two days now", "She has had pain for two hours now"] },
  { scene: "patient-pain", line: 6, id: "worse-turning", word: "mi giro", means: "I turn over", right: "Turning over makes the pain worse", wrong: ["Lying still makes the pain worse", "Turning over makes the pain better", "Lying still makes the pain better"] },
  { scene: "patient-pain", line: 8, id: "worst-coughing", word: "tossisco", means: "I cough", right: "It hurts most when she coughs", wrong: ["It hurts most when she laughs", "It hurts most when she stands", "It hurts most when she bends"] },
  { scene: "patient-pain", line: 10, id: "wants-painkiller", word: "contro il male", means: "against the pain", right: "She asks you for a painkiller", wrong: ["She asks you for another tea", "She asks you for a blanket", "She asks you for some breakfast"] },
  { scene: "patient-pain", line: 12, id: "scared-now", word: "paura", means: "fear", right: "She is frightened by your words", wrong: ["She is comforted by your words", "She is confused by your words", "She is offended by your words"] },
  { scene: "patient-pain", line: 14, id: "will-ring-this-time", word: "stavolta", means: "this time", right: "She will ring if she needs you", wrong: ["She will not ring in any case", "She will ring every five minutes", "She will call out if she needs you"] },
];

/** The rows as the questions practice and the check ask. */
export const gistsOf = (rows: readonly CareReading[]): readonly GistTemplate[] =>
  rows.map(({ scene, line, id, word, means, right, wrong }) => ({
    id: `care-${id}`,
    heard: { scene, line },
    right,
    wrong,
    lesson: "word",
    listen: { word, means },
  }));

export const CARE_GIST = gistsOf(CARE_READINGS);
