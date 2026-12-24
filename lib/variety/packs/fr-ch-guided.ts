import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";
import { CARE_CHECKPOINT, CARE_LESSONS, CARE_ROLE_PLAYS, carePath } from "./care-guided.ts";
import { HOSPITAL_CHECKPOINT, HOSPITAL_LESSONS, HOSPITAL_ROLE_PLAYS, hospitalPath } from "./hospital-guided.ts";

/**
 * The Swiss French course's guided paths: «Everyday in Romandie», «Work»,
 * «Health», «Commune & housing». Every lesson is a scene the course has
 * lines for (`lib/situations/packs/fr-ch-*.ts`); a path only orders them.
 *
 * WRITING. The fifth path, writing the way Romandie writes, is not listed
 * here: the engine builds it from the pack's `writtenConventions`
 * (`lessons/writing.ts`), and this course's are the Federal Chancellery's
 * French conventions and Romandie's words (`fr-ch-conventions.ts`).
 *
 * Goals name a task, never a language. German and English are the
 * explanation languages the chat prompt is written in; French is what a
 * reader of the site in French sees (2026-12-16: they read English between
 * French buttons). Other interface languages read the English.
 */
const COURSE = "fr-ch";

export const FR_CH_PATHS: readonly LearningPath[] = [
  {
    id: "everyday-romandie",
    title: { de: "Alltag in der Romandie", en: "Everyday in Romandie", fr: "Le quotidien en Suisse romande" },
    course: COURSE,
    reasons: ["everyday", "moving", "family"],
    interests: ["everyday", "food"],
    lessons: ["bakery", "shopping", "restaurant", "asking-the-way", "tram", "post-office", "neighbours", "laundry-room"],
  },
  {
    id: "work",
    goals: ["start"],
    title: { de: "Arbeiten in der Romandie", en: "Working in Romandie", fr: "Travailler en Suisse romande" },
    course: COURSE,
    reasons: ["work"],
    interests: ["work"],
    immediate: ["meeting"],
    lessons: ["at-work", "coffee-break", "office-phone", "team-meeting"],
  },
  {
    id: "health",
    title: { de: "Beim Arzt und in der Apotheke", en: "At the doctor's and the pharmacy", fr: "Chez le médecin et à la pharmacie" },
    course: COURSE,
    reasons: ["everyday", "moving", "family"],
    immediate: ["appointment"],
    lessons: ["appointment", "doctor", "pharmacy"],
  },
  {
    id: "commune-housing",
    goals: ["start"],
    title: { de: "Gemeinde und Wohnung", en: "Commune and housing", fr: "Commune et logement" },
    course: COURSE,
    reasons: ["moving"],
    immediate: ["call"],
    lessons: ["municipality", "apartment-viewing", "apartment-handover", "health-insurance", "laundry-room"],
  },
  {
    id: "school",
    title: { de: "Schule", en: "School", fr: "L’école" },
    course: COURSE,
    reasons: ["family"],
    immediate: ["school"],
    lessons: ["school-parents", "sick-call", "neighbours"],
  },
  carePath(COURSE),
  hospitalPath(COURSE),
];

/** German and English for the chat prompt, French for a reader on `/fr` (`i18n/hand-written.ts`). */
type Bilingual = Texts;
type Lesson = { focus: LessonFocus; after?: string; why?: Bilingual } & Bilingual;

export const FR_CH_LESSONS: Record<string, Lesson> = {
  bakery: { focus: "understand", de: "Verstehe in der Bäckerei, was man dich fragt und was es kostet.", en: "Understand what you are asked at the bakery and what it costs.", fr: "Comprends ce qu’on te demande à la boulangerie et combien ça coûte." },
  shopping: {
    focus: "respond",
    de: "Frag im Laden nach einem Produkt und antworte an der Kasse.",
    en: "Ask for a product in the shop and answer at the till.", fr: "Demande un produit au magasin et réponds à la caisse.",
    after: "bakery",
    why: { de: "Erst verstehst du die Fragen an der Theke und die Preise; dann fragst du selbst und antwortest an der Kasse.", en: "First you understand the questions at the counter and the prices; then you ask yourself and answer at the till.", fr: "D’abord tu comprends les questions au comptoir et les prix ; ensuite tu demandes toi-même et tu réponds à la caisse." },
  },
  tram: { focus: "transfer", de: "Kauf ein Billett und bleib ruhig, wenn kontrolliert wird.", en: "Buy a ticket and stay calm when tickets are checked.", fr: "Achète un billet et garde ton calme au contrôle.", after: "shopping", why: { de: "Preise und kurze Antworten kennst du vom Einkaufen; im Tram kommt der Kontrolleur dazu.", en: "You know prices and short answers from shopping; on the tram the ticket inspector joins in.", fr: "Les prix et les réponses courtes, tu les connais des courses ; dans le tram, le contrôleur s’y ajoute." } },
  neighbours: { focus: "understand", de: "Verstehe, wer deine Nachbarn sind und was im Haus gilt.", en: "Understand who your neighbours are and how things work in the building.", fr: "Comprends qui sont tes voisins et comment ça se passe dans l’immeuble." },
  "laundry-room": {
    focus: "respond",
    de: "Kläre in der Waschküche, wer wann waschen darf.",
    en: "Sort out in the laundry room who may wash when.", fr: "Règle à la buanderie qui peut laver quand.",
    after: "neighbours",
    why: { de: "Erst lernst du die Nachbarn kennen; dann klärst du mit ihnen den Waschplan.", en: "First you meet the neighbours; then you sort out the washing schedule with them.", fr: "D’abord tu fais connaissance avec les voisins ; ensuite tu règles avec eux le plan de lessive." },
  },
  appointment: { focus: "understand", de: "Verstehe am Telefon, wann dein Termin ist und was die Praxis wissen will.", en: "Understand on the phone when your appointment is and what the practice needs to know.", fr: "Comprends au téléphone quand est ton rendez-vous et ce que le cabinet doit savoir." },
  doctor: {
    focus: "respond",
    de: "Sag beim Arzt, was dir fehlt und seit wann, und frag nach, wenn du etwas nicht verstehst.",
    en: "Tell the doctor what is wrong and since when, and ask again when you do not understand.", fr: "Dis au médecin ce qui ne va pas et depuis quand, et redemande quand tu ne comprends pas.",
    after: "appointment",
    why: { de: "Erst verstehst du am Telefon, wann dein Termin ist; dann sagst du beim Arzt selbst, was dir fehlt.", en: "First you understand on the phone when your appointment is; then you tell the doctor yourself what is wrong.", fr: "D’abord tu comprends au téléphone quand est ton rendez-vous ; ensuite tu dis toi-même au médecin ce qui ne va pas." },
  },
  pharmacy: { focus: "transfer", de: "Gib in der Apotheke ein Rezept ab und kläre, wann du das Mittel abholst.", en: "Hand in a prescription at the pharmacy and agree when to collect the medicine.", fr: "Donne une ordonnance à la pharmacie et convenez du moment où tu viens chercher le médicament.", after: "doctor", why: { de: "Vom Arzt kommst du mit einem Rezept; in der Apotheke geht es weiter.", en: "You leave the doctor's with a prescription; the pharmacy is the next step.", fr: "Tu sors de chez le médecin avec une ordonnance ; la pharmacie est l’étape suivante." } },
  municipality: { focus: "understand", de: "Verstehe am Schalter der Gemeinde, welche Papiere man von dir will.", en: "Understand at the commune's counter which papers they want from you.", fr: "Comprends au guichet de la commune quels papiers on te demande." },
  "apartment-viewing": {
    focus: "respond",
    de: "Frag bei einer Besichtigung nach Miete, Nebenkosten und Einzugsdatum.",
    en: "Ask about the rent, the service charges and the moving-in date at a viewing.", fr: "À une visite, pose des questions sur le loyer, les charges et la date d’entrée.",
    after: "municipality",
    why: { de: "Am Schalter hörst du, welche Papiere zählen; bei der Besichtigung fragst du selbst nach.", en: "At the counter you hear which papers count; at the viewing you ask the questions yourself.", fr: "Au guichet, tu entends quels papiers comptent ; à la visite, tu poses toi-même les questions." },
  },
  "health-insurance": { focus: "understand", de: "Verstehe am Telefon, was die Krankenkasse zu Franchise und Prämie sagt.", en: "Understand what the health insurer says about the deductible and the premium on the phone.", fr: "Comprends au téléphone ce que la caisse maladie dit de la franchise et de la prime." },
  "at-work": { focus: "understand", de: "Verstehe am ersten Arbeitstag, was man dir zeigt und erklärt.", en: "Understand what you are shown and told on your first day at work.", fr: "Comprends ce qu’on te montre et t’explique le premier jour de travail." },
  "coffee-break": {
    focus: "respond",
    de: "Mach in der Kaffeepause Smalltalk über das Wochenende.",
    en: "Make small talk about the weekend at the coffee break.", fr: "À la pause café, fais un brin de causette sur le week-end.",
    after: "at-work",
    why: { de: "Am ersten Tag hörst du vor allem zu; in der Pause redest du selbst mit.", en: "On the first day you mostly listen; at the break you join in yourself.", fr: "Le premier jour, tu écoutes surtout ; à la pause, tu participes toi-même." },
  },
  "team-meeting": { focus: "transfer", de: "Sag in der Sitzung, wo du stehst, und schlag einen Termin vor.", en: "Say where you stand in the meeting and suggest a time to talk.", fr: "Dis en séance où tu en es et propose un moment pour en parler.", after: "coffee-break", why: { de: "Mit den Kollegen redest du schon in der Pause; in der Sitzung geht es um die Arbeit.", en: "You already talk with colleagues at the break; in the meeting it is about the work.", fr: "Avec tes collègues, tu parles déjà à la pause ; en séance, il s’agit du travail." } },
  restaurant: { focus: "respond", de: "Bestell im Restaurant, frag nach dem Tagesmenü und bezahl getrennt.", en: "Order at a restaurant, ask about the dish of the day and pay separately.", fr: "Commande au restaurant, demande le plat du jour et paie séparément.", after: "shopping", why: { de: "Preise und kurze Antworten kennst du vom Einkaufen; im Restaurant bestellst du selbst.", en: "You know prices and short answers from shopping; at the restaurant you order yourself.", fr: "Les prix et les réponses courtes, tu les connais des courses ; au restaurant, tu commandes toi-même." } },
  "asking-the-way": { focus: "understand", de: "Verstehe eine Wegbeschreibung und frag nach, wenn es zu schnell geht.", en: "Follow directions and ask again when they come too fast.", fr: "Suis une indication de chemin et redemande quand ça va trop vite." },
  "post-office": { focus: "transfer", de: "Schick auf der Post ein Paket und hol eins ab.", en: "Send a parcel at the post office and collect one.", fr: "Envoie un colis à la poste et va en chercher un.", after: "tram", why: { de: "Am Billettautomaten und beim Kontrolleur hast du kurze Fragen beantwortet; am Postschalter kommen Formular und Ausweis dazu.", en: "At the ticket machine and with the inspector you answered short questions; at the post office counter a form and an ID come in.", fr: "Au distributeur et avec le contrôleur, tu as répondu à de courtes questions ; au guichet de la poste s’ajoutent un formulaire et une pièce d’identité." } },
  "apartment-handover": { focus: "respond", de: "Lass bei der Wohnungsübergabe Schäden ins Protokoll schreiben.", en: "Have damage written into the report at the flat handover.", fr: "À l’état des lieux, fais noter les dégâts dans le procès-verbal.", after: "apartment-viewing", why: { de: "Nach der Besichtigung kommt die Übergabe: Jetzt sagst du, was ins Protokoll gehört.", en: "After the viewing comes the handover: now you say what goes into the report.", fr: "Après la visite vient l’état des lieux : maintenant, c’est toi qui dis ce qui va dans le procès-verbal." } },
  "office-phone": { focus: "transfer", de: "Nimm am Telefon eine Nachricht entgegen und lass dir den Namen buchstabieren.", en: "Take a message on the phone and have the name spelled.", fr: "Prends un message au téléphone et fais épeler le nom.", after: "coffee-break", why: { de: "Mit Kollegen redest du schon; am Telefon sieht niemand, dass du neu bist.", en: "You already talk with colleagues; on the phone nobody can see you are new.", fr: "Tu parles déjà avec tes collègues ; au téléphone, personne ne voit que tu viens d’arriver." } },
  "sick-call": { focus: "respond", de: "Melde dein Kind am Telefon krank und frag nach den Hausaufgaben.", en: "Report your child sick on the phone and ask about the homework.", fr: "Annonce au téléphone que ton enfant est malade et demande les devoirs.", after: "school-parents", why: { de: "Beim Abholen hörst du zu; am Telefon sprichst du selbst mit der Schule.", en: "At pick-up you listen; on the phone you speak to the school yourself.", fr: "À la sortie de l’école, tu écoutes ; au téléphone, tu parles toi-même à l’école." } },
  "school-parents": { focus: "understand", de: "Verstehe beim Abholen, was die Lehrerin dir mitteilt und was morgen mitkommen muss.", en: "Understand at pick-up what the teacher tells you and what to bring tomorrow.", fr: "Comprends à la sortie de l’école ce que l’enseignante te dit et ce qu’il faut apporter demain." },
  ...CARE_LESSONS,
  ...HOSPITAL_LESSONS,
};

export const FR_CH_ROLE_PLAYS: Record<string, Bilingual> = {
  bakery: { de: "Kauf in der Bäckerei zwei Dinge. Dein Gegenüber fragt, ob du noch etwas willst und ob du eine Tasche brauchst, und sagt den Preis. Tauscht danach die Rollen.", en: "Buy two things at the bakery. Your partner asks whether you want anything else and whether you need a bag, and says the price. Then swap roles.", fr: "Achète deux choses à la boulangerie. L’autre personne demande si tu veux autre chose et s’il te faut un cornet, puis dit le prix. Ensuite, échangez les rôles." },
  shopping: { de: "Frag im Laden, wo du die Eier findest. An der Kasse fragt dein Gegenüber nach der Kundenkarte. Tauscht danach die Rollen.", en: "Ask in the shop where to find the eggs. At the till your partner asks for the loyalty card. Then swap roles.", fr: "Demande au magasin où trouver les œufs. À la caisse, l’autre personne demande la carte de fidélité. Ensuite, échangez les rôles." },
  tram: { de: "Frag, welcher Bus zum Bahnhof fährt. Dann kontrolliert dein Gegenüber dein Billett: Es ist abgelaufen. Tauscht danach die Rollen.", en: "Ask which bus goes to the station. Then your partner checks your ticket: it has expired. Then swap roles.", fr: "Demande quel bus va à la gare. Puis l’autre personne contrôle ton billet : il n’est plus valable. Ensuite, échangez les rôles." },
  neighbours: { de: "Stellt euch im Treppenhaus als neue Nachbarn vor und fragt, woher ihr kommt. Tauscht danach die Rollen.", en: "Introduce yourselves in the stairwell as new neighbours and ask where each of you is from. Then swap roles.", fr: "Présentez-vous dans la cage d’escalier : l’une des deux personnes vient d’emménager. Demandez-vous d’où vous venez. Ensuite, échangez les rôles." },
  "laundry-room": { de: "Deine Wäsche ist noch in der Maschine, aber heute ist nicht dein Tag. Entschuldige dich und frag, wann dein Tag ist. Tauscht danach die Rollen.", en: "Your washing is still in the machine, but today is not your day. Apologise and ask which day is yours. Then swap roles.", fr: "Ton linge est encore dans la machine, mais aujourd’hui n’est pas ton jour. Excuse-toi et demande quel jour est le tien. Ensuite, échangez les rôles." },
  appointment: { de: "Ruf in einer Praxis an und bitte um einen Termin. Dein Gegenüber fragt nach Grund, Namen und Natelnummer. Tauscht danach die Rollen.", en: "Call a practice and ask for an appointment. Your partner asks for the reason, your name and your mobile number. Then swap roles.", fr: "Appelle un cabinet et demande un rendez-vous. L’autre personne demande le motif, ton nom et ton numéro de natel. Ensuite, échangez les rôles." },
  doctor: { de: "Du bist beim Arzt. Sag, was dir fehlt und seit wann. Dein Gegenüber fragt nach Allergien und erklärt, wie du das Mittel nimmst. Bitte, es zu wiederholen. Tauscht danach die Rollen.", en: "You're at the doctor's. Say what is wrong and since when. Your partner asks about allergies and explains how to take the medicine. Ask them to repeat it. Then swap roles.", fr: "Tu es chez le médecin. Dis ce qui ne va pas et depuis quand. L’autre personne demande si tu as des allergies et explique comment prendre le médicament. Demande-lui de répéter. Ensuite, échangez les rôles." },
  pharmacy: { de: "Gib ein Rezept ab. Das Mittel ist nicht da. Vereinbart, wann du es abholst. Tauscht danach die Rollen.", en: "Hand in a prescription. The medicine isn't in stock. Agree when you'll collect it. Then swap roles.", fr: "Donne une ordonnance. Le médicament n’est pas en stock. Convenez du moment où tu viens le chercher. Ensuite, échangez les rôles." },
  municipality: { de: "Du meldest dich auf der Gemeinde an. Dein Gegenüber verlangt Pass und Mietvertrag und hilft dir beim Formular. Verwendet erfundene Angaben. Tauscht danach die Rollen.", en: "You register at the commune. Your partner asks for your passport and lease and helps you with the form. Use made-up details. Then swap roles.", fr: "Tu t’annonces à la commune. L’autre personne demande ton passeport et ton bail et t’aide à remplir le formulaire. Utilisez des données inventées. Ensuite, échangez les rôles." },
  "apartment-viewing": { de: "Besichtige eine Wohnung. Frag nach Miete, Nebenkosten und ab wann sie frei ist. Dein Gegenüber sagt, welche Unterlagen nötig sind. Tauscht danach die Rollen.", en: "View a flat. Ask about the rent, the charges and from when it's free. Your partner says which documents are needed. Then swap roles.", fr: "Visite un appartement. Demande le loyer, les charges et à partir de quand il est libre. L’autre personne dit quels documents il faut. Ensuite, échangez les rôles." },
  "health-insurance": { de: "Ruf bei einer Krankenkasse an. Dein Gegenüber erklärt die Franchise. Frag nach dem Unterschied und bitte um eine Offerte per E-Mail. Tauscht danach die Rollen.", en: "Call a health insurer. Your partner explains the deductible. Ask what the difference is and ask for a quote by email. Then swap roles.", fr: "Appelle une caisse maladie. L’autre personne explique la franchise. Demande quelle est la différence et demande une offre par e-mail. Ensuite, échangez les rôles." },
  "at-work": { de: "Es ist dein erster Arbeitstag. Dein Gegenüber zeigt dir den Arbeitsplatz und lädt dich zum Mittagessen ein. Frag nach, was ein Wort bedeutet. Tauscht danach die Rollen.", en: "It's your first day at work. Your partner shows you your desk and invites you to lunch. Ask what one word means. Then swap roles.", fr: "C’est ton premier jour de travail. L’autre personne te montre ta place et t’invite à manger à midi. Demande ce que veut dire un mot. Ensuite, échangez les rôles." },
  "coffee-break": { de: "Erzähl in der Kaffeepause, was du am Wochenende gemacht hast. Dein Gegenüber stellt eine Rückfrage. Tauscht danach die Rollen.", en: "At the coffee break, say what you did at the weekend. Your partner asks a follow-up question. Then swap roles.", fr: "À la pause café, raconte ce que tu as fait le week-end. L’autre personne te pose une question de plus. Ensuite, échangez les rôles." },
  "team-meeting": { de: "In der Sitzung fragt man dich nach dem Stand eines Projekts. Sag, wo du stehst, und schlag einen Termin für ein Gespräch vor. Tauscht danach die Rollen.", en: "In the meeting you're asked where a project stands. Say where you are and suggest a time for a talk. Then swap roles.", fr: "En séance, on te demande où en est un projet. Dis où tu en es et propose un moment pour en discuter. Ensuite, échangez les rôles." },
  restaurant: { de: "Bestell im Restaurant. Dein Gegenüber sagt, dass dein Gericht ausgegangen ist, und schlägt das Tagesmenü vor. Bezahlt am Schluss getrennt. Tauscht danach die Rollen.", en: "Order at a restaurant. Your partner says your dish has run out and suggests the dish of the day. Pay separately at the end. Then swap roles.", fr: "Commande au restaurant. L’autre personne dit que ton plat n’est plus disponible et propose le plat du jour. À la fin, payez séparément. Ensuite, échangez les rôles." },
  "asking-the-way": { de: "Frag nach dem Weg zum Bahnhof. Dein Gegenüber erklärt ihn schnell; bitte, langsamer zu sprechen, und wiederhole den Weg. Tauscht danach die Rollen.", en: "Ask the way to the station. Your partner explains it quickly; ask them to speak more slowly and repeat the way back. Then swap roles.", fr: "Demande le chemin de la gare. L’autre personne l’explique vite ; demande-lui de parler plus lentement et répète le chemin. Ensuite, échangez les rôles." },
  "post-office": { de: "Schick ein Paket ins Ausland. Dein Gegenüber fragt, was drin ist, und gibt dir ein Formular. Tauscht danach die Rollen.", en: "Send a parcel abroad. Your partner asks what's inside and gives you a form. Then swap roles.", fr: "Envoie un colis à l’étranger. L’autre personne demande ce qu’il contient et te donne un formulaire. Ensuite, échangez les rôles." },
  "apartment-handover": { de: "Ihr macht die Wohnungsübergabe. Zeig zwei Schäden und bitte, sie ins Protokoll zu schreiben. Tauscht danach die Rollen.", en: "You're doing the flat handover. Point out two pieces of damage and ask for them to go in the report. Then swap roles.", fr: "Vous faites l’état des lieux. Montre deux dégâts et demande qu’ils figurent dans le procès-verbal. Ensuite, échangez les rôles." },
  "office-phone": { de: "Du nimmst im Büro das Telefon ab. Die gesuchte Person ist in einer Sitzung. Nimm eine Nachricht entgegen und lass dir den Namen buchstabieren. Tauscht danach die Rollen.", en: "You answer the office phone. The person asked for is in a meeting. Take a message and have the name spelled. Then swap roles.", fr: "Tu réponds au téléphone du bureau. La personne demandée est en séance. Prends un message et fais épeler le nom. Ensuite, échangez les rôles." },
  "sick-call": { de: "Ruf in der Schule an und melde dein Kind krank. Dein Gegenüber fragt, was es hat, und sagt, was es verpasst. Tauscht danach die Rollen.", en: "Call the school and report your child sick. Your partner asks what's wrong and says what they'll miss. Then swap roles.", fr: "Appelle l’école et annonce que ton enfant est malade. L’autre personne demande ce qui ne va pas et dit ce que l’enfant va manquer. Ensuite, échangez les rôles." },
  "school-parents": { de: "Du holst dein Kind ab. Die Lehrerin sagt, was morgen mitkommen muss und wann der Elternabend ist. Frag nach der Uhrzeit. Tauscht danach die Rollen.", en: "You pick up your child. The teacher says what to bring tomorrow and when the parents' evening is. Ask about the time. Then swap roles.", fr: "Tu viens chercher ton enfant. L’enseignante dit ce qu’il faut apporter demain et quand a lieu la soirée de parents. Demande l’heure. Ensuite, échangez les rôles." },
  ...CARE_ROLE_PLAYS,
  ...HOSPITAL_ROLE_PLAYS,
};

export const FR_CH_CHECKPOINTS: Record<string, Bilingual> = {
  "everyday-romandie": { de: "An der Kasse sagt man dir einen Preis mit septante oder nonante. Wiederhole den Betrag und frag, ob du mit Karte zahlen kannst.", en: "At the till you are told a price with septante or nonante. Repeat the amount and ask whether you can pay by card.", fr: "À la caisse, on te dit un prix avec septante ou nonante. Répète le montant et demande si tu peux payer par carte." },
  work: { de: "Eine Kollegin verschiebt die Sitzung. Frag nach dem neuen Tag und der Uhrzeit und bestätige sie.", en: "A colleague moves the meeting. Ask for the new day and time and confirm them.", fr: "Une collègue déplace la séance. Demande le nouveau jour et l’heure, et confirme-les." },
  health: { de: "Die Praxis ruft an und verschiebt deinen Termin. Sag, dass du seit gestern Fieber hast, frag nach dem neuen Tag und wiederhole, wann du kommst.", en: "The practice calls to move your appointment. Say you have had a fever since yesterday, ask for the new day and repeat back when you'll come.", fr: "Le cabinet appelle pour déplacer ton rendez-vous. Dis que tu as de la fièvre depuis hier, demande le nouveau jour et répète quand tu viens." },
  "commune-housing": { de: "Die Verwaltung ruft wegen deiner Bewerbung an und fragt nach einem fehlenden Papier. Frag, welches, und sag, bis wann du es schickst.", en: "The property management calls about your application and asks for a missing paper. Ask which one and say by when you'll send it.", fr: "La gérance appelle au sujet de ton dossier et demande un papier qui manque. Demande lequel et dis d’ici quand tu l’envoies." },
  school: { de: "Die Lehrerin sagt dir beim Abholen, dass der Ausflug auf Freitag verschoben ist. Frag nach, was dein Kind mitnehmen muss, und wiederhole es.", en: "At pick-up the teacher tells you the outing has moved to Friday. Ask what your child needs to bring and repeat it back.", fr: "À la sortie de l’école, l’enseignante te dit que l’excursion est déplacée à vendredi. Demande ce que ton enfant doit emporter et répète-le." },
  pflege: CARE_CHECKPOINT,
  spital: HOSPITAL_CHECKPOINT,
};

/** The chat's opening draft for a lesson or a checkpoint, in the explanation language. */
export function frChConversationPrompt(lesson: unknown, checkpoint: unknown, language: "de" | "en"): string | undefined {
  if (typeof checkpoint === "string" && Object.hasOwn(FR_CH_CHECKPOINTS, checkpoint)) {
    const task = FR_CH_CHECKPOINTS[checkpoint]![language];
    return language === "de"
      ? `Spiele auf Französisch, wie man es in der Romandie spricht, die andere Rolle in dieser Situation: ${task} Beginne mit deinem ersten Satz. Warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
      : `Play the other role in French as it is spoken in Romandie in this situation: ${task} Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
  }
  if (typeof lesson !== "string" || !Object.hasOwn(FR_CH_ROLE_PLAYS, lesson)) return undefined;
  const task = FR_CH_ROLE_PLAYS[lesson]![language];
  return language === "de"
    ? `Lass uns dieses Rollenspiel auf Französisch üben, wie man es in der Romandie spricht. Übernimm die andere Rolle, sprich langsam und einfach, und warte nach jedem kurzen Beitrag auf meine Antwort. ${task}`
    : `Let's practise this role-play in French as it is spoken in Romandie. Take the other role, speak slowly and simply, and wait for my reply after each short turn. ${task}`;
}
