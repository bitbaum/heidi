import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Authored } from "../../i18n/authored.ts";

/**
 * The guided paths of the Swiss Standard German course (A09): what a learner
 * with no German follows, by the reason they are learning.
 *
 * A PATH IS AN ORDER OF SCENES, nothing more. Every lesson is a scene of
 * `situations/packs/de-ch-*.ts`; a path only says which of them, in which
 * order, for whom. Adding, dropping or reordering a path is an edit to this
 * list, and a test holds every lesson to a scene the course has, a role play
 * and a goal in both explanation languages.
 *
 * WHY THESE SEVEN. The fide test's fields of action (housing, work, job
 * search, authorities, transport, shopping, post/bank/insurance, health,
 * children) grouped by what a newcomer arrives with:
 *
 *   ankommen          the first weeks: commune, shop, neighbours, train, post, bank
 *   arbeit            the first day, the e-mail to a manager, the interview
 *   familie           neighbours, the teacher, the day-care e-mail
 *   gesundheit        the doctor on the phone, the pharmacy, the insurer
 *   amt-wohnen        registration, the flat, the neighbours, the landlord, the post
 *   schreiben         the form, the appointment e-mail, the landlord letter, the
 *                     e-mail to a manager, the insurer's letter: the written half
 *                     of the fide test, which must be Swiss Standard German
 *   fide              one scene from each field, A1 to B1, the test's order
 *
 * The first path a learner's reasons match is recommended (`recommendPath`),
 * so the broad ones come first and the specialised ones (writing, fide) are
 * chosen in the picker, or by something coming up (`immediate`: a letter to
 * write chooses «Schreiben» for two weeks).
 *
 * RUSSIAN (`ru`) beside the German and English of the path names, the lesson
 * goals and the checkpoints: the course serves newcomers who read the site in
 * Russian, and they saw these in English (walked 2026-12-16). Translated from
 * the German and English here; not yet read by a native speaker [unverified].
 * The role plays are still German and English.
 *
 * The writing lessons on Switzerland's conventions (`domain/lessons/writing.ts`:
 * times, francs, letters, the Swiss words) sit beside «Schreiben» and are
 * linked from it by the engine, not listed here: they are not scenes.
 */
export const SWISS_STANDARD_PATHS: readonly LearningPath[] = [
  {
    id: "ankommen",
    goals: ["start"],
    title: { de: "Ankommen", en: "Arriving", ru: "Обустройство" },
    course: "de-ch",
    reasons: ["moving", "everyday"],
    interests: ["everyday"],
    lessons: ["registration-office", "supermarket", "new-neighbours", "train-counter", "parcel-pickup", "bank-account"],
  },
  {
    id: "arbeit",
    goals: ["start"],
    title: { de: "Arbeit", en: "Work", ru: "Работа" },
    course: "de-ch",
    reasons: ["work"],
    interests: ["work"],
    immediate: ["meeting"],
    lessons: ["job-interview", "first-workday", "email-to-manager"],
  },
  {
    id: "familie",
    title: { de: "Familie & Schule", en: "Family & school", ru: "Семья и школа" },
    course: "de-ch",
    reasons: ["family"],
    immediate: ["school"],
    lessons: ["new-neighbours", "parent-teacher-talk", "appointment-email"],
  },
  {
    id: "gesundheit",
    title: { de: "Gesundheit", en: "Health", ru: "Здоровье" },
    course: "de-ch",
    // Chosen in the picker, or for two weeks when an appointment or a call is coming up:
    // a reason it shares with «Ankommen» never takes the recommendation from it.
    reasons: ["everyday"],
    immediate: ["appointment", "call"],
    lessons: ["doctor-by-phone", "pharmacy-counter", "insurer-letter"],
  },
  {
    id: "amt-wohnen",
    title: { de: "Amt & Wohnen", en: "Authorities & housing", ru: "Учреждения и жильё" },
    course: "de-ch",
    reasons: ["moving"],
    lessons: ["registration-office", "flat-viewing", "new-neighbours", "landlord-letter", "parcel-pickup"],
  },
  {
    id: "schreiben",
    title: { de: "Schreiben: Formulare, E-Mails, Briefe", en: "Writing: forms, e-mails, letters", ru: "Письмо: анкеты, e-mail, письма" },
    course: "de-ch",
    reasons: ["work", "moving"],
    immediate: ["letter"],
    lessons: ["registration-office", "appointment-email", "landlord-letter", "email-to-manager", "insurer-letter"],
  },
  {
    id: "fide",
    goals: ["exam"],
    title: { de: "fide-Vorbereitung", en: "fide test preparation", ru: "Подготовка к тесту fide" },
    course: "de-ch",
    reasons: ["moving"],
    lessons: [
      "registration-office",
      "supermarket",
      "train-counter",
      "doctor-by-phone",
      "flat-viewing",
      "first-workday",
      "parent-teacher-talk",
      "appointment-email",
      "landlord-letter",
      "job-interview",
    ],
  },
];

type Lesson = { focus: LessonFocus; after?: string; why?: Authored } & Authored;

/**
 * Each scene as a lesson: its goal as a task (fide's «Handlungsschritte»),
 * whether it starts by understanding or by answering, and the lesson it
 * builds on, with one line on why. A prerequisite orders a path and never
 * locks a lesson.
 */
export const SWISS_STANDARD_LESSONS: Readonly<Record<string, Lesson>> = {
  "registration-office": { focus: "understand", de: "Verstehe am Schalter, was die Gemeinde von dir wissen will, und füll das Formular aus.", en: "Understand at the counter what the municipality needs to know, and fill in the form.", ru: "Пойми у окошка, что община хочет о тебе знать, и заполни анкету." },
  supermarket: { focus: "understand", de: "Finde, was du suchst, und verstehe an der Kasse Preis und Fragen.", en: "Find what you are looking for, and understand the price and the questions at the till.", ru: "Найди то, что ищешь, и пойми на кассе цену и вопросы." },
  "new-neighbours": { focus: "respond", de: "Stell dich einer Nachbarin vor und verstehe die Regeln im Haus.", en: "Introduce yourself to a neighbour and understand the house rules.", ru: "Представься соседке и пойми правила дома." },
  "train-counter": { focus: "respond", de: "Kauf ein Billett und verstehe Abfahrt, Gleis und eine Durchsage.", en: "Buy a ticket and understand the departure, the platform and an announcement.", ru: "Купи билет и пойми время отправления, путь и объявление." },
  "parcel-pickup": { focus: "understand", de: "Hol ein Paket ab und schick einen Brief mit A-Post oder eingeschrieben.", en: "Collect a parcel and send a letter by A-Post or registered mail.", ru: "Забери посылку и отправь письмо почтой A-Post или заказным." },
  "bank-account": {
    focus: "transfer",
    de: "Eröffne ein Konto und kläre, was es kostet und wann Karte und PIN kommen.",
    en: "Open an account and clarify what it costs and when the card and PIN arrive.",
    ru: "Открой счёт и выясни, сколько он стоит и когда придут карта и PIN.",
    after: "registration-office",
    why: { de: "Bei der Gemeinde meldest du dich mit Pass und Adresse an; mit denselben Angaben eröffnest du jetzt ein Konto.", en: "At the municipality you register with your passport and address; with the same details you now open an account.", ru: "В общине ты регистрируешься с паспортом и адресом; с теми же данными теперь открываешь счёт." },
  },
  "doctor-by-phone": { focus: "respond", de: "Bitte am Telefon um einen Termin und sag, was dir fehlt und seit wann.", en: "Ask for an appointment on the phone and say what is wrong and since when.", ru: "Попроси по телефону о приёме и скажи, что тебя беспокоит и с каких пор." },
  "pharmacy-counter": {
    focus: "understand",
    de: "Verstehe in der Apotheke, wie du ein Medikament nimmst und was die Apothekerin wissen will.",
    en: "Understand at the pharmacy how to take a medicine and what the pharmacist needs to know.",
    ru: "Пойми в аптеке, как принимать лекарство и что хочет знать фармацевт.",
    after: "doctor-by-phone",
    why: { de: "Nach dem Arzt kommst du mit dem Rezept in die Apotheke.", en: "After the doctor, you take the prescription to the pharmacy.", ru: "После врача ты идёшь с рецептом в аптеку." },
  },
  "insurer-letter": {
    focus: "transfer",
    de: "Lies den Brief der Krankenkasse und frag am Telefon nach, was du nicht verstehst.",
    en: "Read the health insurer's letter and ask on the phone about what you don't understand.",
    ru: "Прочитай письмо больничной кассы и спроси по телефону о том, что непонятно.",
    after: "pharmacy-counter",
    why: { de: "In der Apotheke zeigst du die Versichertenkarte; jetzt verstehst du, was die Krankenkasse bezahlt und was du.", en: "At the pharmacy you show your insurance card; now you understand what the insurer pays and what you pay.", ru: "В аптеке ты показываешь страховую карточку; теперь ты понимаешь, что платит больничная касса, а что ты." },
  },
  "flat-viewing": { focus: "understand", de: "Verstehe bei einer Besichtigung Miete, Nebenkosten und was der Vermieter braucht.", en: "Understand the rent, the service charges and what the landlord needs at a viewing.", ru: "Пойми на просмотре квартиры аренду, дополнительные расходы и что нужно арендодателю." },
  "landlord-letter": {
    focus: "transfer",
    de: "Schreib der Verwaltung, was in der Wohnung kaputt ist, und verstehe die Antwort.",
    en: "Write to the property management about what is broken in the flat, and understand the reply.",
    ru: "Напиши управляющей компании, что в квартире сломано, и пойми ответ.",
    after: "flat-viewing",
    why: { de: "Bei der Besichtigung lernst du die Wörter der Wohnung; im Brief brauchst du sie, wenn etwas kaputt ist.", en: "At the viewing you learn the words for the flat; in the letter you need them when something breaks.", ru: "На просмотре ты узнаёшь слова о квартире; в письме они нужны, когда что-то сломалось." },
  },
  "first-workday": {
    focus: "understand",
    de: "Verstehe am ersten Arbeitstag Zeiten, Regeln und eine Aufgabe, und frag nach.",
    en: "Understand the times, the rules and a task on your first day at work, and ask again.",
    ru: "Пойми в первый рабочий день время, правила и задание и переспроси.",
    after: "job-interview",
    why: { de: "Nach dem Vorstellungsgespräch kommt der erste Tag.", en: "After the interview comes the first day.", ru: "После собеседования наступает первый рабочий день." },
  },
  "email-to-manager": {
    focus: "transfer",
    de: "Schreib deiner Chefin, dass du krank bist, und bitte um Ferien.",
    en: "Write to your manager that you are ill, and ask for holidays.",
    ru: "Напиши начальнице, что ты болеешь, и попроси отпуск.",
    after: "first-workday",
    why: { de: "Am ersten Tag lernst du das Team kennen; dann schreibst du deiner Chefin selbst.", en: "On the first day you get to know the team; then you write to your manager yourself.", ru: "В первый день ты знакомишься с командой; потом пишешь начальнице без чужой помощи." },
  },
  "job-interview": { focus: "respond", de: "Antworte im Vorstellungsgespräch auf Fragen zu dir, deiner Arbeit und deinen Sprachen.", en: "Answer questions about yourself, your work and your languages in a job interview.", ru: "Ответь на собеседовании на вопросы о себе, своей работе и своих языках." },
  "parent-teacher-talk": {
    focus: "understand",
    de: "Verstehe im Elterngespräch, wie es deinem Kind geht, und frag, wie du helfen kannst.",
    en: "Understand at the parent–teacher talk how your child is doing, and ask how you can help.",
    ru: "Пойми на встрече с учительницей, как дела у твоего ребёнка, и спроси, чем ты можешь помочь.",
    after: "new-neighbours",
    why: { de: "Mit der Nachbarin führst du ein erstes kurzes Gespräch; mit der Lehrerin hörst du länger zu und fragst nach.", en: "With the neighbour you have a first short conversation; with the teacher you listen for longer and ask questions.", ru: "С соседкой у тебя первый короткий разговор; с учительницей ты дольше слушаешь и задаёшь вопросы." },
  },
  "appointment-email": {
    focus: "transfer",
    de: "Lies eine Einladung zu einem Termin und antworte schriftlich mit einem anderen Vorschlag.",
    en: "Read an invitation to an appointment and answer in writing with another suggestion.",
    ru: "Прочитай приглашение на встречу и ответь письменно, предложив другое время.",
    after: "registration-office",
    why: { de: "Am Schalter füllst du ein Formular aus; jetzt schreibst du selbst eine Antwort.", en: "At the counter you fill in a form; now you write a reply yourself.", ru: "У окошка ты заполняешь анкету; теперь пишешь ответ без посторонней помощи." },
  },
};

/** What to play with a partner, or with the chat, for each lesson. */
export const SWISS_STANDARD_ROLE_PLAYS: Readonly<Record<string, Authored>> = {
  "registration-office": {
    de: "Du meldest dich bei der Gemeinde an. Dein Gegenüber fragt nach Pass, Adresse und Familie und lässt dich deinen Namen buchstabieren. Tauscht danach die Rollen.",
    en: "You register at the municipality. Your partner asks for your passport, address and family and has you spell your name. Then swap roles.",
  },
  supermarket: {
    de: "Frag im Laden, wo du Milch und Brot findest. An der Kasse fragt dein Gegenüber nach Kundenkarte und Sack und nennt den Preis. Tauscht danach die Rollen.",
    en: "Ask in the shop where to find milk and bread. At the till your partner asks about a loyalty card and a bag and says the price. Then swap roles.",
  },
  "new-neighbours": {
    de: "Stell dich im Treppenhaus einer Nachbarin vor. Sie erklärt dir die Waschküche und den Abfall. Frag nach, was du nicht verstehst. Tauscht danach die Rollen.",
    en: "Introduce yourself to a neighbour in the stairwell. She explains the laundry room and the rubbish. Ask about what you don't understand. Then swap roles.",
  },
  "train-counter": {
    de: "Kauf am Schalter ein Billett retour. Dein Gegenüber fragt nach Klasse und Halbtax und sagt dir Zeit und Gleis. Wiederhole Zeit und Gleis. Tauscht danach die Rollen.",
    en: "Buy a return ticket at the counter. Your partner asks about the class and the half-fare card and tells you the time and platform. Repeat the time and platform. Then swap roles.",
  },
  "parcel-pickup": {
    de: "Du holst auf der Post ein Paket ab und willst einen wichtigen Brief schicken. Dein Gegenüber fragt nach dem Ausweis und erklärt A-Post und Einschreiben. Tauscht danach die Rollen.",
    en: "You collect a parcel at the post office and want to send an important letter. Your partner asks for your ID and explains A-Post and registered mail. Then swap roles.",
  },
  "bank-account": {
    de: "Du eröffnest bei der Bank ein Konto für deinen Lohn. Dein Gegenüber fragt nach Ausweis und Adresse. Frag, was das Konto kostet und wann die Karte kommt. Tauscht danach die Rollen.",
    en: "You open a bank account for your salary. Your partner asks for your ID and address. Ask what the account costs and when the card arrives. Then swap roles.",
  },
  "doctor-by-phone": {
    de: "Ruf in einer Praxis an. Sag, was dir fehlt und seit wann. Dein Gegenüber schlägt eine Uhrzeit vor; frag nach, wenn du sie nicht verstehst, und wiederhole sie. Tauscht danach die Rollen.",
    en: "Call a practice. Say what is wrong and since when. Your partner suggests a time; ask again if you don't understand it, and repeat it. Then swap roles.",
  },
  "pharmacy-counter": {
    de: "Du gibst in der Apotheke ein Rezept ab. Das Medikament ist nicht da, aber es gibt ein anderes. Frag, wie du es nehmen musst. Tauscht danach die Rollen.",
    en: "You hand in a prescription at the pharmacy. The medicine isn't in stock, but there is another one. Ask how to take it. Then swap roles.",
  },
  "insurer-letter": {
    de: "Du rufst bei der Krankenkasse an, weil du einen Brief nicht verstehst. Frag, was die Franchise ist und was eine höhere Franchise bedeutet, und bitte um eine Offerte. Tauscht danach die Rollen.",
    en: "You call your health insurer because you don't understand a letter. Ask what the deductible is and what a higher one means, and ask for a quote. Then swap roles.",
  },
  "flat-viewing": {
    de: "Du besichtigst eine Wohnung. Frag nach Miete, Nebenkosten, Einzug und Waschküche. Dein Gegenüber sagt, welche Unterlagen es braucht. Tauscht danach die Rollen.",
    en: "You view a flat. Ask about the rent, the service charges, the moving-in date and the laundry room. Your partner says which documents are needed. Then swap roles.",
  },
  "landlord-letter": {
    de: "Schreib der Verwaltung fünf Sätze: Was ist kaputt, seit wann, wann bist du zu Hause, wie erreicht man dich. Dein Gegenüber antwortet mit einem Termin. Tauscht danach die Rollen.",
    en: "Write five sentences to the property management: what is broken, since when, when you are at home, how to reach you. Your partner replies with an appointment. Then swap roles.",
  },
  "first-workday": {
    de: "Es ist dein erster Arbeitstag. Dein Gegenüber zeigt dir alles und erklärt eine Aufgabe. Bitte darum, sie noch einmal zu zeigen, und frag nach Pause und Lohn. Tauscht danach die Rollen.",
    en: "It is your first day at work. Your partner shows you around and explains a task. Ask them to show it again, and ask about the break and pay. Then swap roles.",
  },
  "email-to-manager": {
    de: "Schreib deiner Chefin eine kurze E-Mail: Du bist krank, du gehst zum Arzt, und eine Arbeit ist fertig. Dein Gegenüber antwortet als Chefin. Tauscht danach die Rollen.",
    en: "Write your manager a short e-mail: you are ill, you are going to the doctor, and a piece of work is finished. Your partner replies as the manager. Then swap roles.",
  },
  "job-interview": {
    de: "Du bist im Vorstellungsgespräch. Dein Gegenüber fragt nach deiner Erfahrung, deinen Sprachen und wann du anfangen kannst. Stell am Schluss selbst eine Frage. Tauscht danach die Rollen.",
    en: "You are at a job interview. Your partner asks about your experience, your languages and when you can start. Ask a question yourself at the end. Then swap roles.",
  },
  "parent-teacher-talk": {
    de: "Du bist im Elterngespräch. Dein Gegenüber erzählt, wie es deinem Kind in der Schule geht. Frag, wie du zu Hause helfen kannst und wie du die Lehrerin erreichst. Tauscht danach die Rollen.",
    en: "You are at a parent–teacher talk. Your partner tells you how your child is doing at school. Ask how you can help at home and how to reach the teacher. Then swap roles.",
  },
  "appointment-email": {
    de: "Dein Gegenüber schlägt per E-Mail einen Termin vor. Antworte schriftlich: Du kannst nicht und schlägst einen anderen Tag vor. Dein Gegenüber bestätigt. Tauscht danach die Rollen.",
    en: "Your partner proposes an appointment by e-mail. Answer in writing: you can't make it and suggest another day. Your partner confirms. Then swap roles.",
  },
};

/** One new situation per path, played without help and judged at the end (L10). */
export const SWISS_STANDARD_CHECKPOINTS: Readonly<Record<string, Authored>> = {
  ankommen: {
    de: "Du bist neu in der Gemeinde und willst ein Abonnement für den Bus kaufen. Frag am Schalter nach Preis und Gültigkeit und wiederhole, was du verstanden hast.",
    en: "You are new in town and want to buy a bus pass. Ask at the counter about the price and how long it is valid, and repeat what you understood.",
    ru: "Ты недавно в общине и хочешь купить абонемент на автобус. Спроси у окошка о цене и сроке действия и повтори услышанное.",
  },
  arbeit: {
    de: "Deine Teamleiterin ändert kurz vor Feierabend deinen Dienstplan für morgen. Frag nach, wann du beginnst und was zuerst kommt, und fasse es zusammen.",
    en: "Just before the end of the day your team leader changes your schedule for tomorrow. Ask when you start and what comes first, and sum it up.",
    ru: "Незадолго до конца рабочего дня руководительница меняет твой график на завтра. Спроси, когда ты начинаешь и что делать сначала, и подведи итог.",
  },
  gesundheit: {
    de: "Die Praxis ruft an und verschiebt deinen Termin. Sag, dass du seit zwei Tagen Husten hast, frag nach dem neuen Tag und wiederhole ihn.",
    en: "The practice calls to move your appointment. Say you have had a cough for two days, ask for the new day and repeat it back.",
    ru: "Из практики звонят и переносят твой приём. Скажи, что у тебя уже два дня кашель, спроси о новом дне и повтори его.",
  },
  "amt-wohnen": {
    de: "In deiner Wohnung tropft das Wasser in der Küche. Ruf den Abwart an, erkläre das Problem und vereinbare, wann er kommt.",
    en: "Water is dripping in your kitchen. Call the caretaker, explain the problem and agree when he will come.",
    ru: "У тебя на кухне капает вода. Позвони смотрителю дома, объясни проблему и договорись, когда он придёт.",
  },
  familie: {
    de: "Die Lehrerin ruft an: Die Schulreise ist verschoben. Frag nach dem neuen Tag und was dein Kind mitbringen muss, und wiederhole es.",
    en: "The teacher calls: the school trip has been moved. Ask for the new day and what your child needs to bring, and repeat it back.",
    ru: "Звонит учительница: школьную поездку перенесли. Спроси о новом дне и о том, что ребёнку нужно взять с собой, и повтори.",
  },
  schreiben: {
    de: "Dein Deutschkurs fällt nächste Woche aus. Schreib der Kursleiterin eine kurze E-Mail: Frag, ob es einen Ersatztermin gibt und ob du die Unterlagen bekommst.",
    en: "Your German class is cancelled next week. Write the teacher a short e-mail: ask whether there is a replacement date and whether you will get the materials.",
    ru: "Твой курс немецкого на следующей неделе отменяется. Напиши руководительнице курса короткое письмо: спроси, будет ли замена и получишь ли ты материалы.",
  },
  fide: {
    de: "Du willst dich für einen Deutschkurs anmelden. Ruf an, frag nach Kurstagen, Uhrzeit und Preis, und schreib danach eine kurze E-Mail, mit der du dich anmeldest.",
    en: "You want to sign up for a German course. Call and ask about the days, the time and the price, then write a short e-mail to sign up.",
    ru: "Ты хочешь записаться на курс немецкого. Позвони, спроси о днях, времени и цене, а потом напиши короткое письмо, чтобы записаться.",
  },
};

/** The chat's opening draft for a lesson or a checkpoint: Swiss Standard German, never dialect. */
export function swissStandardConversationPrompt(lesson: unknown, checkpoint: unknown, language: "de" | "en"): string | undefined {
  if (typeof checkpoint === "string" && Object.hasOwn(SWISS_STANDARD_CHECKPOINTS, checkpoint)) {
    const task = SWISS_STANDARD_CHECKPOINTS[checkpoint]![language];
    return language === "de"
      ? `Spiele auf Schweizer Hochdeutsch die andere Rolle in dieser Situation: ${task} Sprich einfach und langsam. Beginne mit deinem ersten Satz und warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
      : `Play the other role in Swiss Standard German in this situation: ${task} Speak simply and slowly. Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
  }
  if (typeof lesson !== "string" || !Object.hasOwn(SWISS_STANDARD_ROLE_PLAYS, lesson)) return undefined;
  const task = SWISS_STANDARD_ROLE_PLAYS[lesson]![language];
  return language === "de"
    ? `Lass uns dieses Rollenspiel auf Schweizer Hochdeutsch üben. Ich lerne erst seit Kurzem Deutsch: Sprich einfach, in kurzen Sätzen. Übernimm die andere Rolle und warte nach jedem kurzen Beitrag auf meine Antwort. ${task}`
    : `Let's practise this role-play in Swiss Standard German. I have only just started learning German: speak simply, in short sentences. Take the other role and wait for my reply after each short turn. ${task}`;
}
