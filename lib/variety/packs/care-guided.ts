import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * THE CARE PATH, for every course whose care scenes are the four moments of a
 * shift (`situations/packs/care-titles.ts`): the handover, the morning, pain,
 * a relative on the phone.
 *
 * A goal or a role play names a task, never a language, so it is written once
 * and each course spreads it into its own guided texts. A course added
 * tomorrow writes the lines of the four scenes and has the path.
 */
export const CARE_LESSON_IDS = ["morning-care", "pain", "handover", "relative-phone"] as const;

export const carePath = (course: string): LearningPath => ({
  id: "pflege",
  title: { de: "Arbeiten in der Pflege", en: "Working in care", fr: "Travailler dans les soins", it: "Lavorare nelle cure", rm: "Lavurar en la tgira", ru: "Работа в уходе" },
  course,
  reasons: ["care"],
  lessons: [...CARE_LESSON_IDS],
});

type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

export const CARE_LESSONS: Readonly<Record<(typeof CARE_LESSON_IDS)[number], Lesson>> = {
  "morning-care": {
    focus: "respond",
    de: "Hilf jemandem beim Aufstehen und Waschen und sag vor jedem Schritt, was du machst.",
    en: "Help somebody get up and wash, and say what you are doing before each step.",
    fr: "Aide quelqu’un à se lever et à se laver, et dis ce que tu fais avant chaque geste.",
    it: "Aiuta qualcuno ad alzarsi e a lavarsi, e di’ che cosa fai prima di ogni gesto.",
    rm: "Gida insatgi a star si ed a sa lavar, e di tge che ti fas avant mintga pass.",
    ru: "Помоги встать и умыться и говори, что делаешь, перед каждым действием.",
  },
  pain: {
    focus: "respond",
    de: "Frag, wo es weh tut, seit wann und wie stark, und hol die richtige Person.",
    en: "Ask where it hurts, since when and how badly, and get the right person.",
    fr: "Demande où ça fait mal, depuis quand et à quel point, et va chercher la bonne personne.",
    it: "Chiedi dove fa male, da quando e quanto, e chiama la persona giusta.",
    rm: "Dumonda nua ch’i fa mal, dapi cura e quant ferm, e cloma la dretga persuna.",
    ru: "Спроси, где болит, с каких пор и насколько сильно, и позови нужного человека.",
    after: "morning-care",
    why: {
      de: "Am Morgen merkst du oft zuerst, dass etwas weh tut; jetzt fragst du genau nach.",
      en: "The morning is often when you first notice that something hurts; now you ask exactly.",
      fr: "C’est souvent le matin qu’on remarque une douleur ; maintenant, tu poses les questions précises.",
      it: "Spesso è al mattino che si nota un dolore; adesso fai le domande precise.",
      rm: "Savens èsi la damaun ch’ins remartga che insatge fa mal; ussa dumondas ti exactamain.",
      ru: "Часто именно утром замечаешь, что что-то болит; теперь ты расспрашиваешь точно.",
    },
  },
  handover: {
    focus: "understand",
    de: "Verstehe bei der Übergabe, wer heute was braucht, und welche Zimmer du übernimmst.",
    en: "Understand at the handover who needs what today, and which rooms you take.",
    fr: "Comprends à la transmission qui a besoin de quoi aujourd’hui et quelles chambres tu prends.",
    it: "Capisci al passaggio di consegne chi ha bisogno di che cosa oggi e quali camere prendi.",
    rm: "Chapescha tar la surdada tgi che dovra tge oz e tge chombras che ti surpiglias.",
    ru: "Пойми при передаче смены, кому что нужно сегодня и какие комнаты твои.",
    after: "pain",
    why: {
      de: "Was du bei den Schmerzen erfragt hast, hörst du hier von anderen, schneller und über mehrere Leute.",
      en: "What you asked about pain you now hear from others, faster and about several people.",
      fr: "Ce que tu as demandé au sujet de la douleur, tu l’entends ici des autres, plus vite et pour plusieurs personnes.",
      it: "Quello che hai chiesto sul dolore qui lo senti dagli altri, più in fretta e su più persone.",
      rm: "Quai che ti has dumandà davart las dolurs audas ti qua dad auters, pli svelt e davart pliras persunas.",
      ru: "Про боль ты задаёшь вопросы; здесь рассказывают другие: быстрее и сразу о нескольких людях.",
    },
  },
  "relative-phone": {
    focus: "transfer",
    de: "Sag am Telefon, wie es jemandem geht, was du nicht sagen darfst und wer zurückruft.",
    en: "Say on the phone how somebody is, what you may not say, and who will ring back.",
    fr: "Dis au téléphone comment va quelqu’un, ce que tu n’as pas le droit de dire et qui va rappeler.",
    it: "Di’ al telefono come sta qualcuno, che cosa non puoi dire e chi richiama.",
    rm: "Di al telefon co ch’i va cun insatgi, tge che ti na dastgas betg dir e tgi che telefonescha enavos.",
    ru: "Скажи по телефону, как себя чувствует человек, чего тебе нельзя говорить и кто перезвонит.",
    after: "handover",
    why: {
      de: "Was du bei der Übergabe gehört hast, sagst du jetzt in eigenen Worten weiter, soweit du darfst.",
      en: "What you heard at the handover you now pass on in your own words, as far as you may.",
      fr: "Ce que tu as entendu à la transmission, tu le redis avec tes mots, dans la mesure permise.",
      it: "Quello che hai sentito alle consegne ora lo ridici con parole tue, per quanto è permesso.",
      rm: "Quai che ti has udì tar la surdada dis ti ussa vinavant cun tes agens pleds, uschè lunsch sco lubì.",
      ru: "Что ты узнаёшь при передаче смены, теперь говоришь своими словами, насколько это разрешено.",
    },
  },
};

export const CARE_ROLE_PLAYS: Readonly<Record<(typeof CARE_LESSON_IDS)[number], Texts>> = {
  "morning-care": {
    de: "Du weckst eine Person im Pflegeheim und hilfst ihr beim Aufstehen und Waschen. Sag jeden Schritt, bevor du ihn machst, und frag, was sie anziehen möchte. Deinem Gegenüber wird kurz schwindlig; reagiere ruhig. Tauscht danach die Rollen.",
    en: "You wake somebody in a care home and help them get up and wash. Say each step before you do it, and ask what they would like to wear. Your partner feels dizzy for a moment; respond calmly. Then swap roles.",
    fr: "Tu réveilles une personne dans une maison de retraite et tu l’aides à se lever et à se laver. Annonce chaque geste et demande ce qu’elle veut mettre. L’autre a un moment la tête qui tourne ; réagis calmement. Puis échangez les rôles.",
    it: "Svegli una persona in una casa per anziani e la aiuti ad alzarsi e a lavarsi. Annuncia ogni gesto e chiedi che cosa vuole mettersi. L’altra persona ha un momento di capogiro; reagisci con calma. Poi scambiatevi i ruoli.",
    rm: "Ti daisdas ina persuna en ina chasa da tgira e la gidas a star si ed a sa lavar. Di mintga pass avant che far el e dumonda tge ch’ella vul trair en. L’autra persuna ha in mument sturnizi; reagescha cun calma. Lura barattai las rollas.",
    ru: "Ты будишь человека в доме престарелых и помогаешь ему встать и умыться. Называй каждый шаг, прежде чем его сделать, и спроси, что он хочет надеть. У собеседника ненадолго кружится голова; реагируй спокойно. Потом поменяйтесь ролями.",
  },
  pain: {
    de: "Jemand im Pflegeheim sagt, dass etwas weh tut. Frag wo, seit wann und wie stark von null bis zehn. Sag, dass du die Pflegefachperson holst, und erzähl ihr dann in zwei Sätzen, was du weisst. Tauscht danach die Rollen.",
    en: "Somebody in a care home says something hurts. Ask where, since when and how badly from zero to ten. Say you will get the nurse, then tell the nurse in two sentences what you know. Then swap roles.",
    fr: "Quelqu’un dans une maison de retraite dit avoir mal. Demande où, depuis quand et à quel point, de zéro à dix. Dis que tu vas chercher l’infirmière ou l’infirmier, puis résume en deux phrases ce que tu sais. Puis échangez les rôles.",
    it: "Qualcuno in una casa per anziani dice di avere male. Chiedi dove, da quando e quanto, da zero a dieci. Di’ che chiami il personale infermieristico, poi riassumi in due frasi quello che sai. Poi scambiatevi i ruoli.",
    rm: "Insatgi en ina chasa da tgira di che insatge fa mal. Dumonda nua, dapi cura e quant ferm, da nulla fin diesch. Di che ti clomas la persuna spezialisada, e raquinta ad ella en duas frasas tge che ti sas. Lura barattai las rollas.",
    ru: "Человек в доме престарелых говорит, что у него болит. Спроси, где, с какого времени и насколько сильно от нуля до десяти. Скажи, что позовёшь медсестру, а потом расскажи ей в двух предложениях, что ты знаешь. Потом поменяйтесь ролями.",
  },
  handover: {
    de: "Es ist sechs Uhr dreissig, die Nachtschicht übergibt an dich. Hör zu, wer schlecht geschlafen oder wenig gegessen hat, frag nach, wenn dir ein Name entgeht, und wiederhole am Schluss, was heute wichtig ist. Tauscht danach die Rollen.",
    en: "It is half past six and the night shift hands over to you. Listen for who slept badly or ate little, ask again if you miss a name, and repeat at the end what matters today. Then swap roles.",
    fr: "Il est six heures et demie, l’équipe de nuit te transmet le service. Écoute qui a mal dormi ou peu mangé, redemande si un nom t’échappe, et répète à la fin ce qui est important aujourd’hui. Puis échangez les rôles.",
    it: "Sono le sei e mezza e il turno di notte ti passa le consegne. Ascolta chi ha dormito male o mangiato poco, chiedi di nuovo se ti sfugge un nome e alla fine ripeti che cosa è importante oggi. Poi scambiatevi i ruoli.",
    rm: "Igl è las sis e mesa ed il turnus da notg surdat a tai. Taidla tgi che ha durmì mal u mangià pauc, dumonda anc ina giada sch’in num ta mitscha, e repeta a la fin tge ch’è impurtant oz. Lura barattai las rollas.",
    ru: "Шесть тридцать, ночная смена передаёт тебе дела. Слушай, кто плохо спал или мало ел, переспроси, если не расслышишь имя, и в конце повтори, что сегодня важно. Потом поменяйтесь ролями.",
  },
  "relative-phone": {
    de: "Ein Angehöriger ruft im Pflegeheim an. Sag, wie der Tag bisher war. Nach dem Befund gefragt, erklärst du freundlich, dass du das am Telefon nicht sagen darfst, und notierst die Nummer für den Rückruf. Tauscht danach die Rollen.",
    en: "A relative rings the care home. Say how the day has been so far. Asked about the diagnosis, explain kindly that you may not say on the phone, and take down the number for the call back. Then swap roles.",
    fr: "Un proche appelle la maison de retraite. Dis comment s’est passée la journée jusqu’ici. Si on te demande le diagnostic, explique gentiment que tu n’as pas le droit de le dire au téléphone, et note le numéro à rappeler. Puis échangez les rôles.",
    it: "Un familiare chiama la casa per anziani. Di’ com’è andata finora la giornata. Se ti chiede la diagnosi, spiega gentilmente che al telefono non puoi dirlo, e annota il numero da richiamare. Poi scambiatevi i ruoli.",
    rm: "In confamigliar telefonescha a la chasa da tgira. Di co ch’il di è stà fin ussa. Sch’ins dumonda la diagnosa, declera curtaschaivlamain che ti na dastgas betg dir quai al telefon, e noda il numer per telefonar enavos. Lura barattai las rollas.",
    ru: "В дом престарелых звонит родственник. Скажи, как пока проходит день. Когда он спросит о результатах, вежливо объясни, что по телефону этого говорить нельзя, и запиши номер, чтобы ему перезвонили. Потом поменяйтесь ролями.",
  },
};

export const CARE_CHECKPOINT: Texts = {
  de: "Es ist dein erster Morgen allein auf der Station. Jemand will nicht aufstehen, weil das Bein weh tut. Frag nach, beruhige, hol Hilfe und berichte danach der Kollegin, die übernimmt, was passiert ist.",
  en: "It is your first morning alone on the ward. Somebody does not want to get up because their leg hurts. Ask, reassure, get help, and then tell the colleague who takes over what happened.",
  fr: "C’est ton premier matin sans aide dans le service. Quelqu’un ne veut pas se lever à cause d’une douleur à la jambe. Pose des questions, rassure, va chercher de l’aide, puis raconte ce qui s’est passé à la personne qui prend la suite.",
  it: "È la tua prima mattina senza affiancamento in reparto. Qualcuno non vuole alzarsi perché gli fa male la gamba. Chiedi, tranquillizza, cerca aiuto e poi racconta che cosa è successo a chi ti dà il cambio.",
  rm: "Igl è tia emprima damaun senza accumpagnament en la partiziun. Insatgi na vul betg star si perquai che la chomma fa mal. Dumonda, quieta, va per agid e raquinta lura a la persuna che surpiglia tge ch’è capità.",
  ru: "Твоё первое утро без наставника в отделении. Кто-то не хочет вставать: болит нога. Расспроси, успокой, позови на помощь, а потом расскажи тому, кто тебя сменяет, что произошло.",
};
