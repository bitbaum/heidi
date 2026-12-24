import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * THE HOSPITAL PATH, for every course that has the four hospital scenes
 * (`situations/packs/hospital-titles.ts`). Written once, like the care path
 * (`care-guided.ts`) and listed after it, so a learner who works in care is
 * still recommended the care path first.
 */
export const HOSPITAL_LESSON_IDS = ["admission", "emergency", "discharge", "shift-colleagues"] as const;

export const hospitalPath = (course: string): LearningPath => ({
  id: "spital",
  title: { de: "Arbeiten im Spital", en: "Working in a hospital", fr: "Travailler à l’hôpital", it: "Lavorare in ospedale", rm: "Lavurar en l’ospital", ru: "Работа в больнице" },
  course,
  reasons: ["care"],
  lessons: [...HOSPITAL_LESSON_IDS],
});

type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

export const HOSPITAL_LESSONS: Readonly<Record<(typeof HOSPITAL_LESSON_IDS)[number], Lesson>> = {
  admission: {
    focus: "respond",
    de: "Zeig jemandem Zimmer, Schrank und Glocke und sag, was du als Nächstes machst.",
    en: "Show somebody the room, the cupboard and the bell, and say what you do next.",
    fr: "Montre à quelqu’un la chambre, l’armoire et la sonnette, et dis ce que tu fais ensuite.",
    it: "Mostra a qualcuno la camera, l’armadio e il campanello, e di’ che cosa fai dopo.",
    rm: "Mussa ad insatgi la chombra, la stgaffa ed il zain, e di tge che ti fas silsuenter.",
    ru: "Покажи палату, шкаф и звонок и скажи, что делаешь дальше.",
  },
  emergency: {
    focus: "respond",
    de: "Frag, was passiert ist, wo es weh tut und seit wann, und sag ehrlich, dass es dauern kann.",
    en: "Ask what happened, where it hurts and since when, and say honestly that it may take a while.",
    fr: "Demande ce qui s’est passé, où ça fait mal et depuis quand, et dis franchement que ça peut durer.",
    it: "Chiedi che cosa è successo, dove fa male e da quando, e di’ con franchezza che può volerci tempo.",
    rm: "Dumonda tge ch’è capità, nua ch’i fa mal e dapi cura, e di avertamain ch’i po durar.",
    ru: "Спроси, что произошло, где болит и с каких пор, и честно скажи, что придётся подождать.",
    after: "admission",
    why: {
      de: "Auf der Station hast du Zeit für Fragen; in der Notaufnahme brauchst du dieselben Fragen schneller.",
      en: "On the ward you have time for questions; in the emergency department you need the same ones faster.",
      fr: "Dans le service, tu as le temps de poser des questions ; aux urgences, il te faut les mêmes, plus vite.",
      it: "In reparto hai tempo per le domande; al pronto soccorso ti servono le stesse, più in fretta.",
      rm: "En la partiziun has ti temp per dumondas; a l’urgenza dovras ti las medemas pli svelt.",
      ru: "В отделении на вопросы есть время; в приёмном покое нужны те же вопросы, но быстрее.",
    },
  },
  discharge: {
    focus: "transfer",
    de: "Sag, was auf dem Blatt steht, und bei medizinischen Fragen, wer sie beantwortet.",
    en: "Say what is on the sheet, and for medical questions, who answers them.",
    fr: "Dis ce qui est écrit sur la feuille et, pour les questions médicales, qui y répond.",
    it: "Di’ che cosa c’è scritto sul foglio e, per le domande mediche, chi risponde.",
    rm: "Di tge che stat sin il fegl e, per dumondas medicinalas, tgi che respunda.",
    ru: "Скажи, что написано на листке, а на медицинские вопросы — кто на них ответит.",
    after: "admission",
    why: {
      de: "Beim Ankommen erklärst du die Station; beim Austritt, was danach kommt.",
      en: "On arrival you explain the ward; when somebody leaves, what comes next.",
      fr: "À l’arrivée, tu expliques le service ; à la sortie, ce qui vient après.",
      it: "All’arrivo spieghi il reparto; alla dimissione, che cosa viene dopo.",
      rm: "Tar l’arrivada decleras ti la partiziun; tar la sortida tge che vegn silsuenter.",
      ru: "При поступлении ты объясняешь отделение, при выписке — что будет дальше.",
    },
  },
  "shift-colleagues": {
    focus: "respond",
    de: "Tausch einen Dienst, frag nach dem Plan und biete Hilfe an.",
    en: "Swap a shift, ask about the rota and offer help.",
    fr: "Échange un service, renseigne-toi sur le planning et propose ton aide.",
    it: "Scambia un turno, chiedi del piano e offri aiuto.",
    rm: "Baratta in servetsch, dumonda suenter il plan e porscha agid.",
    ru: "Поменяйся сменой, спроси о графике и предложи помощь.",
    after: "discharge",
    why: {
      de: "Mit Kranken sprichst du ruhig und in ganzen Sätzen; im Team geht es kürzer und mit «du».",
      en: "With patients you speak calmly and in full sentences; in the team it is shorter and informal.",
      fr: "Avec les malades, tu parles calmement et en phrases entières ; en équipe, c’est plus court et on se tutoie.",
      it: "Con i malati parli con calma e con frasi intere; in squadra si parla più in breve e ci si dà del tu.",
      rm: "Cun ils malsauns discurras ti cun calma ed en frasas entiras; en il team vai pli curt e cun «ti».",
      ru: "С больными говоришь спокойно и полными фразами, а в команде — короче и на «ты».",
    },
  },
};

export const HOSPITAL_ROLE_PLAYS: Readonly<Record<(typeof HOSPITAL_LESSON_IDS)[number], Texts>> = {
  admission: {
    de: "Du begrüsst eine Person, die neu auf der Station ist. Zeig ihr Bett, Schrank und Glocke, miss den Blutdruck und sag, wann die Ärztin kommt. Dein Gegenüber fragt, ob der Wert gut ist; sag, wer das bespricht. Tauscht danach die Rollen.",
    en: "You welcome somebody who is new on the ward. Show them the bed, the cupboard and the bell, take their blood pressure and say when the doctor comes. Your partner asks whether the reading is good; say who will discuss it. Then swap roles.",
    fr: "Tu accueilles une personne qui arrive dans le service. Montre-lui le lit, l’armoire et la sonnette, prends sa tension et dis quand passe la médecin. L’autre demande si la valeur est bonne ; dis qui en parlera. Puis échangez les rôles.",
    it: "Accogli una persona appena arrivata in reparto. Mostrale il letto, l’armadio e il campanello, misura la pressione e di’ quando passa la dottoressa. L’altra persona chiede se il valore va bene; di’ chi ne parlerà. Poi scambiatevi i ruoli.",
    rm: "Ti beneventas ina persuna ch’è nova en la partiziun. Mussa ad ella il letg, la stgaffa ed il zain, mesira la pressiun dal sang e di cura che la media vegn. L’autra persuna dumonda sche la valur è buna; di tgi che discurra davart quai. Lura barattai las rollas.",
    ru: "Ты встречаешь человека, который только что поступил в отделение. Покажи кровать, шкаф и звонок, измерь давление и скажи, когда придёт врач. Собеседник спрашивает, хорошее ли давление; скажи, кто это обсудит. Потом поменяйтесь ролями.",
  },
  emergency: {
    de: "Jemand kommt nach einem Sturz in die Notaufnahme. Frag, was passiert ist, wo es weh tut und seit wann, nach der Versicherungskarte und nach Allergien. Dein Gegenüber will wissen, wie lange es dauert. Tauscht danach die Rollen.",
    en: "Somebody comes to the emergency department after a fall. Ask what happened, where it hurts and since when, and about the insurance card and allergies. Your partner wants to know how long it will take. Then swap roles.",
    fr: "Quelqu’un arrive aux urgences après une chute. Demande ce qui s’est passé, où ça fait mal et depuis quand, la carte d’assurance et les allergies. L’autre veut savoir combien de temps ça va durer. Puis échangez les rôles.",
    it: "Qualcuno arriva al pronto soccorso dopo una caduta. Chiedi che cosa è successo, dove fa male e da quando, la tessera dell’assicurazione e le allergie. L’altra persona vuole sapere quanto ci vorrà. Poi scambiatevi i ruoli.",
    rm: "Insatgi vegn suenter ina crudada al servetsch d’urgenza. Dumonda tge ch’è capità, nua ch’i fa mal e dapi cura, la carta d’assicuranza e las allergias. L’autra persuna vul savair quant ditg ch’i dura. Lura barattai las rollas.",
    ru: "Человек приходит после падения в приёмное отделение скорой помощи. Спроси, что случилось, где болит и с какого времени, про страховую карту и аллергии. Собеседник хочет знать, сколько ждать. Потом поменяйтесь ролями.",
  },
  discharge: {
    de: "Jemand darf heute nach Hause. Frag, wer die Person abholt, und zeig ihr das Blatt mit den Tabletten und dem Termin. Dein Gegenüber fragt, wann Arbeiten wieder geht; sag, wer das entscheidet. Tauscht danach die Rollen.",
    en: "Somebody can go home today. Ask who is picking them up, and show them the sheet with the tablets and the appointment. Your partner asks when they can work again; say who decides that. Then swap roles.",
    fr: "Quelqu’un peut rentrer aujourd’hui. Demande qui vient chercher cette personne et montre-lui la feuille avec les comprimés et le rendez-vous. L’autre demande quand reprendre le travail ; dis qui décide. Puis échangez les rôles.",
    it: "Qualcuno oggi può tornare a casa. Chiedi chi viene a prendere la persona e mostrale il foglio con le compresse e l’appuntamento. L’altra persona chiede quando può tornare al lavoro; di’ chi decide. Poi scambiatevi i ruoli.",
    rm: "Insatgi dastga ir oz a chasa. Dumonda tgi che vegn per la persuna e mussa ad ella il fegl cun las tablettas ed il termin. L’autra persuna dumonda cura ch’ella po puspè lavurar; di tgi che decida. Lura barattai las rollas.",
    ru: "Человека сегодня выписывают домой. Спроси, кто его заберёт, и покажи лист с таблетками и временем приёма. Собеседник спрашивает, когда снова можно работать; скажи, кто это решает. Потом поменяйтесь ролями.",
  },
  "shift-colleagues": {
    de: "Jemand aus dem Team möchte den Samstag mit dir tauschen. Sag, ob es geht, was du dafür möchtest, und frag, wer den Plan ändert. Dann läutet ein Zimmer; sag, wer geht. Tauscht danach die Rollen.",
    en: "Somebody on the team wants to swap Saturday with you. Say whether it works, what you would like in return, and ask who changes the rota. Then a room rings; say who goes. Then swap roles.",
    fr: "Quelqu’un de l’équipe voudrait échanger le samedi avec toi. Dis si c’est possible, ce que tu voudrais en échange, et demande qui change le planning. Puis une chambre sonne ; dis qui y va. Ensuite, échangez les rôles.",
    it: "Qualcuno della squadra vorrebbe scambiare il sabato con te. Di’ se va bene, che cosa vorresti in cambio, e chiedi chi cambia il piano. Poi suona una camera; di’ chi va. Poi scambiatevi i ruoli.",
    rm: "Insatgi dal team vuless barattar la sonda cun tai. Di sch’i va, tge che ti vulessas persuenter, e dumonda tgi che mida il plan. Lura tutga ina chombra; di tgi che va. Lura barattai las rollas.",
    ru: "Кто-то из команды хочет поменяться с тобой субботой. Скажи, можно ли это и что ты хочешь взамен, и спроси, кто изменит график. Потом звонят из палаты; скажи, кто пойдёт. Потом поменяйтесь ролями.",
  },
};

export const HOSPITAL_CHECKPOINT: Texts = {
  de: "Es ist viel los im Spital. Jemand ist gestürzt und hat Angst. Frag nach, erklär das Warten, bring die Person später auf die Station und sag dann im Team in zwei Sätzen, was wichtig ist.",
  en: "It is a busy day at the hospital. Somebody has had a fall and is frightened. Ask, explain the wait, take the person to the ward later, and then tell the team in two sentences what matters.",
  fr: "C’est une journée chargée à l’hôpital. Quelqu’un est tombé et a peur. Pose des questions, explique l’attente, accompagne ensuite la personne dans le service, puis dis à l’équipe en deux phrases ce qui est important.",
  it: "È una giornata intensa in ospedale. Qualcuno è caduto e ha paura. Fai domande, spiega l’attesa, accompagna poi la persona in reparto e di’ alla squadra in due frasi che cosa è importante.",
  rm: "Igl è in di stentus en l’ospital. Insatgi è crudà ed ha tema. Dumonda, declera l’aspectar, accumpogna pli tard la persuna en la partiziun e di lura al team en duas frasas tge ch’è impurtant.",
  ru: "В больнице напряжённый день. Человек упал и напуган. Расспроси, объясни, почему нужно ждать, потом проводи в отделение и в двух фразах скажи команде, что важно.",
};
