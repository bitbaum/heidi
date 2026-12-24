import { gistsOf, type GistCourse, type SectorReading } from "./sector-gist.ts";

/**
 * The readings of the first weeks in a new flat (`de-ch-relocation.ts`,
 * `fr-ch-relocation.ts`): what the management, the insurer, the caretaker or
 * the practice meant. Each set of answers was tried against the question
 * standard in both courses before it was written here (2026-12-24).
 */
export const RELOCATION_READINGS: readonly SectorReading[] = [
  { scene: "apartment-handover", line: 0, id: "kitchen-first", de: ["Fangen", "begin"], fr: ["commence", "start"], right: "The kitchen is checked first", wrong: ["The kitchen is not ready yet", "The kitchen comes last today", "You must clean the kitchen"] },
  { scene: "apartment-handover", line: 2, id: "any-damage", de: ["Schaden", "damage"], fr: ["dégâts", "damage"], right: "She asks if anything is broken", wrong: ["The oven has to be replaced", "She has found something broken", "You have to pay for damage"] },
  { scene: "apartment-handover", line: 5, id: "small-crack", de: ["Riss", "crack"], fr: ["fissure", "crack"], right: "The washbasin is slightly damaged", wrong: ["The washbasin is brand new", "The washbasin is not clean", "The washbasin is being repaired"] },
  { scene: "apartment-handover", line: 8, id: "four-keys", de: ["Schlüssel", "keys"], fr: ["clés", "keys"], right: "The letterbox has its own key", wrong: ["The cellar key is missing", "You only get two keys", "She keeps the letterbox key"] },
  { scene: "apartment-handover", line: 11, id: "read-then-sign", de: ["durchlesen", "read through"], fr: ["relire", "read again"], right: "Read it before you sign", wrong: ["Sign it now, read it later", "You do not have to sign", "She has signed for you"] },
  { scene: "apartment-handover", line: 14, id: "tell-commune", de: ["Vergessen", "forget"], fr: ["oubliez", "forget"], right: "You still have to register", wrong: ["She has registered you already", "You registered too late", "You do not need to register"] },
  { scene: "health-insurance", line: 0, id: "how-help", de: ["tun", "do"], fr: ["faire", "do"], right: "He asks what you need", wrong: ["He asks you to wait", "He asks who you are", "He cannot help you today"] },
  { scene: "health-insurance", line: 2, id: "since-when", de: ["wann", "when"], fr: ["quand", "when"], right: "He asks when you arrived", wrong: ["He asks how long you will stay", "He asks where you live now", "He asks when you will leave"] },
  { scene: "health-insurance", line: 6, id: "cheaper-but", de: ["tiefer", "lower"], fr: ["moins", "less"], right: "Each month costs less", wrong: ["Each month costs more", "The insurer pays all your costs", "The costs are always the same"] },
  { scene: "health-insurance", line: 8, id: "every-month", de: ["Monat", "month"], fr: ["mois", "month"], right: "You pay it twelve times a year", wrong: ["You pay it only once", "You pay it when you are ill", "You get it back every month"] },
  { scene: "health-insurance", line: 10, id: "dentist-extra", de: ["Zahnarzt", "dentist"], fr: ["dentiste", "dentist"], right: "The dentist is not included", wrong: ["The dentist is always included", "You must change your dentist", "The dentist costs nothing"] },
  { scene: "health-insurance", line: 14, id: "is-that-right", de: ["Stimmt", "is right"], fr: ["juste", "right"], right: "He checks your address", wrong: ["He did not hear your address", "Your address is wrong", "He gives you his address"] },
  { scene: "health-insurance", line: 16, id: "today-still", de: ["noch heute", "still today"], fr: ["aujourd'hui", "today"], right: "It arrives before tomorrow", wrong: ["It will come next week", "You had it yesterday", "He sent it this morning"] },
  { scene: "repair", line: 2, id: "which-room", de: ["oder", "or"], fr: ["ou", "or"], right: "He asks which room it is", wrong: ["Both rooms have a problem", "He will check both rooms", "He asks what is broken"] },
  { scene: "repair", line: 4, id: "since-when-broken", de: ["Seit", "since"], fr: ["Depuis", "since"], right: "He wants to know how long", wrong: ["He asks when he can come", "He asks what time it is", "He asks when you moved in"] },
  { scene: "repair", line: 7, id: "between-eight-ten", de: ["zwischen", "between"], fr: ["entre", "between"], right: "He comes in the morning", wrong: ["He comes this evening", "He comes at eight exactly", "He needs two hours for it"] },
  { scene: "repair", line: 9, id: "somebody-else", de: ["jemand", "somebody"], fr: ["quelqu'un", "somebody"], right: "He asks who could let him in", wrong: ["He is sending somebody else", "He wants to come later", "Nobody is allowed in"] },
  { scene: "repair", line: 11, id: "drips-no-more", de: ["nicht mehr", "no longer"], fr: ["plus", "no longer"], right: "The tap works again", wrong: ["The tap still drips", "The tap drips more now", "He could not repair the tap"] },
  { scene: "repair", line: 12, id: "part-missing", de: ["fehlt", "is missing"], fr: ["manque", "is missing"], right: "He cannot finish it yet", wrong: ["The radiator works again", "The radiator is too old", "You have to buy the part"] },
  { scene: "repair", line: 14, id: "lend-heater", de: ["leihe", "lend"], fr: ["prête", "lend"], right: "You will not have to freeze", wrong: ["You should buy a heater", "He is selling you a heater", "He needs his heater back today"] },
  { scene: "repair", line: 16, id: "they-pay", de: ["kümmert", "takes care"], fr: ["occupe", "takes care"], right: "The bill is not yours", wrong: ["You pay the management later", "You have to call them", "The management will not pay"] },
  { scene: "new-doctor", line: 2, id: "nobody-new", de: ["niemanden", "nobody"], fr: ["personne", "nobody"], right: "The practice is full", wrong: ["Nobody is there at the moment", "The doctor is on holiday", "She has a place for you"] },
  { scene: "new-doctor", line: 4, id: "try-there", de: ["Versuchen", "try"], fr: ["Essayez", "try"], right: "There is a new doctor there", wrong: ["Her practice has moved there", "You should come back tomorrow", "She will call them for you"] },
  { scene: "new-doctor", line: 6, id: "on-the-website", de: ["finden", "find"], fr: ["trouverez", "will find"], right: "The number is on the internet", wrong: ["She will send you the number", "She does not know the number", "Write it on the website"] },
  { scene: "new-doctor", line: 10, id: "is-it-urgent", de: ["rasch", "quickly"], fr: ["rapidement", "quickly"], right: "She asks if you can wait", wrong: ["You have to come quickly", "She has no time for you", "The appointment will be short"] },
  { scene: "new-doctor", line: 13, id: "bring-list", de: ["Bringen", "bring"], fr: ["Apportez", "bring"], right: "Write down what you take", wrong: ["Bring all your medicines", "Stop taking your medicines", "She has your list already"] },
  { scene: "new-doctor", line: 14, id: "takes-longer", de: ["länger", "longer"], fr: ["plus longtemps", "longer"], right: "Plan more time for the first visit", wrong: ["The first visit is very short", "Every visit takes the same time", "The first visit is later"] },
  { scene: "new-doctor", line: 16, id: "call-before", de: ["schlecht", "unwell"], fr: ["sentez", "feel"], right: "Do not wait if you get ill", wrong: ["Call her in three weeks", "Only call when you are well", "Come today if you can"] },
];

export const relocationGist = (course: GistCourse) => gistsOf("relocation", RELOCATION_READINGS, course);
