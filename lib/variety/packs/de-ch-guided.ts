import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";
import { CARE_CHECKPOINT, CARE_LESSONS, CARE_ROLE_PLAYS, carePath } from "./care-guided.ts";
import { OFFICE_LESSON_IDS, OFFICE_ROLE_PLAYS, officeLessons } from "./office-guided.ts";
import { RELOCATION_ROLE_PLAYS, relocationLessons } from "./relocation-guided.ts";
import { SCHOOL_LESSON_IDS, SCHOOL_LESSONS, SCHOOL_ROLE_PLAYS } from "./school-guided.ts";
import { HOSPITAL_CHECKPOINT, HOSPITAL_LESSONS, HOSPITAL_ROLE_PLAYS, hospitalPath } from "./hospital-guided.ts";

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
 * WHY THESE EIGHT. The fide test's fields of action (housing, work, job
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
 *   pflege            a shift in a care home (`care-guided.ts`, shared by the courses)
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
 * The role plays have no Russian yet.
 *
 * FRENCH, ITALIAN AND ROMANSH (`fr`, `it`, `rm`) beside them for the path
 * names, goals, «why» lines, role plays and checkpoints: a reader of the site
 * in those languages read them in English (German on `/rm`). Texts about the
 * lessons, not taught lines, so no source; informal address, nothing that
 * guesses the reader's gender. NOT YET READ BY A NATIVE SPEAKER [unverified],
 * Romansh least of all.
 *
 * The writing lessons on Switzerland's conventions (`domain/lessons/writing.ts`:
 * times, francs, letters, the Swiss words) sit beside «Schreiben» and are
 * linked from it by the engine, not listed here: they are not scenes.
 */
export const SWISS_STANDARD_PATHS: readonly LearningPath[] = [
  {
    id: "ankommen",
    goals: ["start"],
    title: { de: "Ankommen", en: "Arriving", fr: "S’installer", it: "Ambientarsi", rm: "Arrivar", ru: "Обустройство" },
    course: "de-ch",
    reasons: ["moving", "everyday"],
    interests: ["everyday"],
    lessons: ["registration-office", "supermarket", "new-neighbours", "train-counter", "parcel-pickup", "bank-account"],
  },
  {
    id: "arbeit",
    goals: ["start"],
    title: { de: "Arbeit", en: "Work", fr: "Travail", it: "Lavoro", rm: "Lavur", ru: "Работа" },
    course: "de-ch",
    reasons: ["work"],
    interests: ["work"],
    immediate: ["meeting"],
    lessons: ["job-interview", "first-workday", ...OFFICE_LESSON_IDS, "email-to-manager"],
  },
  {
    id: "familie",
    title: { de: "Familie & Schule", en: "Family & school", fr: "Famille et école", it: "Famiglia e scuola", rm: "Famiglia e scola", ru: "Семья и школа" },
    course: "de-ch",
    reasons: ["family"],
    immediate: ["school"],
    lessons: [...SCHOOL_LESSON_IDS, "parent-teacher-talk", "appointment-email"],
  },
  {
    id: "gesundheit",
    title: { de: "Gesundheit", en: "Health", fr: "Santé", it: "Salute", rm: "Sanadad", ru: "Здоровье" },
    course: "de-ch",
    // Chosen in the picker, or for two weeks when an appointment or a call is coming up:
    // a reason it shares with «Ankommen» never takes the recommendation from it.
    reasons: ["everyday"],
    immediate: ["appointment", "call"],
    lessons: ["doctor-by-phone", "pharmacy-counter", "insurer-letter"],
  },
  {
    id: "amt-wohnen",
    title: { de: "Amt & Wohnen", en: "Authorities & housing", fr: "Administration et logement", it: "Uffici e abitazione", rm: "Uffizis ed abitaziun", ru: "Учреждения и жильё" },
    course: "de-ch",
    reasons: ["moving"],
    lessons: ["registration-office", "flat-viewing", "apartment-handover", "health-insurance", "new-neighbours", "repair", "landlord-letter", "new-doctor", "parcel-pickup"],
  },
  {
    id: "schreiben",
    title: { de: "Schreiben: Formulare, E-Mails, Briefe", en: "Writing: forms, e-mails, letters", fr: "Écrire : formulaires, e-mails, lettres", it: "Scrivere: moduli, e-mail, lettere", rm: "Scriver: formulars, e-mails, brevs", ru: "Письмо: анкеты, e-mail, письма" },
    course: "de-ch",
    reasons: ["work", "moving"],
    immediate: ["letter"],
    lessons: ["registration-office", "appointment-email", "landlord-letter", "email-to-manager", "insurer-letter"],
  },
  {
    id: "fide",
    goals: ["exam"],
    title: { de: "fide-Vorbereitung", en: "fide test preparation", fr: "Préparation au test fide", it: "Preparazione al test fide", rm: "Preparaziun per il test fide", ru: "Подготовка к тесту fide" },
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
  carePath("de-ch"),
  hospitalPath("de-ch"),
];

type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

/**
 * Each scene as a lesson: its goal as a task (fide's «Handlungsschritte»),
 * whether it starts by understanding or by answering, and the lesson it
 * builds on, with one line on why. A prerequisite orders a path and never
 * locks a lesson.
 */
export const SWISS_STANDARD_LESSONS: Readonly<Record<string, Lesson>> = {
  "registration-office": { focus: "understand", de: "Verstehe am Schalter, was die Gemeinde von dir wissen will, und füll das Formular aus.", en: "Understand at the counter what the municipality needs to know, and fill in the form.", ru: "Пойми у окошка, что община хочет о тебе знать, и заполни анкету.", fr: "Comprends au guichet ce que la commune veut savoir sur toi, et remplis le formulaire.", it: "Capisci allo sportello che cosa vuole sapere il Comune e compila il modulo.", rm: "Chapescha al spurtegl tge che la vischnanca vul savair da tai, ed emplenescha il formular." },
  supermarket: { focus: "understand", de: "Finde, was du suchst, und verstehe an der Kasse Preis und Fragen.", en: "Find what you are looking for, and understand the price and the questions at the till.", ru: "Найди то, что ищешь, и пойми на кассе цену и вопросы.", fr: "Trouve ce que tu cherches, et comprends le prix et les questions à la caisse.", it: "Trova quello che cerchi e capisci il prezzo e le domande alla cassa.", rm: "Chatta quai che ti tschertgas, e chapescha il pretsch e las dumondas a la cassa." },
  "new-neighbours": { focus: "respond", de: "Stell dich einer Nachbarin vor und verstehe die Regeln im Haus.", en: "Introduce yourself to a neighbour and understand the house rules.", ru: "Представься соседке и пойми правила дома.", fr: "Présente-toi à une voisine et comprends le règlement de l’immeuble.", it: "Presentati a una vicina e capisci le regole del palazzo.", rm: "Ta preschenta ad ina vischina e chapescha las reglas da la chasa." },
  "train-counter": { focus: "respond", de: "Kauf ein Billett und verstehe Abfahrt, Gleis und eine Durchsage.", en: "Buy a ticket and understand the departure, the platform and an announcement.", ru: "Купи билет и пойми время отправления, путь и объявление.", fr: "Achète un billet et comprends l’heure de départ, la voie et une annonce.", it: "Compra un biglietto e capisci la partenza, il binario e un annuncio.", rm: "Cumpra in bigliet e chapescha la partenza, il binari ed in annunzi." },
  "parcel-pickup": { focus: "understand", de: "Hol ein Paket ab und schick einen Brief mit A-Post oder eingeschrieben.", en: "Collect a parcel and send a letter by A-Post or registered mail.", ru: "Забери посылку и отправь письмо почтой A-Post или заказным.", fr: "Va chercher un colis et envoie une lettre en courrier A ou en recommandé.", it: "Ritira un pacco e spedisci una lettera per posta A o raccomandata.", rm: "Va a prender in pachet e trametta ina brev cun posta A u recumandada." },
  "bank-account": {
    focus: "transfer",
    de: "Eröffne ein Konto und kläre, was es kostet und wann Karte und PIN kommen.",
    en: "Open an account and clarify what it costs and when the card and PIN arrive.",
    ru: "Открой счёт и выясни, сколько он стоит и когда придут карта и PIN.",
    fr: "Ouvre un compte et clarifie combien il coûte et quand arrivent la carte et le code PIN.",
    it: "Apri un conto e chiarisci quanto costa e quando arrivano la carta e il PIN.",
    rm: "Avra in conto e sclerescha quant ch’el custa e cura che la carta ed il PIN arrivan.",
    after: "registration-office",
    why: { de: "Bei der Gemeinde meldest du dich mit Pass und Adresse an; mit denselben Angaben eröffnest du jetzt ein Konto.", en: "At the municipality you register with your passport and address; with the same details you now open an account.", ru: "В общине ты регистрируешься с паспортом и адресом; с теми же данными теперь открываешь счёт.", fr: "À la commune, tu t’annonces avec ton passeport et ton adresse ; avec les mêmes données, tu ouvres maintenant un compte.", it: "Al Comune ti annunci con passaporto e indirizzo; con gli stessi dati adesso apri un conto.", rm: "Tar la vischnanca das ti tes pass e tia adressa; cun las medemas indicaziuns avras ti uss in conto." },
  },
  "doctor-by-phone": { focus: "respond", de: "Bitte am Telefon um einen Termin und sag, was dir fehlt und seit wann.", en: "Ask for an appointment on the phone and say what is wrong and since when.", ru: "Попроси по телефону о приёме и скажи, что тебя беспокоит и с каких пор.", fr: "Demande un rendez-vous au téléphone et dis ce qui ne va pas et depuis quand.", it: "Chiedi un appuntamento al telefono e di’ che cosa non va e da quando.", rm: "Dumonda al telefon in termin e di tge che na va betg e dapi cura." },
  "pharmacy-counter": {
    focus: "understand",
    de: "Verstehe in der Apotheke, wie du ein Medikament nimmst und was die Apothekerin wissen will.",
    en: "Understand at the pharmacy how to take a medicine and what the pharmacist needs to know.",
    ru: "Пойми в аптеке, как принимать лекарство и что хочет знать фармацевт.",
    fr: "Comprends à la pharmacie comment prendre un médicament et ce que la pharmacienne veut savoir.",
    it: "Capisci in farmacia come prendere un medicamento e che cosa vuole sapere la farmacista.",
    rm: "Chapescha en l’apoteca co prender in medicament e tge ch’ins vul savair da tai.",
    after: "doctor-by-phone",
    why: { de: "Nach dem Arzt kommst du mit dem Rezept in die Apotheke.", en: "After the doctor, you take the prescription to the pharmacy.", ru: "После врача ты идёшь с рецептом в аптеку.", fr: "Après le médecin, tu apportes l’ordonnance à la pharmacie.", it: "Dopo il medico porti la ricetta in farmacia.", rm: "Suenter il medi portas ti la recepta en l’apoteca." },
  },
  "insurer-letter": {
    focus: "transfer",
    de: "Lies den Brief der Krankenkasse und frag am Telefon nach, was du nicht verstehst.",
    en: "Read the health insurer's letter and ask on the phone about what you don't understand.",
    ru: "Прочитай письмо больничной кассы и спроси по телефону о том, что непонятно.",
    fr: "Lis la lettre de la caisse maladie et pose des questions au téléphone sur ce que tu ne comprends pas.",
    it: "Leggi la lettera della cassa malati e chiedi al telefono quello che non capisci.",
    rm: "Legia la brev da la cassa da malsauns e dumonda al telefon quai che ti na chapeschas betg.",
    after: "pharmacy-counter",
    why: { de: "In der Apotheke zeigst du die Versichertenkarte; jetzt verstehst du, was die Krankenkasse bezahlt und was du.", en: "At the pharmacy you show your insurance card; now you understand what the insurer pays and what you pay.", ru: "В аптеке ты показываешь страховую карточку; теперь ты понимаешь, что платит больничная касса, а что ты.", fr: "À la pharmacie, tu montres ta carte d’assurance ; maintenant tu comprends ce que la caisse maladie paie et ce que tu paies.", it: "In farmacia mostri la tessera d’assicurazione; adesso capisci che cosa paga la cassa malati e che cosa paghi tu.", rm: "En l’apoteca mussas ti tia carta d’assicuranza; uss chapeschas ti tge che la cassa da malsauns paja e tge che ti pajas." },
  },
  "flat-viewing": { focus: "understand", de: "Verstehe bei einer Besichtigung Miete, Nebenkosten und was der Vermieter braucht.", en: "Understand the rent, the service charges and what the landlord needs at a viewing.", ru: "Пойми на просмотре квартиры аренду, дополнительные расходы и что нужно арендодателю.", fr: "Comprends, lors d’une visite, le loyer, les charges et ce dont le bailleur a besoin.", it: "Durante una visita capisci l’affitto, le spese accessorie e che cosa serve al locatore.", rm: "Chapescha tar ina visita la pigiun, ils custs supplementars e tge ch’ins dovra da tai." },
  "landlord-letter": {
    focus: "transfer",
    de: "Schreib der Verwaltung, was in der Wohnung kaputt ist, und verstehe die Antwort.",
    en: "Write to the property management about what is broken in the flat, and understand the reply.",
    ru: "Напиши управляющей компании, что в квартире сломано, и пойми ответ.",
    fr: "Écris à la gérance ce qui est cassé dans l’appartement, et comprends la réponse.",
    it: "Scrivi all’amministrazione che cosa è rotto nell’appartamento e capisci la risposta.",
    rm: "Scriva a l’administraziun tge ch’è rut en l’abitaziun, e chapescha la resposta.",
    after: "flat-viewing",
    why: { de: "Bei der Besichtigung lernst du die Wörter der Wohnung; im Brief brauchst du sie, wenn etwas kaputt ist.", en: "At the viewing you learn the words for the flat; in the letter you need them when something breaks.", ru: "На просмотре ты узнаёшь слова о квартире; в письме они нужны, когда что-то сломалось.", fr: "À la visite, tu apprends les mots de l’appartement ; dans la lettre, tu en as besoin quand quelque chose se casse.", it: "Alla visita impari le parole della casa; nella lettera ti servono quando qualcosa si rompe.", rm: "Tar la visita emprendas ti ils pleds da l’abitaziun; en la brev dovras ti quels, cura ch’insatge è rut." },
  },
  "first-workday": {
    focus: "understand",
    de: "Verstehe am ersten Arbeitstag Zeiten, Regeln und eine Aufgabe, und frag nach.",
    en: "Understand the times, the rules and a task on your first day at work, and ask again.",
    ru: "Пойми в первый рабочий день время, правила и задание и переспроси.",
    fr: "Comprends, le premier jour de travail, les horaires, les règles et une tâche, et redemande.",
    it: "Il primo giorno di lavoro capisci gli orari, le regole e un compito, e chiedi di nuovo.",
    rm: "Chapescha l’emprim di da lavur las uras, las reglas ed ina incumbensa, e dumonda anc ina giada.",
    after: "job-interview",
    why: { de: "Nach dem Vorstellungsgespräch kommt der erste Tag.", en: "After the interview comes the first day.", ru: "После собеседования наступает первый рабочий день.", fr: "Après l’entretien d’embauche vient le premier jour.", it: "Dopo il colloquio arriva il primo giorno.", rm: "Suenter il discurs per la plazza vegn l’emprim di." },
  },
  "email-to-manager": {
    focus: "transfer",
    de: "Schreib deiner Chefin, dass du krank bist, und bitte um Ferien.",
    en: "Write to your manager that you are ill, and ask for holidays.",
    ru: "Напиши начальнице, что ты болеешь, и попроси отпуск.",
    fr: "Écris à ta cheffe que tu es malade, et demande des vacances.",
    it: "Scrivi alla tua responsabile che non stai bene e chiedi le vacanze.",
    rm: "Scriva a tia scheffa che ti na stas betg bain, e dumonda vacanzas.",
    after: "first-workday",
    why: { de: "Am ersten Tag lernst du das Team kennen; dann schreibst du deiner Chefin selbst.", en: "On the first day you get to know the team; then you write to your manager yourself.", ru: "В первый день ты знакомишься с командой; потом пишешь начальнице без чужой помощи.", fr: "Le premier jour, tu fais connaissance avec l’équipe ; ensuite, tu écris toi-même à ta cheffe.", it: "Il primo giorno conosci il team; poi scrivi tu alla tua responsabile.", rm: "L’emprim di emprendas ti d’enconuscher il team; lura scrivas ti a tia scheffa." },
  },
  "job-interview": { focus: "respond", de: "Antworte im Vorstellungsgespräch auf Fragen zu dir, deiner Arbeit und deinen Sprachen.", en: "Answer questions about yourself, your work and your languages in a job interview.", ru: "Ответь на собеседовании на вопросы о себе, своей работе и своих языках.", fr: "Réponds, lors d’un entretien d’embauche, aux questions sur toi, ton travail et tes langues.", it: "Al colloquio di lavoro rispondi alle domande su di te, sul tuo lavoro e sulle tue lingue.", rm: "Respunda en il discurs per ina plazza a dumondas davart tai, tia lavur e tias linguas." },
  "parent-teacher-talk": {
    focus: "understand",
    de: "Verstehe im Elterngespräch, wie es deinem Kind geht, und frag, wie du helfen kannst.",
    en: "Understand at the parent–teacher talk how your child is doing, and ask how you can help.",
    ru: "Пойми на встрече с учительницей, как дела у твоего ребёнка, и спроси, чем ты можешь помочь.",
    fr: "Comprends, lors de l’entretien avec l’enseignante, comment va ton enfant, et demande comment tu peux aider.",
    it: "Al colloquio con la docente capisci come sta tuo figlio o tua figlia e chiedi come puoi aiutare.",
    rm: "Chapescha en il discurs cun la scolasta co ch’i va a tes uffant, e dumonda co che ti pos gidar.",
    after: "parents-evening",
    why: { de: "Am Elternabend geht es um die ganze Klasse; im Elterngespräch geht es um dein Kind, und du fragst selbst nach.", en: "The parents’ evening is about the whole class; the talk is about your child, and you ask the questions yourself.", ru: "На собрании речь идёт о всём классе; на встрече — о твоём ребёнке, и вопросы задаёшь ты.", fr: "La réunion de parents concerne toute la classe ; l’entretien concerne ton enfant, et c’est toi qui poses les questions.", it: "La serata dei genitori riguarda tutta la classe; il colloquio riguarda tuo figlio o tua figlia, e le domande le fai tu.", rm: "La saira da geniturs pertutga l’entira classa; il discurs pertutga tes uffant, e las dumondas fas ti." },
  },
  "appointment-email": {
    focus: "transfer",
    de: "Lies eine Einladung zu einem Termin und antworte schriftlich mit einem anderen Vorschlag.",
    en: "Read an invitation to an appointment and answer in writing with another suggestion.",
    ru: "Прочитай приглашение на встречу и ответь письменно, предложив другое время.",
    fr: "Lis une invitation à un rendez-vous et réponds par écrit en proposant une autre date.",
    it: "Leggi un invito a un appuntamento e rispondi per scritto con un’altra proposta.",
    rm: "Legia in’invitaziun ad in termin e respunda en scrit cun in’autra proposta.",
    after: "registration-office",
    why: { de: "Am Schalter füllst du ein Formular aus; jetzt schreibst du selbst eine Antwort.", en: "At the counter you fill in a form; now you write a reply yourself.", ru: "У окошка ты заполняешь анкету; теперь пишешь ответ без посторонней помощи.", fr: "Au guichet, tu remplis un formulaire ; maintenant, tu écris toi-même une réponse.", it: "Allo sportello compili un modulo; adesso scrivi tu una risposta.", rm: "Al spurtegl empleneschas ti in formular; uss scrivas ti ina resposta." },
  },
  ...officeLessons("first-workday"),
  ...relocationLessons("flat-viewing"),
  ...SCHOOL_LESSONS,
  ...CARE_LESSONS,
  ...HOSPITAL_LESSONS,
};

/** What to play with a partner, or with the chat, for each lesson. */
export const SWISS_STANDARD_ROLE_PLAYS: Readonly<Record<string, Texts>> = {
  "registration-office": {
    de: "Du meldest dich bei der Gemeinde an. Dein Gegenüber fragt nach Pass, Adresse und Familie und lässt dich deinen Namen buchstabieren. Tauscht danach die Rollen.",
    en: "You register at the municipality. Your partner asks for your passport, address and family and has you spell your name. Then swap roles.",
    fr: "Tu t’annonces à la commune. L’autre personne te demande ton passeport, ton adresse et ta famille, et te fait épeler ton nom. Puis échangez les rôles.",
    it: "Ti annunci al Comune. L’altra persona chiede il passaporto, l’indirizzo e la famiglia e ti fa dettare il nome lettera per lettera. Poi scambiatevi i ruoli.",
    rm: "Ti t’annunzias tar la vischnanca. L’autra persuna dumonda tes pass, tia adressa e tia famiglia e ta lascha bustabar tes num. Lura barattai las rollas.",
    ru: "Ты регистрируешься в общине. Собеседник спрашивает паспорт, адрес и состав семьи и просит продиктовать имя по буквам. Потом поменяйтесь ролями.",
  },
  supermarket: {
    de: "Frag im Laden, wo du Milch und Brot findest. An der Kasse fragt dein Gegenüber nach Kundenkarte und Sack und nennt den Preis. Tauscht danach die Rollen.",
    en: "Ask in the shop where to find milk and bread. At the till your partner asks about a loyalty card and a bag and says the price. Then swap roles.",
    fr: "Demande au magasin où trouver le lait et le pain. À la caisse, l’autre personne demande si tu as une carte de fidélité et si tu veux un sac, et dit le prix. Puis échangez les rôles.",
    it: "Chiedi nel negozio dove trovare il latte e il pane. Alla cassa l’altra persona chiede della carta fedeltà e di un sacchetto e dice il prezzo. Poi scambiatevi i ruoli.",
    rm: "Dumonda en la butia nua che ti chattas latg e paun. A la cassa dumonda l’autra persuna davart la carta da client ed in satg e di il pretsch. Lura barattai las rollas.",
    ru: "Спроси в магазине, где молоко и хлеб. На кассе собеседник спрашивает про карту клиента и пакет и называет цену. Потом поменяйтесь ролями.",
  },
  "new-neighbours": {
    de: "Stell dich im Treppenhaus einer Nachbarin vor. Sie erklärt dir die Waschküche und den Abfall. Frag nach, was du nicht verstehst. Tauscht danach die Rollen.",
    en: "Introduce yourself to a neighbour in the stairwell. She explains the laundry room and the rubbish. Ask about what you don't understand. Then swap roles.",
    fr: "Présente-toi à une voisine dans la cage d’escalier. Elle t’explique la buanderie et les déchets. Pose des questions sur ce que tu ne comprends pas. Puis échangez les rôles.",
    it: "Presentati a una vicina sulle scale. Ti spiega la lavanderia e la spazzatura. Chiedi quello che non capisci. Poi scambiatevi i ruoli.",
    rm: "Ta preschenta ad ina vischina en la stgala. Ella t’explitga la lavandaria ed il rument. Dumonda quai che ti na chapeschas betg. Lura barattai las rollas.",
    ru: "Познакомься на лестнице с соседкой. Она объясняет про прачечную и мусор. Переспроси, если что-то непонятно. Потом поменяйтесь ролями.",
  },
  "train-counter": {
    de: "Kauf am Schalter ein Billett retour. Dein Gegenüber fragt nach Klasse und Halbtax und sagt dir Zeit und Gleis. Wiederhole Zeit und Gleis. Tauscht danach die Rollen.",
    en: "Buy a return ticket at the counter. Your partner asks about the class and the half-fare card and tells you the time and platform. Repeat the time and platform. Then swap roles.",
    fr: "Achète un billet aller-retour au guichet. L’autre personne demande la classe et si tu as l’abonnement demi-tarif, puis te dit l’heure et la voie. Répète l’heure et la voie. Puis échangez les rôles.",
    it: "Compra allo sportello un biglietto di andata e ritorno. L’altra persona chiede la classe e se hai il metà-prezzo e ti dice l’orario e il binario. Ripeti l’orario e il binario. Poi scambiatevi i ruoli.",
    rm: "Cumpra al spurtegl in bigliet d’ir e turnar. L’autra persuna dumonda la classa e l’abunament mez-pretsch e ta di l’ura ed il binari. Repeta l’ura ed il binari. Lura barattai las rollas.",
    ru: "Купи в кассе билет туда и обратно. Собеседник спрашивает про класс и Halbtax и называет время и путь. Повтори время и путь. Потом поменяйтесь ролями.",
  },
  "parcel-pickup": {
    de: "Du holst auf der Post ein Paket ab und willst einen wichtigen Brief schicken. Dein Gegenüber fragt nach dem Ausweis und erklärt A-Post und Einschreiben. Tauscht danach die Rollen.",
    en: "You collect a parcel at the post office and want to send an important letter. Your partner asks for your ID and explains A-Post and registered mail. Then swap roles.",
    fr: "Tu vas chercher un colis à la poste et tu veux envoyer une lettre importante. L’autre personne demande ta pièce d’identité et explique le courrier A et le recommandé. Puis échangez les rôles.",
    it: "Ritiri un pacco alla posta e vuoi spedire una lettera importante. L’altra persona chiede un documento d’identità e spiega la posta A e la raccomandata. Poi scambiatevi i ruoli.",
    rm: "Ti vas a prender in pachet a la posta e vuls trametter ina brev impurtanta. L’autra persuna dumonda tia carta d’identitad ed explitga la posta A e la brev recumandada. Lura barattai las rollas.",
    ru: "Ты забираешь на почте посылку и хочешь отправить важное письмо. Собеседник просит документ и объясняет, чем отличаются A-Post и заказное письмо. Потом поменяйтесь ролями.",
  },
  "bank-account": {
    de: "Du eröffnest bei der Bank ein Konto für deinen Lohn. Dein Gegenüber fragt nach Ausweis und Adresse. Frag, was das Konto kostet und wann die Karte kommt. Tauscht danach die Rollen.",
    en: "You open a bank account for your salary. Your partner asks for your ID and address. Ask what the account costs and when the card arrives. Then swap roles.",
    fr: "Tu ouvres un compte bancaire pour ton salaire. L’autre personne demande ta pièce d’identité et ton adresse. Demande combien coûte le compte et quand arrive la carte. Puis échangez les rôles.",
    it: "Apri un conto in banca per lo stipendio. L’altra persona chiede un documento d’identità e l’indirizzo. Chiedi quanto costa il conto e quando arriva la carta. Poi scambiatevi i ruoli.",
    rm: "Ti avras in conto da banca per tia paja. L’autra persuna dumonda tia carta d’identitad e tia adressa. Dumonda quant che il conto custa e cura che la carta arriva. Lura barattai las rollas.",
    ru: "Ты открываешь в банке счёт для зарплаты. Собеседник спрашивает документ и адрес. Спроси, сколько стоит счёт и когда придёт карта. Потом поменяйтесь ролями.",
  },
  "doctor-by-phone": {
    de: "Ruf in einer Praxis an. Sag, was dir fehlt und seit wann. Dein Gegenüber schlägt eine Uhrzeit vor; frag nach, wenn du sie nicht verstehst, und wiederhole sie. Tauscht danach die Rollen.",
    en: "Call a practice. Say what is wrong and since when. Your partner suggests a time; ask again if you don't understand it, and repeat it. Then swap roles.",
    fr: "Appelle un cabinet médical. Dis ce qui ne va pas et depuis quand. L’autre personne propose une heure ; redemande si tu ne la comprends pas, et répète-la. Puis échangez les rôles.",
    it: "Chiama uno studio medico. Di’ che cosa non va e da quando. L’altra persona propone un orario; chiedi di nuovo se non lo capisci, e ripetilo. Poi scambiatevi i ruoli.",
    rm: "Telefonescha en ina pratica. Di tge che na va betg e dapi cura. L’autra persuna propona ina ura; dumonda anc ina giada, sche ti na chapeschas betg, e repeta l’ura. Lura barattai las rollas.",
    ru: "Позвони врачу. Скажи, что у тебя болит и с какого времени. Собеседник предлагает время; переспроси, если непонятно, и повтори его. Потом поменяйтесь ролями.",
  },
  "pharmacy-counter": {
    de: "Du gibst in der Apotheke ein Rezept ab. Das Medikament ist nicht da, aber es gibt ein anderes. Frag, wie du es nehmen musst. Tauscht danach die Rollen.",
    en: "You hand in a prescription at the pharmacy. The medicine isn't in stock, but there is another one. Ask how to take it. Then swap roles.",
    fr: "Tu donnes une ordonnance à la pharmacie. Le médicament n’est pas en stock, mais il y en a un autre. Demande comment le prendre. Puis échangez les rôles.",
    it: "Consegni una ricetta in farmacia. Il medicamento non è disponibile, ma ce n’è un altro. Chiedi come prenderlo. Poi scambiatevi i ruoli.",
    rm: "Ti portas ina recepta en l’apoteca. Il medicament n’è betg sin lager, ma i dat in auter. Dumonda co ch’ins prenda quel. Lura barattai las rollas.",
    ru: "Ты отдаёшь в аптеке рецепт. Этого лекарства нет, но есть другое. Спроси, как его принимать. Потом поменяйтесь ролями.",
  },
  "insurer-letter": {
    de: "Du rufst bei der Krankenkasse an, weil du einen Brief nicht verstehst. Frag, was die Franchise ist und was eine höhere Franchise bedeutet, und bitte um eine Offerte. Tauscht danach die Rollen.",
    en: "You call your health insurer because you don't understand a letter. Ask what the deductible is and what a higher one means, and ask for a quote. Then swap roles.",
    fr: "Tu appelles ta caisse maladie parce que tu ne comprends pas une lettre. Demande ce qu’est la franchise et ce que signifie une franchise plus élevée, et demande une offre. Puis échangez les rôles.",
    it: "Chiami la tua cassa malati perché non capisci una lettera. Chiedi che cos’è la franchigia e che cosa significa una franchigia più alta, e chiedi un’offerta. Poi scambiatevi i ruoli.",
    rm: "Ti telefoneschas a tia cassa da malsauns, perquai che ti na chapeschas betg ina brev. Dumonda tge che la franchisa è e tge ch’ina franchisa pli auta vul dir, e dumonda ina offerta. Lura barattai las rollas.",
    ru: "Ты звонишь в больничную кассу, потому что не понимаешь письмо. Спроси, что такое франшиза и что значит более высокая франшиза, и попроси расчёт. Потом поменяйтесь ролями.",
  },
  "flat-viewing": {
    de: "Du besichtigst eine Wohnung. Frag nach Miete, Nebenkosten, Einzug und Waschküche. Dein Gegenüber sagt, welche Unterlagen es braucht. Tauscht danach die Rollen.",
    en: "You view a flat. Ask about the rent, the service charges, the moving-in date and the laundry room. Your partner says which documents are needed. Then swap roles.",
    fr: "Tu visites un appartement. Pose des questions sur le loyer, les charges, la date d’entrée et la buanderie. L’autre personne dit quels documents il faut. Puis échangez les rôles.",
    it: "Visiti un appartamento. Chiedi dell’affitto, delle spese accessorie, della data di entrata e della lavanderia. L’altra persona dice quali documenti servono. Poi scambiatevi i ruoli.",
    rm: "Ti guardas in’abitaziun. Dumonda davart la pigiun, ils custs supplementars, la data d’entrada e la lavandaria. L’autra persuna di tge documents ch’i dovra. Lura barattai las rollas.",
    ru: "Ты смотришь квартиру. Спроси про аренду, дополнительные расходы, въезд и прачечную. Собеседник говорит, какие нужны документы. Потом поменяйтесь ролями.",
  },
  "landlord-letter": {
    de: "Schreib der Verwaltung fünf Sätze: Was ist kaputt, seit wann, wann bist du zu Hause, wie erreicht man dich. Dein Gegenüber antwortet mit einem Termin. Tauscht danach die Rollen.",
    en: "Write five sentences to the property management: what is broken, since when, when you are at home, how to reach you. Your partner replies with an appointment. Then swap roles.",
    fr: "Écris cinq phrases à la gérance : ce qui est cassé, depuis quand, quand tu es à la maison, comment te joindre. L’autre personne répond en proposant un rendez-vous. Puis échangez les rôles.",
    it: "Scrivi cinque frasi all’amministrazione: che cosa è rotto, da quando, quando sei a casa, come raggiungerti. L’altra persona risponde con un appuntamento. Poi scambiatevi i ruoli.",
    rm: "Scriva tschintg frasas a l’administraziun: tge ch’è rut, dapi cura, cura che ti es a chasa, co ch’ins ta cuntanscha. L’autra persuna respunda cun in termin. Lura barattai las rollas.",
    ru: "Напиши управляющей компании пять предложений: что сломалось, с какого времени, когда ты дома, как с тобой связаться. Собеседник отвечает и назначает время. Потом поменяйтесь ролями.",
  },
  "first-workday": {
    de: "Es ist dein erster Arbeitstag. Dein Gegenüber zeigt dir alles und erklärt eine Aufgabe. Bitte darum, sie noch einmal zu zeigen, und frag nach Pause und Lohn. Tauscht danach die Rollen.",
    en: "It is your first day at work. Your partner shows you around and explains a task. Ask them to show it again, and ask about the break and pay. Then swap roles.",
    fr: "C’est ton premier jour de travail. L’autre personne te fait visiter et t’explique une tâche. Demande-lui de te la montrer encore une fois, et pose des questions sur la pause et le salaire. Puis échangez les rôles.",
    it: "È il tuo primo giorno di lavoro. L’altra persona ti mostra tutto e ti spiega un compito. Chiedile di mostrartelo ancora una volta e chiedi della pausa e dello stipendio. Poi scambiatevi i ruoli.",
    rm: "I è tes emprim di da lavur. L’autra persuna ta mussa tut ed explitga ina incumbensa. Dumonda da vesair l’incumbensa anc ina giada, e dumonda davart la pausa e la paja. Lura barattai las rollas.",
    ru: "Это твой первый рабочий день. Собеседник всё показывает и объясняет задание. Попроси показать его ещё раз и спроси про перерыв и зарплату. Потом поменяйтесь ролями.",
  },
  "email-to-manager": {
    de: "Schreib deiner Chefin eine kurze E-Mail: Du bist krank, du gehst zum Arzt, und eine Arbeit ist fertig. Dein Gegenüber antwortet als Chefin. Tauscht danach die Rollen.",
    en: "Write your manager a short e-mail: you are ill, you are going to the doctor, and a piece of work is finished. Your partner replies as the manager. Then swap roles.",
    fr: "Écris un court e-mail à ta cheffe : tu es malade, tu vas chez le médecin, et un travail est terminé. L’autre personne répond en tant que cheffe. Puis échangez les rôles.",
    it: "Scrivi una breve e-mail alla tua responsabile: non stai bene, vai dal medico e un lavoro è finito. L’altra persona risponde come responsabile. Poi scambiatevi i ruoli.",
    rm: "Scriva in curt e-mail a tia scheffa: ti na stas betg bain, ti vas tar il medi ed ina lavur è finida. L’autra persuna respunda sco scheffa. Lura barattai las rollas.",
    ru: "Напиши начальнице короткое письмо: ты болеешь, идёшь к врачу, и одна работа уже готова. Собеседник отвечает за начальницу. Потом поменяйтесь ролями.",
  },
  "job-interview": {
    de: "Du bist im Vorstellungsgespräch. Dein Gegenüber fragt nach deiner Erfahrung, deinen Sprachen und wann du anfangen kannst. Stell am Schluss selbst eine Frage. Tauscht danach die Rollen.",
    en: "You are at a job interview. Your partner asks about your experience, your languages and when you can start. Ask a question yourself at the end. Then swap roles.",
    fr: "Tu es en entretien d’embauche. L’autre personne pose des questions sur ton expérience, tes langues et la date où tu peux commencer. À la fin, pose toi-même une question. Puis échangez les rôles.",
    it: "Sei a un colloquio di lavoro. L’altra persona chiede della tua esperienza, delle tue lingue e di quando puoi cominciare. Alla fine fai tu una domanda. Poi scambiatevi i ruoli.",
    rm: "Ti es en in discurs per ina plazza. L’autra persuna dumonda davart tia experientscha, tias linguas e cura che ti pos cumenzar. A la fin fas ti ina dumonda. Lura barattai las rollas.",
    ru: "Ты на собеседовании. Собеседник спрашивает про опыт, языки и когда ты можешь начать. В конце задай свой вопрос. Потом поменяйтесь ролями.",
  },
  "parent-teacher-talk": {
    de: "Du bist im Elterngespräch. Dein Gegenüber erzählt, wie es deinem Kind in der Schule geht. Frag, wie du zu Hause helfen kannst und wie du die Lehrerin erreichst. Tauscht danach die Rollen.",
    en: "You are at a parent–teacher talk. Your partner tells you how your child is doing at school. Ask how you can help at home and how to reach the teacher. Then swap roles.",
    fr: "Tu es à un entretien avec l’enseignante. L’autre personne te raconte comment va ton enfant à l’école. Demande comment tu peux aider à la maison et comment joindre l’enseignante. Puis échangez les rôles.",
    it: "Sei a un colloquio con la docente. L’altra persona ti racconta come va tuo figlio o tua figlia a scuola. Chiedi come puoi aiutare a casa e come contattare la docente. Poi scambiatevi i ruoli.",
    rm: "Ti es en il discurs cun la scolasta. L’autra persuna raquinta co ch’i va a tes uffant en scola. Dumonda co che ti pos gidar a chasa e co contactar la scolasta. Lura barattai las rollas.",
    ru: "Ты на встрече с учительницей. Собеседник рассказывает, как дела у твоего ребёнка в школе. Спроси, как помогать дома и как связаться с учительницей. Потом поменяйтесь ролями.",
  },
  "appointment-email": {
    de: "Dein Gegenüber schlägt per E-Mail einen Termin vor. Antworte schriftlich: Du kannst nicht und schlägst einen anderen Tag vor. Dein Gegenüber bestätigt. Tauscht danach die Rollen.",
    en: "Your partner proposes an appointment by e-mail. Answer in writing: you can't make it and suggest another day. Your partner confirms. Then swap roles.",
    fr: "L’autre personne propose un rendez-vous par e-mail. Réponds par écrit : tu ne peux pas et tu proposes un autre jour. L’autre personne confirme. Puis échangez les rôles.",
    it: "L’altra persona propone un appuntamento per e-mail. Rispondi per scritto: non puoi e proponi un altro giorno. L’altra persona conferma. Poi scambiatevi i ruoli.",
    rm: "L’autra persuna propona in termin per e-mail. Respunda en scrit: ti na pos betg e proponas in auter di. L’autra persuna conferma. Lura barattai las rollas.",
    ru: "Собеседник предлагает по e-mail время встречи. Ответь письменно: ты не можешь и предлагаешь другой день. Собеседник подтверждает. Потом поменяйтесь ролями.",
  },
  ...OFFICE_ROLE_PLAYS,
  ...RELOCATION_ROLE_PLAYS,
  ...SCHOOL_ROLE_PLAYS,
  ...CARE_ROLE_PLAYS,
  ...HOSPITAL_ROLE_PLAYS,
};

/** One new situation per path, played without help and judged at the end (L10). */
export const SWISS_STANDARD_CHECKPOINTS: Readonly<Record<string, Texts>> = {
  ankommen: {
    de: "Du bist neu in der Gemeinde und willst ein Abonnement für den Bus kaufen. Frag am Schalter nach Preis und Gültigkeit und wiederhole, was du verstanden hast.",
    en: "You are new in town and want to buy a bus pass. Ask at the counter about the price and how long it is valid, and repeat what you understood.",
    fr: "Tu viens d’arriver dans la commune et tu veux acheter un abonnement de bus. Demande au guichet le prix et la durée de validité, et répète ce que tu as compris.",
    it: "Abiti da poco nel comune e vuoi comprare un abbonamento del bus. Chiedi allo sportello il prezzo e la durata di validità, e ripeti quello che hai capito.",
    rm: "Ti abiteschas dapi pauc en la vischnanca e vuls cumprar in abunament per il bus. Dumonda al spurtegl il pretsch e quant ditg ch’el vala, e repeta quai che ti has chapì.",
    ru: "Ты недавно в общине и хочешь купить абонемент на автобус. Спроси у окошка о цене и сроке действия и повтори услышанное.",
  },
  arbeit: {
    de: "Deine Teamleiterin ändert kurz vor Feierabend deinen Dienstplan für morgen. Frag nach, wann du beginnst und was zuerst kommt, und fasse es zusammen.",
    en: "Just before the end of the day your team leader changes your schedule for tomorrow. Ask when you start and what comes first, and sum it up.",
    fr: "Juste avant la fin de la journée, ta cheffe d’équipe modifie ton planning de demain. Demande quand tu commences et ce qui vient en premier, et résume.",
    it: "Poco prima della fine della giornata la tua caposquadra cambia il tuo piano di lavoro per domani. Chiedi quando cominci e che cosa viene prima, e riassumi.",
    rm: "Curt avant la fin dal di mida tia scheffa da team tes plan da lavur per damaun. Dumonda cura che ti cumenzas e tge che vegn l’emprim, e di tut anc ina giada curt.",
    ru: "Незадолго до конца рабочего дня руководительница меняет твой график на завтра. Спроси, когда ты начинаешь и что делать сначала, и подведи итог.",
  },
  gesundheit: {
    de: "Die Praxis ruft an und verschiebt deinen Termin. Sag, dass du seit zwei Tagen Husten hast, frag nach dem neuen Tag und wiederhole ihn.",
    en: "The practice calls to move your appointment. Say you have had a cough for two days, ask for the new day and repeat it back.",
    fr: "Le cabinet appelle pour déplacer ton rendez-vous. Dis que tu tousses depuis deux jours, demande le nouveau jour et répète-le.",
    it: "Lo studio chiama per spostare il tuo appuntamento. Di’ che hai la tosse da due giorni, chiedi il nuovo giorno e ripetilo.",
    rm: "La pratica telefonescha per spustar tes termin. Di che ti has tuss dapi dus dis, dumonda il nov di e repeta il di.",
    ru: "Из практики звонят и переносят твой приём. Скажи, что у тебя уже два дня кашель, спроси о новом дне и повтори его.",
  },
  "amt-wohnen": {
    de: "In deiner Wohnung tropft das Wasser in der Küche. Ruf den Abwart an, erkläre das Problem und vereinbare, wann er kommt.",
    en: "Water is dripping in your kitchen. Call the caretaker, explain the problem and agree when he will come.",
    fr: "L’eau goutte dans ta cuisine. Appelle le concierge, explique le problème et convenez de l’heure à laquelle il viendra.",
    it: "In cucina ti gocciola l’acqua. Chiama il custode, spiega il problema e accordatevi su quando verrà.",
    rm: "En tia cuschina gutta l’aua. Telefonescha al pedel, explitga il problem e fixai cura ch’el vegn.",
    ru: "У тебя на кухне капает вода. Позвони смотрителю дома, объясни проблему и договорись, когда он придёт.",
  },
  familie: {
    de: "Die Lehrerin ruft an: Die Schulreise ist verschoben. Frag nach dem neuen Tag und was dein Kind mitbringen muss, und wiederhole es.",
    en: "The teacher calls: the school trip has been moved. Ask for the new day and what your child needs to bring, and repeat it back.",
    fr: "L’enseignante appelle : la course d’école est reportée. Demande le nouveau jour et ce que ton enfant doit apporter, puis répète-le.",
    it: "La docente chiama: la gita scolastica è stata spostata. Chiedi il nuovo giorno e che cosa deve portare tuo figlio o tua figlia, e ripetilo.",
    rm: "La scolasta telefonescha: l’excursiun da scola è spustada. Dumonda il nov di e tge che tes uffant sto prender cun sai, e repeta quai.",
    ru: "Звонит учительница: школьную поездку перенесли. Спроси о новом дне и о том, что ребёнку нужно взять с собой, и повтори.",
  },
  schreiben: {
    de: "Dein Deutschkurs fällt nächste Woche aus. Schreib der Kursleiterin eine kurze E-Mail: Frag, ob es einen Ersatztermin gibt und ob du die Unterlagen bekommst.",
    en: "Your German class is cancelled next week. Write the teacher a short e-mail: ask whether there is a replacement date and whether you will get the materials.",
    fr: "Ton cours d’allemand n’a pas lieu la semaine prochaine. Écris un court e-mail à l’enseignante : demande s’il y a une date de remplacement et si tu recevras les documents.",
    it: "La settimana prossima il tuo corso di tedesco non ha luogo. Scrivi una breve e-mail all’insegnante: chiedi se c’è una data di recupero e se riceverai il materiale.",
    rm: "Tes curs da tudestg n’ha betg lieu l’emna proxima. Scriva in curt e-mail a la manadra dal curs: dumonda sch’i dat in termin da substituziun e sche ti survegns il material.",
    ru: "Твой курс немецкого на следующей неделе отменяется. Напиши руководительнице курса короткое письмо: спроси, будет ли замена и получишь ли ты материалы.",
  },
  fide: {
    de: "Du willst dich für einen Deutschkurs anmelden. Ruf an, frag nach Kurstagen, Uhrzeit und Preis, und schreib danach eine kurze E-Mail, mit der du dich anmeldest.",
    en: "You want to sign up for a German course. Call and ask about the days, the time and the price, then write a short e-mail to sign up.",
    fr: "Tu veux t’inscrire à un cours d’allemand. Appelle et demande les jours, l’heure et le prix, puis écris un court e-mail pour t’inscrire.",
    it: "Vuoi iscriverti a un corso di tedesco. Chiama e chiedi i giorni, l’orario e il prezzo, poi scrivi una breve e-mail per iscriverti.",
    rm: "Ti vuls t’inscriver per in curs da tudestg. Telefonescha e dumonda ils dis, l’ura ed il pretsch, e lura scriva in curt e-mail per t’inscriver.",
    ru: "Ты хочешь записаться на курс немецкого. Позвони, спроси о днях, времени и цене, а потом напиши короткое письмо, чтобы записаться.",
  },
  pflege: CARE_CHECKPOINT,
  spital: HOSPITAL_CHECKPOINT,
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
