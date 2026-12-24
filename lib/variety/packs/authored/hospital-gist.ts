import { gistsOf, type GistCourse, type SectorReading } from "./sector-gist.ts";

/**
 * The hospital's readings (`de-ch-hospital.ts`, `fr-ch-hospital.ts`). The
 * wrong ones are what somebody would believe who caught one word and missed
 * the sentence; each set was tried against the question standard in both
 * courses before it was written here (2026-12-24).
 */
export const HOSPITAL_READINGS: readonly SectorReading[] = [
  { scene: "emergency", line: 1, id: "off-the-bicycle", de: ["gefallen", "fallen"], fr: ["tombé", "fallen"], right: "He got hurt while cycling", wrong: ["He came here by bicycle", "Somebody stole his bicycle", "He slipped on the stairs"] },
  { scene: "emergency", line: 3, id: "swollen-wrist", de: ["geschwollen", "swollen"], fr: ["gonflé", "swollen"], right: "The joint has got thicker", wrong: ["It is bleeding a lot", "He cannot feel it any more", "It has gone cold"] },
  { scene: "emergency", line: 6, id: "by-itself", de: ["von selbst", "by itself"], fr: ["tout seul", "by itself"], right: "He hoped to do without a doctor", wrong: ["He came here straight away", "He came here without his family", "He wanted to call an ambulance"] },
  { scene: "emergency", line: 12, id: "no-allergy", de: ["soviel ich weiss", "as far as I know"], fr: ["pas que je sache", "not that I know of"], right: "He has never noticed one", wrong: ["He is allergic, but not badly", "He does not want to say", "He was allergic as a child"] },
  { scene: "emergency", line: 13, id: "how-long-to-wait", de: ["lange", "long"], fr: ["longtemps", "for a long time"], right: "He asks when it is his turn", wrong: ["He has waited for hours", "He does not want to wait", "He asks who is before him"] },
  { scene: "admission", line: 1, id: "where-is-the-room", de: ["Wo", "where"], fr: ["Où", "where"], right: "She does not know where to go", wrong: ["She does not like her room", "She wants another room", "She would like to go home"] },
  { scene: "admission", line: 3, id: "anyone-else", de: ["noch jemand", "anyone else"], fr: ["quelqu'un d'autre", "somebody else"], right: "She asks if she is alone there", wrong: ["She wants to be alone", "She asks who you are", "She asks if someone was here"] },
  { scene: "admission", line: 5, id: "when-it-is-noisy", de: ["laut", "loud"], fr: ["bruit", "noise"], right: "She needs quiet at night", wrong: ["She talks in her sleep", "She slept badly last night", "She is always tired"] },
  { scene: "admission", line: 7, id: "where-to-put-things", de: ["Sachen", "things"], fr: ["affaires", "things"], right: "She wants to unpack", wrong: ["She has lost her bag", "She wants to lie down", "Her things are still at home"] },
  { scene: "admission", line: 10, id: "too-high", de: ["zu hoch", "too high"], fr: ["trop haute", "too high"], right: "She asks if the reading is normal", wrong: ["She finds the bed too high", "She wants to measure it herself", "She asks for a lower price"] },
  { scene: "admission", line: 12, id: "when-is-she-coming", de: ["Wann", "when"], fr: ["quand", "when"], right: "She wants to know how soon", wrong: ["She asks who is coming", "She has seen the doctor", "She does not want a visit"] },
  { scene: "admission", line: 14, id: "something-at-night", de: ["brauche", "need"], fr: ["besoin", "need"], right: "She asks how to call for help", wrong: ["She needs something right now", "She cannot sleep at night", "She would like a night light"] },
  { scene: "discharge", line: 1, id: "at-last", de: ["Endlich", "at last"], fr: ["Enfin", "at last"], right: "He is glad to leave", wrong: ["He would rather stay", "He is surprised to hear it", "He is afraid to go home"] },
  { scene: "discharge", line: 3, id: "son-at-two", de: ["mein Sohn", "my son"], fr: ["mon fils", "my son"], right: "He has somebody to take him", wrong: ["He is going home by taxi", "He is visiting his son", "He leaves in two hours"] },
  { scene: "discharge", line: 4, id: "keep-taking", de: ["weiter", "further"], fr: ["continuer", "continue"], right: "He asks if he can stop them", wrong: ["He has no more tablets", "He forgot his tablets today", "He asks what they cost"] },
  { scene: "discharge", line: 7, id: "come-again", de: ["noch einmal", "once more"], fr: ["revenir", "come back"], right: "He asks about another visit", wrong: ["He wants to stay longer", "He does not want to return", "He asks who is coming"] },
  { scene: "discharge", line: 11, id: "a-certificate", de: ["Arztzeugnis", "medical certificate"], fr: ["certificat médical", "medical certificate"], right: "He has to prove he was ill", wrong: ["His boss is a doctor", "He has to ring his boss", "His boss was ill as well"] },
  { scene: "shift-colleagues", line: 0, id: "work-for-me", de: ["für mich", "for me"], fr: ["à ma place", "instead of me"], right: "Your colleague needs the day off", wrong: ["You would work with your colleague", "Your colleague works on Saturday", "Your colleague did your shift"] },
  { scene: "shift-colleagues", line: 5, id: "change-the-rota", de: ["ändern", "change"], fr: ["changer", "change"], right: "She has to know about the swap", wrong: ["She does not allow the swap", "She has a new job", "She wants to swap as well"] },
  { scene: "shift-colleagues", line: 8, id: "quick-coffee", de: ["schnell", "quickly"], fr: ["vite", "quickly"], right: "Your colleague suggests a short break", wrong: ["Your colleague has had coffee", "Your colleague works too slowly", "Your colleague drinks too much coffee"] },
  { scene: "shift-colleagues", line: 12, id: "ringing-again", de: ["schon wieder", "yet again"], fr: ["encore", "again"], right: "It is not the first call", wrong: ["The bell is broken", "Nobody is in the room", "The phone is ringing"] },
  { scene: "shift-colleagues", line: 16, id: "after-the-break", de: ["nach", "after"], fr: ["après", "after"], right: "Have your break first", wrong: ["There is no break today", "The break lasts three hours", "You meet during the break"] },
];

export const hospitalGist = (course: GistCourse) => gistsOf("hospital", HOSPITAL_READINGS, course);
