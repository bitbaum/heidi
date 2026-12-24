import type { GistTemplate } from "../../../domain/practice/templates/template.ts";

/**
 * «What is meant?» on the care scenes, for the courses glossed in English
 * (`de-ch-care.ts`, `fr-ch-care.ts`): a resident, a colleague or a daughter
 * says something, and the learner chooses what it means for the shift.
 *
 * ONE LIST FOR THE COURSES. The scenes tell the same shift line by line, so
 * the readings are written once and each course names the word its own line
 * turns on. `care-gist.test.ts` holds the lines to each other: a line that
 * moves in one course fails there, not in front of a learner.
 *
 * THE WRONG READINGS ARE MISTAKES THAT WOULD COST SOMETHING on a shift: he
 * goes to the doctor instead of the doctor coming, she drank enough instead
 * of too little, leave him alone instead of come back soon. Never a joke and
 * never another topic, or the question is answered without the language.
 */
type Course = "de-ch" | "fr-ch";
type Word = readonly [word: string, means: string];
type Row = { scene: string; line: number; id: string; de: Word; fr: Word; right: string; wrong: readonly [string, string, string] };

export const CARE_READINGS: readonly Row[] = [
  { scene: "handover", line: 0, id: "quiet-night", de: ["ruhig", "quiet"], fr: ["calme", "quiet"], right: "Little happened last night", wrong: ["A lot happened last night", "Nobody slept last night", "It was cold last night"] },
  { scene: "handover", line: 2, id: "rang-twice", de: ["geläutet", "rang"], fr: ["sonné", "rang"], right: "He called for help two times", wrong: ["He got out of bed two times", "He was awake at two", "He fell two times"] },
  { scene: "handover", line: 4, id: "unsteady", de: ["unsicher", "unsteady"], fr: ["stable", "steady"], right: "He was not walking safely", wrong: ["He did not find the toilet", "He did not want to get up", "He went without any trouble"] },
  { scene: "handover", line: 5, id: "ate-little", de: ["fast nichts", "almost nothing"], fr: ["presque rien", "almost nothing"], right: "She left most of her food", wrong: ["She ate much too fast", "She finished all her food", "She had her dinner late"] },
  { scene: "handover", line: 7, id: "watch-drinking", de: ["achtet", "keep an eye on it"], fr: ["attention", "watch out for it"], right: "She has to drink more today", wrong: ["She may only have tea today", "She drank enough yesterday", "She should not have tea today"] },
  { scene: "handover", line: 8, id: "in-the-records", de: ["geschrieben", "written"], fr: ["noté", "written down"], right: "You can look everything up", wrong: ["You still have to note it all", "Some of the notes are missing", "You should tell the others"] },
  { scene: "handover", line: 9, id: "doctor-at-ten", de: ["zu Herrn Meier", "to Mr Meier"], fr: ["vient voir", "is coming to see"], right: "The doctor will be here at ten", wrong: ["He has to go to the doctor at ten", "The doctor was here at ten", "The doctor will ring at ten"] },
  { scene: "handover", line: 12, id: "take-the-rooms", de: ["übernehmen", "take on"], fr: ["prendre", "take"], right: "You would look after four rooms", wrong: ["You would clean one room", "You would move to another ward", "You would swap with a colleague"] },
  { scene: "handover", line: 15, id: "daughter-comes-by", de: ["vorbei", "by"], fr: ["passe", "is coming by"], right: "Her daughter will visit today", wrong: ["Her daughter visited yesterday", "She will visit her daughter", "Her daughter will ring today"] },
  { scene: "morning-care", line: 1, id: "still-tired", de: ["müde", "tired"], fr: ["fatiguée", "tired"], right: "She would like more sleep", wrong: ["She would like her breakfast", "She slept longer than usual", "She would like to get up"] },
  { scene: "morning-care", line: 3, id: "curtains-a-little", de: ["nur ein wenig", "only a little"], fr: ["juste un peu", "just a little"], right: "Let in some light, not all of it", wrong: ["Leave them shut, she is sleeping", "Open them wide, it is too dark", "Close them, it is getting late"] },
  { scene: "morning-care", line: 5, id: "dizzy", de: ["schwindlig", "dizzy"], fr: ["la tête qui tourne", "a spinning head"], right: "She could fall if you hurry", wrong: ["She is cold and wants a blanket", "She is hungry and wants to hurry", "She has a pain in her leg"] },
  { scene: "morning-care", line: 7, id: "better-again", de: ["geht es wieder", "it is all right again"], fr: ["ça va mieux", "it is better"], right: "You can carry on now", wrong: ["You should call the nurse", "She has to lie down again", "It is getting worse"] },
  { scene: "morning-care", line: 9, id: "wash-first", de: ["Zuerst", "first"], fr: ["D'abord", "first"], right: "Breakfast can wait", wrong: ["Breakfast comes first", "She has washed already", "She will not wash today"] },
  { scene: "morning-care", line: 13, id: "blue-blouse", de: ["kommt", "is coming"], fr: ["vient", "is coming"], right: "She is dressing for a visitor", wrong: ["Her daughter is bringing clothes", "It is a present for her daughter", "She does not mind what she wears"] },
  { scene: "pain", line: 4, id: "hardly-slept", de: ["kaum", "hardly"], fr: ["presque pas", "hardly"], right: "He was awake most of the night", wrong: ["He slept in spite of the pain", "He woke up only once", "He was asleep the whole night"] },
  { scene: "pain", line: 6, id: "got-up-fast", de: ["aufgestanden", "got up"], fr: ["levé", "got up"], right: "He did not fall", wrong: ["He fell out of bed", "He fell on the stairs", "He cannot remember"] },
  { scene: "pain", line: 8, id: "better-lying", de: ["Im Liegen", "lying down"], fr: ["Couché", "lying down"], right: "It is worse when he stands", wrong: ["It is worse when he lies down", "It started seven days ago", "It is better when he walks"] },
  { scene: "pain", line: 9, id: "down-to-the-knee", de: ["zieht", "pulls"], fr: ["descend", "goes down"], right: "The pain runs down his leg", wrong: ["Only the knee is painful", "The pain runs up his back", "The knee is swollen"] },
  { scene: "pain", line: 11, id: "not-alone", de: ["nicht lange", "not for long"], fr: ["pas", "not"], right: "He wants you to come back soon", wrong: ["He wants some time on his own", "He wants to sleep a little", "He wants to ring his family"] },
  { scene: "pain", line: 15, id: "coming-with-you", de: ["gleich", "right away"], fr: ["tout de suite", "right away"], right: "Your colleague is on the way", wrong: ["Your colleague will look later", "Your colleague knew already", "Your colleague sends you alone"] },
  { scene: "relative-phone", line: 5, id: "glad-to-hear", de: ["freut", "makes glad"], fr: ["Tant mieux", "good to hear"], right: "She is happy with your news", wrong: ["She was tired herself last week", "She is worried by your news", "She was here last week"] },
  { scene: "relative-phone", line: 6, id: "what-the-doctor-said", de: ["gesagt", "said"], fr: ["dit", "said"], right: "She asks for medical news", wrong: ["She asks to speak to the doctor", "She asks when the doctor comes", "She asks for another doctor"] },
  { scene: "relative-phone", line: 9, id: "after-five", de: ["nach", "after"], fr: ["Après", "after"], right: "Ring her in the evening", wrong: ["Ring her before lunch", "Ring her in five minutes", "She will ring you herself"] },
  { scene: "relative-phone", line: 14, id: "visit-on-sunday", de: ["besuchen", "visit"], fr: ["venir voir", "come and see"], right: "She would like to come at the weekend", wrong: ["She was there at the weekend", "She cannot come at the weekend", "She wants to take her mother home"] },
  { scene: "relative-phone", line: 16, id: "give-her-my-love", de: ["Gruss", "greeting"], fr: ["Embrassez", "give a kiss"], right: "You should pass something on", wrong: ["You should ring her back", "You should keep the call a secret", "You should wake her mother"] },
];

export function careGist(course: Course): GistTemplate[] {
  return CARE_READINGS.map((row) => {
    const [word, means] = course === "de-ch" ? row.de : row.fr;
    return { id: `care-${row.id}`, heard: { scene: row.scene, line: row.line }, right: row.right, wrong: row.wrong, lesson: "small-word", listen: { word, means } };
  });
}
