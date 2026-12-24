import { gistsOf, type GistCourse, type SectorReading } from "./sector-gist.ts";

/**
 * The school's readings, from the parents' side (`de-ch-school.ts`,
 * `fr-ch-school.ts`): what the teacher, the office or another parent meant.
 * Each set of answers was tried against the question standard in both courses
 * before it was written here (2026-12-24).
 */
export const SCHOOL_READINGS: readonly SectorReading[] = [
  { scene: "kindergarten-pickup", line: 0, id: "just-coming", de: ["gleich", "in a moment"], fr: ["tout de suite", "right away"], right: "She is nearly ready", wrong: ["She has gone home already", "She does not want to come", "She is still asleep"] },
  { scene: "kindergarten-pickup", line: 2, id: "cried-briefly", de: ["kurz", "briefly"], fr: ["pas longtemps", "not for long"], right: "She was sad for a moment", wrong: ["She cried the whole day", "She is still crying now", "She was tired all morning"] },
  { scene: "kindergarten-pickup", line: 4, id: "missed-you", de: ["vermisst", "missed"], fr: ["manqué", "missed"], right: "She wanted to be with you", wrong: ["She did not see you", "She was angry with you", "She had forgotten you"] },
  { scene: "kindergarten-pickup", line: 5, id: "played-after", de: ["Danach", "after that"], fr: ["Après", "afterwards"], right: "Later she had company", wrong: ["She only played alone", "She fell out with Noah", "She played before she cried"] },
  { scene: "kindergarten-pickup", line: 8, id: "only-the-apple", de: ["nur", "only"], fr: ["seulement", "only"], right: "She was not very hungry", wrong: ["She ate everything up", "She does not like apples", "She gave her apple away"] },
  { scene: "kindergarten-pickup", line: 9, id: "wet-jacket", de: ["nass", "wet"], fr: ["mouillée", "wet"], right: "She cannot wear it tomorrow", wrong: ["Her jacket is lost", "Her jacket is too small", "She needs no jacket tomorrow"] },
  { scene: "kindergarten-pickup", line: 11, id: "finish-early", de: ["schon", "already"], fr: ["déjà", "already"], right: "Fetch her earlier than usual", wrong: ["It starts at eleven tomorrow", "She can stay longer tomorrow", "It finished early today"] },
  { scene: "kindergarten-pickup", line: 13, id: "only-if-told", de: ["sonst", "otherwise"], fr: ["sinon", "otherwise"], right: "They must know who fetches her", wrong: ["Her grandfather may not come", "They will ring her grandfather", "She has to go home alone"] },
  { scene: "parents-evening", line: 0, id: "welcome", de: ["willkommen", "welcome"], fr: ["bienvenue", "welcome"], right: "The evening is just starting", wrong: ["She is saying goodbye", "She is late this evening", "She is greeting the children"] },
  { scene: "parents-evening", line: 1, id: "childs-place", de: ["Platz", "place"], fr: ["place", "seat"], right: "Sit where your child sits", wrong: ["Sit next to your child", "Wait outside the room", "Your child must sit down"] },
  { scene: "parents-evening", line: 3, id: "just-ask", de: ["klar", "clear"], fr: ["clair", "clear"], right: "Questions are welcome", wrong: ["Please ask at the end", "She has a question for you", "Everything is clear to her"] },
  { scene: "parents-evening", line: 4, id: "class-camp", de: ["Klassenlager", "class camp"], fr: ["camp", "camp"], right: "The class goes away together", wrong: ["The parents go along too", "The school is closed in June", "The trip lasts one day"] },
  { scene: "parents-evening", line: 6, id: "list-in-may", de: ["bekommen", "get"], fr: ["recevrez", "will receive"], right: "You need not write it down now", wrong: ["You have to write a list", "The list was sent out already", "You can take a list now"] },
  { scene: "parents-evening", line: 8, id: "too-much", de: ["zu viel", "too much"], fr: ["trop", "too much"], right: "She can help if money is short", wrong: ["You have to pay today", "She finds the camp too dear", "Everybody pays a different price"] },
  { scene: "parents-evening", line: 9, id: "half-an-hour", de: ["höchstens", "at most"], fr: ["au maximum", "at most"], right: "Longer than that is not wanted", wrong: ["They need at least that long", "There is no homework this week", "He works too slowly"] },
  { scene: "parents-evening", line: 13, id: "not-tonight", de: ["Passt", "suits"], fr: ["vous va", "suits you"], right: "She offers you another day", wrong: ["She does not want to talk", "She has time right now", "She is free every Tuesday"] },
  { scene: "playground", line: 0, id: "red-bicycle", de: ["deine", "your"], fr: ["ta", "your"], right: "She asks if you are the parent", wrong: ["She likes your bicycle", "She asks what your name is", "She asks if you came by bicycle"] },
  { scene: "playground", line: 2, id: "on-the-slide", de: ["Rutschbahn", "slide"], fr: ["toboggan", "slide"], right: "That one is her son", wrong: ["Her son is not here", "Her son is on the swing", "She has two boys"] },
  { scene: "playground", line: 5, id: "here-too", de: ["auch", "too"], fr: ["aussi", "also"], right: "Noah goes there as well", wrong: ["She asks where you live", "Noah goes somewhere else", "She is looking for the kindergarten"] },
  { scene: "playground", line: 7, id: "same-class", de: ["vielleicht", "perhaps"], fr: ["peut-être", "perhaps"], right: "They may know each other", wrong: ["They are surely friends", "They are in different classes", "They were together last year"] },
  { scene: "playground", line: 9, id: "take-turns", de: ["abwechseln", "take turns"], fr: ["se relayer", "take turns"], right: "Each of you would walk some days", wrong: ["She wants you to walk every day", "She never walks with him", "The children should go alone"] },
  { scene: "playground", line: 11, id: "your-number", de: ["Gibst", "will you give"], fr: ["donnes", "give"], right: "She wants to be able to reach you", wrong: ["She gives you her number", "She asks for your address", "She wants to ring somebody now"] },
  { scene: "playground", line: 13, id: "birthday-saturday", de: ["Habt ihr Zeit", "are you free"], fr: ["libres", "free"], right: "She would like you to come", wrong: ["She has no time on Saturday", "The party was last Saturday", "She asks when Mia's birthday is"] },
  { scene: "playground", line: 15, id: "come-hungry", de: ["Hunger", "hunger"], fr: ["faim", "hunger"], right: "No present is needed", wrong: ["You should bring some food", "You should eat before you come", "There is nothing to eat"] },
  { scene: "sick-call", line: 4, id: "makes-a-note", de: ["schreibe", "write"], fr: ["note", "note down"], right: "The school knows about it now", wrong: ["You have to write a letter", "She will ring you back", "You should have rung earlier"] },
  { scene: "sick-call", line: 8, id: "homework-by-email", de: ["schickt", "sends"], fr: ["enverra", "will send"], right: "You need not fetch the homework", wrong: ["He has no homework today", "You should write to the teacher", "The teacher will ring tonight"] },
  { scene: "sick-call", line: 9, id: "test-on-friday", de: ["Rechentest", "maths test"], fr: ["calcul", "sums"], right: "The class has to do sums then", wrong: ["He passed a test on Friday", "The test was moved", "There is no school on Friday"] },
  { scene: "sick-call", line: 13, id: "get-well", de: ["gute Besserung", "get well soon"], fr: ["bon rétablissement", "get well soon"], right: "She hopes he is soon healthy", wrong: ["She says he looks better", "She asks how he is now", "She wants to talk to Lucas"] },
];

export const schoolGist = (course: GistCourse) => gistsOf("school", SCHOOL_READINGS, course);
