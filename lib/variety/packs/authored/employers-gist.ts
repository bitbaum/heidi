import { gistsOf, type GistCourse, type SectorReading } from "./sector-gist.ts";

/**
 * The readings of the first year in an office (`de-ch-office.ts`,
 * `fr-ch-work.ts`): what a colleague at the machine, a caller, the head of
 * the meeting or the manager meant. Each set of answers was tried against the
 * question standard in both courses before it was written here (2026-12-24).
 */
export const EMPLOYERS_READINGS: readonly SectorReading[] = [
  { scene: "coffee-break", line: 4, id: "saw-the-alps", de: ["gesehen", "seen"], fr: ["voyait", "could see"], right: "The mountains were very clear", wrong: ["The Alps were in the clouds", "It was raining in the Alps", "The wind was too cold"] },
  { scene: "coffee-break", line: 6, id: "at-parents", de: ["Eltern", "parents"], fr: ["parents", "parents"], right: "She visited her family", wrong: ["Her parents came to visit", "She stayed at home alone", "She had to work"] },
  { scene: "coffee-break", line: 9, id: "vote-sunday", de: ["abgestimmt", "voted"], fr: ["votation", "popular vote"], right: "The country votes this weekend", wrong: ["The office is open on Sunday", "She voted last Sunday", "There is a party on Sunday"] },
  { scene: "coffee-break", line: 11, id: "over-lunch", de: ["erkläre", "explain"], fr: ["explique", "explain"], right: "She will tell you at noon", wrong: ["She does not know either", "She has no time for lunch", "Ask somebody else about it"] },
  { scene: "coffee-break", line: 12, id: "back-to-work", de: ["zurück", "back"], fr: ["retourne", "go back"], right: "The break is over for her", wrong: ["Her meeting is over now", "She wants another coffee", "She will come back later"] },
  { scene: "office-phone", line: 1, id: "speak-to", de: ["sprechen", "speak"], fr: ["parler", "speak"], right: "She asks for somebody else", wrong: ["She wants to speak to you", "Mr Berset is calling you", "She has spoken to him already"] },
  { scene: "office-phone", line: 4, id: "about-invoice", de: ["wegen", "about"], fr: ["dites", "tell"], right: "He should know that she called", wrong: ["He should pay the bill today", "She has not received a bill", "She will send him a bill"] },
  { scene: "office-phone", line: 10, id: "before-noon", de: ["zurückrufen", "call back"], fr: ["rappeler", "call back"], right: "She wants a call this morning", wrong: ["She will call again at noon", "He should call after lunch", "She is not there this morning"] },
  { scene: "team-meeting", line: 0, id: "four-items", de: ["vier", "four"], fr: ["quatre", "four"], right: "The meeting is beginning", wrong: ["The meeting lasts four hours", "Four people are missing", "They meet four times"] },
  { scene: "team-meeting", line: 1, id: "december-first", de: ["erste", "first"], fr: ["Premier", "first"], right: "December is discussed first", wrong: ["December is discussed last", "The plan is finished already", "The first of December is free"] },
  { scene: "team-meeting", line: 8, id: "project-first", de: ["schwierig", "difficult"], fr: ["difficile", "difficult"], right: "The project comes before holidays", wrong: ["February is a good time", "The project is finished already", "The project is too difficult"] },
  { scene: "team-meeting", line: 10, id: "next-week", de: ["nächste Woche", "next week"], fr: ["semaine prochaine", "next week"], right: "You will talk about it later", wrong: ["You will talk about it today", "She has no time for you", "She wants to decide now"] },
  { scene: "team-meeting", line: 12, id: "who-writes", de: ["Wer", "who"], fr: ["Qui", "who"], right: "Somebody has to take notes", wrong: ["She will take the notes", "She asks who is missing", "She asks who wrote it"] },
  { scene: "team-meeting", line: 14, id: "to-everyone", de: ["alle", "everyone"], fr: ["tout le monde", "everyone"], right: "The whole team should get it", wrong: ["Only she should get it", "Everyone sends you theirs", "She will send it herself"] },
  { scene: "team-meeting", line: 15, id: "ten-early", de: ["früher", "earlier"], fr: ["en avance", "early"], right: "It went faster than planned", wrong: ["It took longer than planned", "The next one starts in ten minutes", "They continue in ten minutes"] },
  { scene: "review-talk", line: 2, id: "customers-too", de: ["loben", "praise"], fr: ["du bien", "good things"], right: "Others say good things about you", wrong: ["The customers are complaining", "You should thank the customers", "The customers want a new person"] },
  { scene: "review-talk", line: 3, id: "still-hard", de: ["schwer", "hard"], fr: ["difficile", "hard"], right: "She asks what gives you trouble", wrong: ["She asks what you like best", "She thinks you are too slow", "She says the work gets harder"] },
  { scene: "review-talk", line: 5, id: "ask-at-once", de: ["niemanden", "nobody"], fr: ["personne", "nobody"], right: "You may interrupt them", wrong: ["Please ask after the meeting", "Nobody will answer you", "You ask too many questions"] },
  { scene: "review-talk", line: 7, id: "choose-one", de: ["Such", "look for"], fr: ["Choisis", "choose"], right: "You pick the course yourself", wrong: ["She has chosen a course", "The course costs nothing", "She will look for a course"] },
  { scene: "review-talk", line: 10, id: "go-along", de: ["begleitest", "go along with"], fr: ["accompagnes", "go along with"], right: "You learn from him first", wrong: ["Julien will replace you", "Julien is leaving soon", "You start on your own"] },
  { scene: "review-talk", line: 14, id: "read-first", de: ["bevor", "before"], fr: ["avant", "before"], right: "Do not sign it at once", wrong: ["Sign it now, then read it", "You do not have to sign", "She has signed it already"] },
];

export const employersGist = (course: GistCourse) => gistsOf("employers", EMPLOYERS_READINGS, course);
