/**
 * The organisations that have this problem on somebody else's behalf.
 *
 * WHY A PAGE AT ALL. Every learner Heidi has is one person solving their own
 * problem. These are the places where the SAME problem is somebody's operating
 * risk, training budget or legal duty — and where the person who suffers it is
 * usually not the person who can buy the fix. A care assistant does not
 * procure software; a Heimleitung does.
 *
 * THE RULE THIS FILE INHERITS, from `investors.ts`, and it matters more here
 * because sales copy is where it is hardest to keep: NOTHING CLAIMED THAT IS
 * NOT TRUE TODAY. There are no customers, no pilots, no case studies and no
 * testimonials, because there are none of those things. `no-clients` is a
 * standing rule of this studio: what exists publicly is Pilots and Concepts,
 * and calling anything else a client is a lie.
 *
 * So the page does the one honest thing available to a product with no
 * customers, which is also the thing that actually opens a conversation with
 * an institution: describe the MOMENT their problem happens, in enough detail
 * that a reader who lives it recognises it, and then ask whether we have it
 * right. `unknown` on every row is not modesty — it is the question that turns
 * a page into a meeting.
 *
 * IN EVERY LANGUAGE OF THE SITE. It was German and English only, on the
 * argument that a Swiss institution reads one of the two. What a reader got
 * was their own language in the menus and another in the text, which reads as
 * a broken page (the owner, 2026-12-29). The translations are machine
 * written, like the rest of the site's.
 */

import { SITUATIONS } from "../situations/active.ts";
import { ASSISTANT_NAME } from "./site.ts";
import type { Locale } from "../i18n/locales.ts";
import type { StatusFigure } from "../domain/situations/module.ts";
import { INDUSTRY_NAMES, type IndustryId } from "../situations/industries/names.ts";
import { INDUSTRY_OFFERS } from "./industry-offers/index.ts";

/** The care scenes, counted from the pack: the offer names the figure the product has. */
const CARE = SITUATIONS.find((pack) => pack.id === "care")?.situations ?? [];
const CARE_LINES = CARE.reduce((sum, scene) => sum + scene.phrases.length, 0);

export type SectorId =
  | "care"
  | "hospitals"
  | "schools"
  | "languageSchools"
  | "relocation"
  | "employers"
  // Every other industry is a record of its own (`industry-offers/`).
  | IndustryId;

/**
 * The languages the organisation pages are written in: every language of the
 * site, the dialect reading Standard German as a Zurich reader does.
 */
export type OrgLocale = "de" | "en" | "fr" | "it" | "rm" | "ru";

/**
 * One text of the organisation pages, in every one of them. A record and not a
 * pair: it was `{ de, en }`, so a Russian page carried Russian menus around an
 * English argument (the owner, 2026-12-29). A text missing a language no
 * longer compiles.
 */
export type Copy = Record<OrgLocale, string>;

export function orgLocale(locale: Locale): OrgLocale {
  return locale === "gsw" ? "de" : locale;
}

export type Sector = {
  id: SectorId;
  name: Copy;
  /**
   * The specific moment the problem happens.
   *
   * A scene, not a benefit. "Improve communication" is what every vendor says
   * and describes nothing; a reader who has stood in the room recognises the
   * room. This is the only field that has to be vivid, and it is the one that
   * decides whether the rest gets read.
   */
  moment: Copy;
  /** What it costs them — the reason it is a budget line and not a wish. */
  stake: Copy;
  /** What Heidi actually does about it today. Present tense, no roadmap. */
  offer: Copy;
  /**
   * What we would have to learn from them before promising anything.
   *
   * Every row has one, and they are real questions rather than rhetorical
   * ones. A product with no customers that writes as though it has them is
   * making the single most expensive mistake available to it.
   */
  unknown: Copy;
  /** A verifiable fact, where one exists. Not every sector has one. */
  fact?: { text: Copy; source: string };
  /**
   * A screen recording of the real app doing this sector's work, where one
   * exists: a file in `public/videos`, recorded from the live site with a
   * script, never staged. `caption` says when and how it was made.
   */
  video?: { src: string; poster: string; caption: Copy };
  /**
   * A page on this site where the offer above can be READ before anybody
   * talks to us. A route segment below the locale, or absent.
   *
   * WHY IT EXISTS. This file's own rule is that nothing is claimed that is not
   * true today, and the `care` row broke it for months: it said Heidi
   * "practises the sentences that are actually said on your ward" when the
   * product held forty-eight words, none of which was said on a ward. The
   * claim was not corrected by softening the sentence — it was corrected by
   * building the thing and pointing at it.
   *
   * So a row with proof links to it, and a row without one simply has no link.
   * That asymmetry is the most useful thing on the page: a reader can see
   * exactly which of the six we have built for and which are still a
   * description of their problem.
   */
  proof?: { segment: string; label: Copy };
  /**
   * The situations of the pack this sector's people meet, as scene ids. The
   * sector page lists them, each a link; a test checks every id exists, so a
   * renamed scene cannot leave a dead row on a page that sells.
   */
  scenes: readonly string[];
  /**
   * The industries of the content this sector is (`situations/industries`):
   * their situations are added in EVERY open course that has them, so a
   * course that opens is offered here without a line in this file
   * (`domain/orgs/sector-courses.ts`, `sceneIdsOf`).
   */
  industries?: readonly IndustryId[];
  /**
   * The same sector's situations in the OTHER open courses, by course id. A
   * course has its own scenes with their own ids, so they are named, not
   * guessed; `sector-courses.test.ts` holds every id to its course.
   */
  courseScenes: Readonly<Record<string, readonly string[]>>;
  /**
   * What a pilot looks like for THIS sector: small, free, a few weeks, and a
   * question we answer together at the end. An offer, never a claim.
   */
  pilot: Copy;
};

const FOUNDING: readonly Sector[] = [
  {
    id: "care",
    name: { de: "Alters- und Pflegeheime", en: "Care and nursing homes", fr: "Soins et établissements médico-sociaux", it: "Cure e case per anziani", rm: "Tgira e chasas d’attempads", ru: "Уход и дома престарелых" },
    moment: {
      de: "Eine Bewohnerin mit Demenz verliert ihre Zweitsprachen zuerst. Am Ende bleibt das Züridütsch ihrer Kindheit. Die Pflegefachfrau im Spätdienst ist vor zwei Jahren aus Lissabon gekommen und hat Hochdeutsch gelernt — nicht dieses.",
      en: "A resident with dementia loses her second languages first. What is left is the Zurich German of her childhood. The carer on the late shift arrived from Lisbon two years ago and learned Standard German — not that.",
      fr: "Une résidente atteinte de démence perd d’abord ses secondes langues. Il lui reste le zurichois de son enfance. La soignante de l’après-midi est arrivée de Lisbonne il y a deux ans et a appris l’allemand standard — pas celui-là.",
      it: "Una residente con demenza perde per prime le lingue imparate dopo. Le resta lo zurighese della sua infanzia. L’assistente del turno serale è arrivata da Lisbona due anni fa e ha imparato il tedesco standard — non quello.",
      rm: "Ina abitanta cun demenza perda l’emprim las linguas emprendidas pli tard. I resta il tudestg da Turitg da si’uffanza. La tgirunza dal turnus da la saira è vegnida da Lisabona avant dus onns ed ha emprendì il tudestg da standard — betg quel.",
      ru: "Жительница с деменцией первыми теряет языки, выученные позже. Остаётся цюрихский немецкий её детства. Сотрудница вечерней смены приехала из Лиссабона два года назад и учила литературный немецкий — не этот.",
    },
    stake: {
      de: "Das ist keine Komfortfrage. Wer nicht verstanden wird, wird falsch eingeschätzt: Schmerz wird zu Unruhe, ein Wunsch wird zu Widerstand.",
      en: "This is not a comfort question. Somebody who is not understood is misread: pain becomes agitation, a request becomes resistance.",
      fr: "Ce n’est pas une question de confort. Une personne qu’on ne comprend pas est mal interprétée : la douleur passe pour de l’agitation, une demande pour de la résistance.",
      it: "Non è una questione di comodità. Chi non viene capito viene frainteso: il dolore diventa agitazione, una richiesta diventa resistenza.",
      rm: "Quai n’è betg ina dumonda da cumadaivladad. Tgi che na vegn betg chapì vegn chapì fallà: la dolur daventa agitaziun, ina dumonda daventa resistenza.",
      ru: "Это не вопрос удобства. Того, кого не понимают, понимают неправильно: боль принимают за беспокойство, просьбу — за сопротивление.",
    },
    /**
     * REWRITTEN THE DAY THE CONTENT EXISTED, and the old sentence is worth
     * recording: "sie übt genau die Sätze, die auf Ihrer Abteilung wirklich
     * fallen" — practises the sentences actually said on your ward. That was
     * false in two ways at once. There were no ward sentences in the product
     * at all, and even now that there are several hundred, they are lines
     * we WROTE for scenes of a shift, checked by the dialect gate, not lines anybody
     * recorded on your corridor.
     *
     * What replaces it says what is there, names the number, and sends the
     * reader to read it. A Heimleitung can judge the content herself in two
     * minutes, which is a better argument than any sentence here could be.
     */
    offer: {
      de: `Ihre Leute üben die Gespräche einer Schicht, bevor sie sie führen: ${CARE.length} Situationen aus dem Heimalltag, von der Übergabe über die Medikamentenrunde bis zum Rundgang in der Nacht, mit ${CARE_LINES} Sätzen, maschinell auf Zürcher Formen geprüft. Ihre eigenen Leute können sie gegenlesen. Lesen Sie sie, bevor Sie mit uns reden.`,
      en: `Your people practice the conversations of a shift before they have them: ${CARE.length} situations from a care home, from the handover through the medication round to the round at night, with ${CARE_LINES} lines, machine-checked for Zurich forms. Your own people can check them. Read them before you talk to us.`,
      fr: `Vos collaborateurs répètent les conversations d’un service avant de les vivre : ${CARE.length} situations d’un établissement, de la relève à la tournée de nuit en passant par la distribution des médicaments, avec ${CARE_LINES} phrases vérifiées automatiquement sur les formes zurichoises. Vos propres collaborateurs peuvent les vérifier. Lisez-les avant de nous parler.`,
      it: `Le vostre persone esercitano le conversazioni di un turno prima di affrontarle: ${CARE.length} situazioni di una casa per anziani, dal passaggio di consegne al giro delle medicine fino al giro di notte, con ${CARE_LINES} frasi controllate automaticamente sulle forme zurighesi. Le vostre stesse persone possono verificarle. Leggetele prima di parlare con noi.`,
      rm: `Vossa glieud exercitescha ils discurs d’in turnus avant che als manar: ${CARE.length} situaziuns d’ina chasa d’attempads, da la surdada dal servetsch sur la distribuziun da las medischinas fin a la ronda da notg, cun ${CARE_LINES} frasas controlladas automaticamain sin furmas da Turitg. Vossa atgna glieud las po controllar. Legì ellas avant che discurrer cun nus.`,
      ru: `Ваши сотрудники тренируют разговоры смены до того, как им придётся их вести: ${CARE.length} ситуаций из жизни дома престарелых — от передачи смены и раздачи лекарств до ночного обхода, ${CARE_LINES} фраз, автоматически проверенных на цюрихские формы. Ваши сотрудники могут проверить их сами. Прочитайте их до разговора с нами.`,
    },
    proof: {
      segment: "situations",
      label: { de: "Die Pflege-Szenen ansehen", en: "Read the care scenes", fr: "Lire les scènes de soins", it: "Leggere le scene di cura", rm: "Leger las scenas da tgira", ru: "Прочитать сцены ухода" },
    },
    unknown: {
      de: "Wir wissen nicht, ob Ihr Personal in diesem Moment ein Handy in der Hand haben darf. Das entscheidet alles am Ablauf.",
      en: "We do not know whether your staff may hold a phone at that moment. That decides everything about how this would work.",
      fr: "Nous ne savons pas si votre personnel a le droit d’avoir un téléphone à ce moment-là. Cela décide de toute la façon dont cela fonctionnerait.",
      it: "Non sappiamo se il vostro personale può tenere un telefono in quel momento. Da questo dipende tutto il modo in cui funzionerebbe.",
      rm: "Nus na savain betg sche Voss persunal po tegnair in telefonin en quel mument. Da quai dependa tut co che quai funcziunass.",
      ru: "Мы не знаем, можно ли вашим сотрудникам держать в этот момент телефон. От этого зависит, как всё это могло бы работать.",
    },
    // Every care scene of the pack, as it grows: a new one appears here by itself.
    industries: ["care"],
    scenes: CARE.map((scene) => scene.id),
    video: {
      src: "/videos/care-shift.mp4",
      poster: "/videos/care-shift.jpg",
      caption: {
        de: "Aufgenommen am 1. Dezember 2026 in Heidi, auf einem Handy-Bildschirm, 1,5-fach beschleunigt, ohne Ton: die Übergabe üben, dann eine Nachricht einer Kollegin in den Chat einfügen und verstehen.",
        en: "Recorded on 1 December 2026 in Heidi, on a phone-sized screen, sped up 1.5 times, no sound: practicing the handover, then pasting a colleague's message into the chat and understanding it.",
        fr: `Enregistré le 1er décembre 2026 dans ${ASSISTANT_NAME}, sur un écran de la taille d’un téléphone, accéléré 1,5 fois, sans son : on s’entraîne à la relève, puis on colle le message d’une collègue dans le chat et on le comprend.`,
        it: `Registrato il 1° dicembre 2026 in ${ASSISTANT_NAME}, su uno schermo grande come un telefono, accelerato 1,5 volte, senza audio: si esercita il passaggio di consegne, poi si incolla nella chat il messaggio di una collega e lo si capisce.`,
        rm: `Registrà ils 1. da december 2026 en ${ASSISTANT_NAME}, sin in visur grond sco in telefonin, 1,5 giadas pli svelt, senza tun: ins exercitescha la surdada dal servetsch, lura tatga ins il messadi d’ina collega en il chat e chapescha el.`,
        ru: `Записано 1 декабря 2026 года в ${ASSISTANT_NAME}, на экране размером с телефон, ускорено в 1,5 раза, без звука: тренируют передачу смены, потом вставляют в чат сообщение коллеги и понимают его.`,
      },
    },
    courseScenes: { "de-ch": ["handover", "morning-care", "pain", "relative-phone"], "fr-ch": ["handover", "morning-care", "pain", "relative-phone"] },
    pilot: {
      de: "Vier Wochen, eine Station oder ein Team, bis zu zwölf Mitarbeitende, kostenlos. Ihre Leute treten über einen Link bei und machen am Anfang und am Ende dieselbe kurze Prüfung: zehn Fragen zu den Pflege-Situationen. Wer bei Ihnen Zürichdeutsch spricht, liest die Sätze gegen, und wir korrigieren, was nicht stimmt. Am Ende sehen Sie das Ergebnis vorher und nachher als Durchschnitt, nie die Antworten einer einzelnen Person, und wir fragen gemeinsam, ob es im Alltag geholfen hat.",
      en: "Four weeks, one ward or team, up to twelve staff, free. Your people join by a link and take the same short check at the start and at the end: ten questions on the care situations. Whoever on your team speaks Zurich German checks the lines, and we correct what is wrong. At the end you see the result before and after as an average, never one person's answers, and we ask together whether it helped on the floor.",
      fr: "Quatre semaines, un service ou une équipe, jusqu’à douze collaborateurs, gratuit. Vos collaborateurs rejoignent par un lien et font le même petit test au début et à la fin : dix questions sur les situations de soins. Qui parle zurichois dans votre équipe vérifie les phrases, et nous corrigeons ce qui est faux. À la fin, vous voyez le résultat avant et après en moyenne, jamais les réponses d’une personne, et nous nous demandons ensemble si cela a aidé sur le terrain.",
      it: "Quattro settimane, un reparto o una squadra, fino a dodici persone, gratis. Le vostre persone entrano con un link e fanno lo stesso breve test all’inizio e alla fine: dieci domande sulle situazioni di cura. Chi nella squadra parla zurighese controlla le frasi, e noi correggiamo ciò che è sbagliato. Alla fine vedete il risultato prima e dopo come media, mai le risposte di una persona, e ci chiediamo insieme se ha aiutato sul lavoro.",
      rm: "Quatter emnas, ina partiziun u ina squadra, fin a dudesch persunas, gratuit. Vossa glieud entra cun in link e fa il medem curt test a l’entschatta ed a la fin: diesch dumondas davart las situaziuns da tgira. Tgi che discurra tudestg da Turitg en Vossa squadra controllescha las frasas, e nus curregin quai ch’è fallà. A la fin vesais Vus il resultat avant e suenter sco media, mai las respostas d’ina persuna, e nus ans dumandain ensemen sche quai ha gidà a la lavur.",
      ru: "Четыре недели, одно отделение или команда, до двенадцати сотрудников, бесплатно. Сотрудники присоединяются по ссылке и проходят одну и ту же короткую проверку в начале и в конце: десять вопросов по ситуациям ухода. Тот, кто у вас говорит на цюрихском, проверяет фразы, а мы исправляем ошибки. В конце вы видите результат до и после в среднем, никогда — ответы одного человека, и мы вместе обсуждаем, помогло ли это на работе.",
    },
  },
  {
    id: "hospitals",
    name: { de: "Spitäler und Notaufnahmen", en: "Hospitals and emergency care", fr: "Hôpitaux et urgences", it: "Ospedali e pronto soccorso", rm: "Ospitals e servetsch d’urgenza", ru: "Больницы и неотложная помощь" },
    moment: {
      de: "Bei der Triage antwortet eine Patientin auf die Schmerzfrage — im Dialekt, weil Schmerz keine Fremdsprache spricht. Der Assistenzarzt hat in Heidelberg studiert.",
      en: "At triage a patient answers the question about her pain — in dialect, because pain does not speak a second language. The junior doctor trained in Heidelberg.",
      fr: "Au tri, une patiente répond à la question sur sa douleur — en dialecte, parce que la douleur ne parle pas une deuxième langue. Le médecin assistant s’est formé à Heidelberg.",
      it: "Al triage una paziente risponde alla domanda sul dolore — in dialetto, perché il dolore non parla una seconda lingua. Il medico assistente si è formato a Heidelberg.",
      rm: "Al triascha respunda ina pazienta a la dumonda da sia dolur — en dialect, perquai che la dolur na discurra nagina segunda lingua. Il medi assistent è sa scolà a Heidelberg.",
      ru: "На сортировке пациентка отвечает на вопрос о боли — на диалекте, потому что боль не говорит на втором языке. Молодой врач учился в Гейдельберге.",
    },
    stake: {
      de: "Ein Missverständnis in der Anamnese kann medizinisch zählen. Es ist kein Servicethema.",
      en: "A misunderstanding in a patient history can matter medically. It is not a service issue.",
      fr: "Un malentendu dans une anamnèse peut compter médicalement. Ce n’est pas une question de service.",
      it: "Un malinteso nell’anamnesi può contare dal punto di vista medico. Non è una questione di servizio.",
      rm: "In malinclet en l’anamnesa po avair consequenzas medicinalas. Quai n’è betg ina dumonda da servetsch.",
      ru: "Недопонимание при сборе анамнеза может иметь медицинские последствия. Это не вопрос сервиса.",
    },
    offer: {
      de: "Verstehen zuerst: was gesagt wurde, sofort und nachlesbar. Kein Ersatz für professionelles Dolmetschen: der Moment davor.",
      en: "Understanding first: what was said, immediately and re-readable. Not a substitute for professional interpreting: the moment before it.",
      fr: "Comprendre d’abord : ce qui a été dit, tout de suite et relisible. Cela ne remplace pas l’interprétariat professionnel : c’est pour le moment d’avant.",
      it: "Prima capire: che cosa è stato detto, subito e rileggibile. Non sostituisce l’interpretariato professionale: serve per il momento prima.",
      rm: "L’emprim chapir: tge ch’è vegnì ditg, immediat e da relegier. Quai na substituescha betg in interpret professiunal: quai è per il mument avant.",
      ru: "Сначала понять: что было сказано — сразу и так, чтобы можно было перечитать. Это не замена профессиональному переводу: это для момента до него.",
    },
    unknown: {
      de: "Ob so etwas in Ihrem Setting überhaupt zulässig ist, bevor es nützlich wäre. Das ist Ihre Frage, nicht unsere.",
      en: "Whether this is permissible in your setting at all, before it could be useful. That is your question, not ours.",
      fr: "Si c’est seulement permis dans votre cadre, avant même d’être utile. C’est votre question, pas la nôtre.",
      it: "Se nel vostro contesto è consentito, ancora prima che possa essere utile. È una domanda vostra, non nostra.",
      rm: "Sche quai è insumma lubì en Voss ambient, anc avant che pudair esser nizzaivel. Quai è Vossa dumonda, betg la nossa.",
      ru: "Допустимо ли это вообще в вашей обстановке, ещё до того, как окажется полезным. Это ваш вопрос, не наш.",
    },
    // Its own four first (`gsw-zh-hospital.ts`), then what it shares with care and everyday life.
    industries: ["health"],
    scenes: ["emergency", "admission", "discharge", "shift-colleagues", "pain", "pain-detail", "doctor-rounds", "medication-round", "relative-phone", "pharmacy"],
    courseScenes: { "de-ch": ["emergency", "admission", "discharge", "shift-colleagues", "pain", "handover", "relative-phone"], "fr-ch": ["emergency", "admission", "discharge", "shift-colleagues", "pain", "handover", "relative-phone"] },
    pilot: {
      de: "Vier Wochen mit einem Team, das freiwillig mitmacht, kostenlos. Zuerst nur zum Üben, ausserhalb des Patientenkontakts, bis geklärt ist, was in Ihrem Setting zulässig ist. Dann fragen wir, welche Momente auf der Station fehlen.",
      en: "Four weeks with a team that volunteers, free. Practice only at first, away from patient contact, until it is clear what is permissible in your setting. Then we ask which moments on the ward are missing.",
      fr: "Quatre semaines avec une équipe volontaire, gratuit. D’abord seulement de l’entraînement, loin du contact avec les patients, jusqu’à ce qu’il soit clair ce qui est permis chez vous. Ensuite nous demandons quels moments du service manquent.",
      it: "Quattro settimane con una squadra volontaria, gratis. All’inizio solo esercizio, lontano dal contatto con i pazienti, finché è chiaro che cosa è consentito da voi. Poi chiediamo quali momenti del reparto mancano.",
      rm: "Quatter emnas cun ina squadra voluntara, gratuit. L’emprim mo exercitar, davent dal contact cun pazients, fin ch’igl è cler tge ch’è lubì tar Vus. Lura dumandain nus tge muments da la partiziun che mancan.",
      ru: "Четыре недели с командой добровольцев, бесплатно. Сначала только тренировка, вне контакта с пациентами, пока не станет ясно, что у вас допустимо. Потом мы спрашиваем, каких моментов из отделения не хватает.",
    },
  },
  {
    id: "schools",
    name: { de: "Schulen und Kindergärten", en: "Schools and kindergartens", fr: "Écoles et écoles enfantines", it: "Scuole e scuole dell’infanzia", rm: "Scolas e scolinas", ru: "Школы и детские сады" },
    moment: {
      de: "Der Kindergarten im Kanton Zürich wird auf Mundart geführt — so hat es die Stimmbevölkerung 2011 beschlossen. Am Elternabend merken die Eltern, dass sie nicht der Sprache ihres Kindes folgen können, sondern der ihres Lehrplans.",
      en: "Kindergarten in the canton of Zurich is conducted in dialect — the electorate decided that in 2011. At the parents' evening the parents discover they cannot follow their own child's school language.",
      fr: "Dans le canton de Zurich, l’école enfantine se tient en dialecte — le corps électoral en a décidé ainsi en 2011. À la soirée des parents, les parents découvrent qu’ils ne suivent pas la langue de l’école de leur propre enfant.",
      it: "Nel canton Zurigo la scuola dell’infanzia si svolge in dialetto — lo ha deciso l’elettorato nel 2011. Alla serata dei genitori, i genitori scoprono di non riuscire a seguire la lingua di scuola del proprio figlio.",
      rm: "En il chantun Turitg vegn la scolina manada en dialect — quai ha il pievel decidì il 2011. A la saira dals geniturs scuvran els ch’els na pon betg suandar la lingua da scola da lur agen uffant.",
      ru: "В кантоне Цюрих в детском саду говорят на диалекте — так проголосовали избиратели в 2011 году. На родительском собрании родители обнаруживают, что не понимают язык, на котором учат их собственного ребёнка.",
    },
    stake: {
      de: "Eltern, die den Elternabend nicht verstehen, erscheinen als Eltern, die sich nicht interessieren. Das ist derselbe Irrtum wie in der Pflege, nur mit anderen Folgen.",
      en: "Parents who cannot follow the parents' evening look like parents who are not interested. That is the same misreading as in care, with different consequences.",
      fr: "Des parents qui ne suivent pas la soirée des parents ont l’air de parents que cela n’intéresse pas. C’est le même malentendu que dans les soins, avec d’autres conséquences.",
      it: "I genitori che non seguono la serata sembrano genitori a cui non interessa. È lo stesso fraintendimento delle cure, con altre conseguenze.",
      rm: "Geniturs che na suondan betg la saira dals geniturs paran indifferents. Quai è il medem malinclet sco en la tgira, cun autras consequenzas.",
      ru: "Родители, не понимающие родительского собрания, выглядят равнодушными. Это то же недоразумение, что и в уходе, с другими последствиями.",
    },
    offer: {
      de: "Mundart verstehen für Eltern — und für neu zugezogene Lehrpersonen, die in derselben Lage sind und es seltener sagen.",
      en: "Dialect comprehension for parents — and for newly arrived teachers, who are in the same position and say so less often.",
      fr: "Comprendre le dialecte, pour les parents — et pour les enseignants récemment arrivés, qui sont dans la même situation et le disent moins souvent.",
      it: "Capire il dialetto, per i genitori — e per gli insegnanti appena arrivati, che sono nella stessa situazione e lo dicono meno spesso.",
      rm: "Chapir il dialect, per ils geniturs — e per las persunas d’instrucziun arrivadas da nov, ch’èn en la medema situaziun e schan quai pli darar.",
      ru: "Понимание диалекта — для родителей и для недавно приехавших учителей, которые в том же положении и реже об этом говорят.",
    },
    unknown: {
      de: "Ob so etwas von der Schule kommen sollte oder von der Gemeinde. Wir vermuten Letzteres und haben es nie geprüft.",
      en: "Whether this should come from the school or from the municipality. We suspect the latter and have never checked.",
      fr: "Si cela doit venir de l’école ou de la commune. Nous supposons la seconde et ne l’avons jamais vérifié.",
      it: "Se debba venire dalla scuola o dal comune. Supponiamo il secondo e non l’abbiamo mai verificato.",
      rm: "Sche quai duai vegnir da la scola u da la vischnanca. Nus supponain il segund e n’avain mai controllà quai.",
      ru: "Должно ли это исходить от школы или от общины. Мы предполагаем второе и никогда это не проверяли.",
    },
    fact: {
      text: {
        de: "2011 nahm die Zürcher Stimmbevölkerung die Initiative «JA zur Mundart im Kindergarten» mit rund 54 Prozent an; seit August 2012 ist Mundart dort grundsätzlich Unterrichtssprache.",
        en: "In 2011 Zurich voters passed the initiative «YES to dialect in kindergarten» with about 54 per cent; since August 2012 dialect has been the kindergarten language of instruction.",
        fr: "En 2011, l’électorat zurichois a accepté l’initiative « OUI au dialecte à l’école enfantine » avec environ 54 pour cent ; depuis août 2012, le dialecte est la langue d’enseignement de l’école enfantine.",
        it: "Nel 2011 l’elettorato zurighese ha accettato l’iniziativa «SÌ al dialetto nella scuola dell’infanzia» con circa il 54 per cento; dall’agosto 2012 il dialetto è la lingua d’insegnamento della scuola dell’infanzia.",
        rm: "Il 2011 ha il pievel da Turitg acceptà l’iniziativa «GEA al dialect en scolina» cun circa 54 pertschient; dapi l’avust 2012 è il dialect la lingua d’instrucziun en scolina.",
        ru: "В 2011 году цюрихские избиратели приняли инициативу «ДА диалекту в детском саду» примерно 54 процентами; с августа 2012 года диалект — язык обучения в детском саду.",
      },
      source: "https://www.zh.ch/de/news-uebersicht/medienmitteilungen/2011/11/311_unterrichtssprache.html",
    },
    // Its own four first (`gsw-zh-school.ts`), then what it shares with everyday life.
    industries: ["school"],
    scenes: ["kindergarten-pickup", "parents-evening", "sick-call", "playground", "school-parents", "appointment", "municipality"],
    courseScenes: { "it-ch": ["sick-call", "school-parents", "appointment", "at-work"], "de-ch": ["kindergarten-pickup", "parents-evening", "sick-call", "playground", "parent-teacher-talk", "appointment-email"], "fr-ch": ["kindergarten-pickup", "parents-evening", "sick-call", "playground", "school-parents", "appointment"] },
    pilot: {
      de: "Ein Elternabend als Probe, kostenlos: Die Eltern bekommen eine Woche vorher den Link zur Situation «Elternabend». Danach fragen wir sie und Sie, was sie verstanden haben und was gefehlt hat.",
      en: "One parents' evening as a trial, free: parents get the link to the parents' evening situation a week before. Afterwards we ask them and you what they understood and what was missing.",
      fr: "Une soirée des parents à l’essai, gratuite : les parents reçoivent le lien vers la situation de la soirée une semaine avant. Ensuite nous leur demandons, et à vous, ce qu’ils ont compris et ce qui manquait.",
      it: "Una serata dei genitori di prova, gratis: i genitori ricevono il link alla situazione della serata una settimana prima. Poi chiediamo a loro e a voi che cosa hanno capito e che cosa mancava.",
      rm: "Ina saira dals geniturs per empruvar, gratuit: ils geniturs survegnan il link a la situaziun da la saira in’emna avant. Suenter dumandain nus els e Vus tge ch’els han chapì e tge che mancava.",
      ru: "Пробное родительское собрание, бесплатно: родители получают ссылку на ситуацию собрания за неделю. Потом мы спрашиваем их и вас, что они поняли и чего не хватало.",
    },
  },
  {
    id: "languageSchools",
    name: { de: "Sprachschulen", en: "Language schools", fr: "Écoles de langues", it: "Scuole di lingue", rm: "Scolas da linguas", ru: "Языковые школы" },
    moment: {
      de: "Ihre Kursteilnehmerin besteht B2 und versteht am Mittagstisch trotzdem nichts. Sie glaubt, das liege an ihr.",
      en: "Your student passes B2 and still understands nothing at the lunch table. She concludes it is her fault.",
      fr: "Votre élève réussit le B2 et ne comprend toujours rien à table à midi. Elle en conclut que c’est sa faute.",
      it: "La vostra allieva supera il B2 e a pranzo continua a non capire nulla. Ne conclude che è colpa sua.",
      rm: "Vossa scolara fa il B2 e da mezdi a maisa na chapescha ella anc adina nagut. Ella conclude che quai saja sia culpa.",
      ru: "Ваша ученица сдаёт B2 и всё равно ничего не понимает за обедом. Она решает, что это её вина.",
    },
    stake: {
      de: "Es liegt nicht an ihr und nicht an Ihrem Unterricht — sie hat die andere Sprache gelernt. Aber erklärt hat es ihr niemand, und der Frust landet bei Ihnen.",
      en: "It is not her fault and not your teaching — she learned the other language. But nobody told her that, and the disappointment lands with you.",
      fr: "Ce n’est ni sa faute ni votre enseignement — elle a appris l’autre langue. Mais personne ne le lui a dit, et la déception retombe sur vous.",
      it: "Non è colpa sua né del vostro insegnamento — ha imparato l’altra lingua. Ma nessuno gliel’ha detto, e la delusione ricade su di voi.",
      rm: "Quai n’è ni sia culpa ni Vossa instrucziun — ella ha emprendì l’autra lingua. Ma nagin n’ha ditg quai ad ella, e la disillusiun crouda sin Vus.",
      ru: "Это не её вина и не ваше преподавание — она выучила другой язык. Но ей никто этого не сказал, и разочарование достаётся вам.",
    },
    offer: {
      de: "Der Dialektteil, den kein Hochdeutsch-Lehrmittel abdeckt, als Ergänzung zu Ihrem Unterricht statt als Konkurrenz.",
      en: "The dialect half no Standard German course covers, as a complement to your teaching rather than a competitor.",
      fr: "La moitié dialectale qu’aucun cours d’allemand standard ne couvre, en complément de votre enseignement et non en concurrent.",
      it: "La metà dialettale che nessun corso di tedesco standard copre, come complemento al vostro insegnamento e non come concorrente.",
      rm: "La mesadad en dialect che nagin curs da tudestg da standard na cuvra, sco cumplettaziun da Vossa instrucziun e betg sco concurrenza.",
      ru: "Диалектная половина, которую не покрывает ни один курс литературного немецкого, — дополнение к вашим занятиям, а не конкурент.",
    },
    unknown: {
      de: "Ob Sie so etwas lieber weiterverkaufen oder empfehlen. Das ändert das ganze Modell.",
      en: "Whether you would rather resell this or recommend it. That changes the entire model.",
      fr: "Si vous préférez la revendre ou la recommander. Cela change tout le modèle.",
      it: "Se preferite rivenderla o consigliarla. Cambia tutto il modello.",
      rm: "Sche Vus preferis da revender u da recumandar quai. Quai mida l’entir model.",
      ru: "Хотите ли вы это перепродавать или рекомендовать. От этого меняется вся модель.",
    },
    scenes: ["small-talk", "at-work", "indirect-no", "restaurant", "tram", "shopping", "apero"],
    courseScenes: { "it-ch": ["neighbours", "shopping", "tram", "bakery", "at-work", "doctor"], "de-ch": ["new-neighbours", "supermarket", "train-counter", "registration-office", "first-workday", "job-interview"], "fr-ch": ["neighbours", "shopping", "tram", "restaurant", "bakery", "at-work"], en: ["small-talk", "asking-the-way", "restaurant", "hotel", "airport", "at-work"] },
    pilot: {
      de: "Eine Klasse probiert Heidi vier Wochen neben Ihrem Kurs, kostenlos. Danach entscheiden Sie, ob Sie es empfehlen, anbieten oder lassen, und wir wissen, was Ihren Leuten gefehlt hat.",
      en: "One class tries Heidi for four weeks alongside your course, free. Afterwards you decide whether to recommend it, offer it or leave it, and we learn what your students were missing.",
      fr: `Une classe essaie ${ASSISTANT_NAME} pendant quatre semaines à côté de votre cours, gratuitement. Ensuite vous décidez de la recommander, de la proposer ou de la laisser, et nous apprenons ce qui manquait à vos élèves.`,
      it: `Una classe prova ${ASSISTANT_NAME} per quattro settimane accanto al vostro corso, gratis. Poi decidete se consigliarla, offrirla o lasciarla, e noi scopriamo che cosa mancava ai vostri allievi.`,
      rm: `Ina classa emprova ${ASSISTANT_NAME} durant quatter emnas sper Voss curs, gratuit. Suenter decidais Vus da recumandar, d’offrir u da laschar quai, e nus emprendain tge che mancava a Vossas scolaras e Voss scolars.`,
      ru: `Один класс четыре недели пробует ${ASSISTANT_NAME} параллельно вашему курсу, бесплатно. Потом вы решаете, рекомендовать, предлагать или оставить, а мы узнаём, чего не хватало вашим ученикам.`,
    },
  },
  {
    id: "relocation",
    /**
     * NOT A REMOVAL COMPANY, and the old name said otherwise.
     *
     * «Relocation-Firmen» was read as Zügelfirmen — the people who carry the
     * boxes. The reader meant here is the opposite end of that trade: the
     * agencies and in-house mobility teams who move a consultant neurologist
     * from Heidelberg to a Zurich hospital and handle the permit, the school
     * place, the residence registration and the first six weeks.
     *
     * The name now says which profession arrives, because that is the detail
     * that makes the right reader recognise themselves in one line — and
     * because a page that has to be explained has already lost them.
     */
    name: {
      de: "Relocation-Dienste für Fachkräfte",
      en: "Relocation services for professionals",
      fr: "Services de relocation pour spécialistes",
      it: "Servizi di relocation per specialisti",
      rm: "Servetschs da relocaziun per spezialists",
      ru: "Услуги релокации для специалистов",
    },
    moment: {
      de: "Sie holen eine Oberärztin aus Heidelberg an ein Zürcher Spital: Bewilligung, Anmeldung, Schulplatz, Versicherung. Alles läuft. Was als Erstes bricht, ist die Visite auf der Abteilung — und das Gespräch mit der Hauswartin am Abend.",
      en: "You bring a consultant from Heidelberg to a Zurich hospital: permit, registration, a school place, insurance. All of it runs. The first thing that breaks is the ward round — and the conversation with the caretaker that evening.",
      fr: "Vous faites venir un consultant de Heidelberg dans un hôpital zurichois : permis, annonce, place à l’école, assurances. Tout roule. La première chose qui casse, c’est la visite médicale — et la conversation avec le concierge le soir même.",
      it: "Portate un consulente da Heidelberg in un ospedale zurighese: permesso, notifica, posto a scuola, assicurazioni. Tutto va. La prima cosa che si rompe è la visita in reparto — e la conversazione con il custode quella sera stessa.",
      rm: "Vus manais in cussegliader da Heidelberg en in ospital da Turitg: permiss, annunzia, plazza da scola, assicuranzas. Tut va. L’emprim che rumpa è la visita en la partiziun — e la conversaziun cun il pedel la medema saira.",
      ru: "Вы привозите консультанта из Гейдельберга в цюрихскую больницу: разрешение, регистрация, место в школе, страховки. Всё работает. Первым ломается обход — и разговор с комендантом дома тем же вечером.",
    },
    stake: {
      de: "Ihr Leistungskatalog endet genau dort, wo das eigentliche Problem beginnt — und Sie haben den Menschen im Moment der höchsten Aufmerksamkeit. Wer nach acht Wochen wieder geht, geht selten wegen der Wohnung.",
      en: "Your service catalog ends exactly where the real problem starts — and you have the person at the moment of highest attention. Somebody who leaves after eight weeks rarely leaves over the flat.",
      fr: "Votre catalogue de services s’arrête exactement où commence le vrai problème — et vous avez la personne au moment de la plus grande attention. Qui repart après huit semaines repart rarement à cause de l’appartement.",
      it: "Il vostro catalogo di servizi finisce proprio dove comincia il vero problema — e avete la persona nel momento di massima attenzione. Chi riparte dopo otto settimane raramente riparte per l’appartamento.",
      rm: "Voss catalog da servetschs finescha gist là nua che il vair problem cumenza — e Vus avais la persuna en il mument da la pli gronda attenziun. Tgi che parta suenter otg emnas parta darar pervia da l’abitaziun.",
      ru: "Ваш список услуг заканчивается ровно там, где начинается настоящая проблема, — а человек в этот момент внимательнее всего. Кто уезжает через восемь недель, редко уезжает из-за квартиры.",
    },
    offer: {
      de: "Etwas, das Sie am ersten Tag mitgeben können und das in Woche drei noch benutzt wird. Kein Kurstermin, den eine Assistenzärztin im Schichtbetrieb ohnehin absagt — sondern eine echte Nachricht, erklärt, auf dem Handy, in Sekunden.",
      en: "Something you can hand over on day one that is still in use in week three. Not a course slot a junior doctor on shifts will cancel anyway — a real message, explained, on a phone, in seconds.",
      fr: "Quelque chose que vous pouvez remettre le premier jour et qui sert encore la troisième semaine. Pas une place de cours qu’un médecin en horaires décalés annulera de toute façon — un vrai message, expliqué, sur le téléphone, en quelques secondes.",
      it: "Qualcosa che potete consegnare il primo giorno e che si usa ancora la terza settimana. Non un posto in un corso che un medico di turno annullerà comunque — un messaggio vero, spiegato, sul telefono, in pochi secondi.",
      rm: "Insatge che Vus pudais surdar l’emprim di e ch’è anc en diever la terza emna. Betg ina plazza en in curs ch’in medi en turnus annullescha tuttina — in vair messadi, explitgà, sin il telefonin, en paucas secundas.",
      ru: "То, что можно вручить в первый день и чем пользуются на третьей неделе. Не место на курсах, которое врач в сменах всё равно отменит, а настоящее сообщение, объяснённое на телефоне за секунды.",
    },
    unknown: {
      de: "Was Sie heute stattdessen mitgeben, und ob Sprache bei Ihnen überhaupt im Mandat steht oder beim Arbeitgeber liegt. Wenn das heute funktioniert, ist diese Seite falsch.",
      en: "What you hand over instead today — and whether language is in your mandate at all or sits with the employer. If that works today, this page is wrong.",
      fr: "Ce que vous remettez aujourd’hui à la place — et si la langue fait seulement partie de votre mandat ou relève de l’employeur. Si cela marche aujourd’hui, cette page a tort.",
      it: "Che cosa consegnate oggi al suo posto — e se la lingua fa parte del vostro mandato o spetta al datore di lavoro. Se oggi funziona, questa pagina ha torto.",
      rm: "Tge che Vus surdais oz enstagl — e sche la lingua fa part da Voss mandat u tutga al patrun. Sche quai funcziuna oz, ha questa pagina tort.",
      ru: "Что вы вручаете вместо этого сегодня — и входит ли язык в ваш мандат или это дело работодателя. Если сегодня это работает, эта страница неправа.",
    },
    // Its own four first (`gsw-zh-moving.ts`), then what it shares with everyday life.
    scenes: ["apartment-viewing", "apartment-handover", "health-insurance", "new-doctor", "municipality", "neighbours", "laundry-room", "bank", "tram"],
    courseScenes: { "it-ch": ["apartment-viewing", "municipality", "health-insurance", "neighbours", "post-office", "doctor"], "de-ch": ["registration-office", "flat-viewing", "apartment-handover", "health-insurance", "repair", "new-doctor", "landlord-letter", "bank-account", "insurer-letter", "new-neighbours"], "fr-ch": ["municipality", "apartment-viewing", "apartment-handover", "health-insurance", "repair", "new-doctor", "neighbours", "laundry-room"] },
    pilot: {
      de: "Die nächsten fünf Fachkräfte, die Sie begleiten, bekommen Heidi am ersten Tag, kostenlos. Nach drei Wochen fragen wir sie, ob sie es noch benutzen und wofür.",
      en: "The next five professionals you place get Heidi on day one, free. After three weeks we ask them whether they still use it, and for what.",
      fr: `Les cinq prochains spécialistes que vous placez reçoivent ${ASSISTANT_NAME} le premier jour, gratuitement. Après trois semaines, nous leur demandons s’ils l’utilisent encore, et pour quoi.`,
      it: `I prossimi cinque specialisti che collocate ricevono ${ASSISTANT_NAME} il primo giorno, gratis. Dopo tre settimane chiediamo loro se la usano ancora, e per che cosa.`,
      rm: `Ils proxims tschintg spezialists che Vus plazzais survegnan ${ASSISTANT_NAME} l’emprim di, gratuit. Suenter trais emnas als dumandain nus sch’els dovran anc ella, e per tge.`,
      ru: `Следующие пять специалистов, которых вы устроите, получают ${ASSISTANT_NAME} в первый день, бесплатно. Через три недели мы спросим, пользуются ли они им и для чего.`,
    },
  },
  {
    id: "employers",
    name: { de: "Arbeitgeber mit internationalen Teams", en: "Employers with international teams", fr: "Employeurs avec des équipes internationales", it: "Datori di lavoro con squadre internazionali", rm: "Patruns cun squadras internaziunalas", ru: "Работодатели с международными командами" },
    moment: {
      de: "Die Sitzung läuft auf Englisch. Sobald sie informell wird, kippt sie in den Dialekt — und informell ist der Moment, in dem entschieden wird.",
      en: "The meeting runs in English. The moment it turns informal it switches to dialect — and informal is when things get decided.",
      fr: "La séance se tient en anglais. Dès qu’elle devient informelle, on passe au dialecte — et c’est là que les choses se décident.",
      it: "La riunione si tiene in inglese. Appena diventa informale passa al dialetto — ed è lì che si decidono le cose.",
      rm: "La seduta è en englais. Apaina ch’ella daventa informala, passa ella en dialect — e gist lura vegnan las chaussas decididas.",
      ru: "Совещание идёт на английском. Как только оно становится неформальным, переходят на диалект — а именно тогда всё и решается.",
    },
    stake: {
      de: "Wer den Teil nicht hört, sitzt dabei und ist nicht dabei. Das ist eine Frage von Beförderung und Verbleib, nicht von Wohlbefinden.",
      en: "Somebody who cannot follow that part is present without taking part. That is a question of promotion and retention, not of wellbeing.",
      fr: "Qui ne peut pas suivre cette partie est présent sans participer. C’est une question de promotion et de fidélisation, pas de bien-être.",
      it: "Chi non riesce a seguire quella parte è presente senza partecipare. È una questione di promozione e di fedeltà, non di benessere.",
      rm: "Tgi che na po betg suandar quella part è preschent senza participar. Quai è ina dumonda da promoziun e da fidaivladad, betg da bainstar.",
      ru: "Кто не может следить за этой частью, присутствует, но не участвует. Это вопрос повышения и удержания сотрудников, а не самочувствия.",
    },
    offer: {
      de: "Verstehen, ohne dass der Raum auf Hochdeutsch wechseln muss. Genau diese Rücksicht nimmt Ihre Leute sonst aus dem Gespräch. Dieselben Büro-Situationen gibt es auch auf Hochdeutsch, Französisch, Italienisch und Englisch.",
      en: "Understanding without the room having to switch to Standard German — the courtesy that otherwise takes your people out of the conversation. The same office situations are there in Standard German, French, Italian and English too.",
      fr: "Comprendre sans que la salle doive passer à l’allemand standard — la politesse qui, sinon, sort vos collaborateurs de la conversation. Les mêmes situations de bureau existent aussi en allemand standard, en français, en italien et en anglais.",
      it: "Capire senza che la stanza debba passare al tedesco standard — la cortesia che altrimenti toglie le vostre persone dalla conversazione. Le stesse situazioni d’ufficio ci sono anche in tedesco standard, francese, italiano e inglese.",
      rm: "Chapir senza che la stanza stoppia passar al tudestg da standard — la curtaschia che prenda uschiglio Vossa glieud or da la conversaziun. Las medemas situaziuns da biro datti era en tudestg da standard, franzos, talian ed englais.",
      ru: "Понимать, не заставляя всех переходить на литературный немецкий, — вежливость, из-за которой ваши люди иначе выпадают из разговора. Те же офисные ситуации есть и на литературном немецком, французском, итальянском и английском.",
    },
    unknown: {
      de: "Ob das HR kauft oder ein Team. Wir haben beides noch nie gefragt.",
      en: "Whether HR buys this or a team does. We have never asked either.",
      fr: "Si ce sont les RH qui l’achètent ou une équipe. Nous ne l’avons jamais demandé non plus.",
      it: "Se a comprarla è il personale o una squadra. Non l’abbiamo mai chiesto neanche noi.",
      rm: "Sche quai cumpra il persunal u ina squadra. Nus n’avain mai dumandà era quai.",
      ru: "Кто это покупает — отдел кадров или команда. Мы и этого ещё не спрашивали.",
    },
    // Its own four first (`gsw-zh-work.ts`), then what it shares with everyday life.
    industries: ["office"],
    scenes: ["team-meeting", "coffee-break", "office-phone", "review-talk", "at-work", "small-talk", "apero", "indirect-no", "restaurant"],
    courseScenes: { "it-ch": ["team-meeting", "coffee-break", "office-phone", "at-work"], "de-ch": ["team-meeting", "coffee-break", "office-phone", "review-talk", "first-workday", "email-to-manager", "job-interview"], "fr-ch": ["team-meeting", "coffee-break", "office-phone", "review-talk", "at-work"], en: ["team-meeting", "video-call", "coffee-break", "office-phone", "review-talk", "at-work", "job-interview"] },
    pilot: {
      de: "Ein Team, vier Wochen, kostenlos. Danach fragen wir die Leute, ob sie vom informellen Teil mehr mitbekommen, und Sie, ob es sich im Team bemerkbar macht.",
      en: "One team, four weeks, free. Afterwards we ask your people whether they follow more of the informal part, and you whether the team notices.",
      fr: "Une équipe, quatre semaines, gratuit. Ensuite nous demandons à vos collaborateurs s’ils suivent mieux la partie informelle, et à vous si l’équipe le remarque.",
      it: "Una squadra, quattro settimane, gratis. Poi chiediamo alle vostre persone se seguono di più la parte informale, e a voi se la squadra lo nota.",
      rm: "Ina squadra, quatter emnas, gratuit. Suenter dumandain nus Vossa glieud sch’ella suonda meglier la part informala, e Vus sche la squadra remartga quai.",
      ru: "Одна команда, четыре недели, бесплатно. Потом мы спрашиваем сотрудников, стали ли они лучше понимать неформальную часть, и вас — заметно ли это в команде.",
    },
  },
];

/** An industry's name in the languages of these pages, which read Standard German where the site reads the dialect. */
const industryName = (id: IndustryId): Copy => {
  const n = INDUSTRY_NAMES[id];
  return { de: n.de.name, en: n.en.name, fr: n.fr.name, it: n.it.name, rm: n.rm.name, ru: n.ru.name };
};

/** The kinds of organisation this began with, then every industry with an offer of its own. */
export const SECTORS: readonly Sector[] = [
  ...FOUNDING,
  ...INDUSTRY_OFFERS.map(({ id, moment, stake, offer, unknown, pilot }): Sector => ({ id, name: industryName(id), moment, stake, offer, unknown, pilot, scenes: [], industries: [id], courseScenes: {} })),
];

/**
 * The two languages of the documents that are still written twice only: the
 * white paper, the roadmap, the change log, help. NOT the organisation pages,
 * which are in every language of the site (`OrgLocale`).
 */
export type SectorLocale = "de" | "en";

/**
 * Which of the two to show a reader of such a document.
 *
 * German for the German-speaking locales including the dialect one, English for
 * everyone else.
 */
export function sectorLocale(locale: string): SectorLocale {
  return locale === "de" || locale === "gsw" ? "de" : "en";
}

/**
 * What this page must never say, kept as data so a test can enforce it.
 *
 * Sales copy is where "nothing untrue" is hardest to hold — every one of these
 * is a phrase that would write itself into a B2B page and every one would be
 * false today.
 */
/**
 * What actually happens if somebody writes, in the order it happens.
 *
 * THE PAGE'S REAL DEFECT WAS NOT LENGTH. It described six problems well and
 * then offered one mail link at the bottom of all six — which asks a reader to
 * commit to an unknown process at an unknown price by composing an email from
 * nothing. "Not helpful or actionable" was the verdict, and the second half
 * was the sharper one.
 *
 * Somebody deciding whether to start a conversation is really asking three
 * things: what do I have to do, what does it cost me, and what do I get. A
 * product with no customers can still answer all three honestly. So these say
 * exactly what the next three steps are, including that the first two are free
 * and that nobody signs anything.
 *
 * IN `Copy`, GERMAN AND ENGLISH ONLY, for the same reason as the sectors: the
 * reader is a Swiss institution, and seven machine-checked translations of an
 * unreviewed commitment would be six liabilities. See `sectorLocale`.
 *
 * NOTHING HERE IS A CLAIM ABOUT THE PAST. Every line describes what we would
 * do, which is the only tense available to a product in this position, and
 * `FORBIDDEN_CLAIMS` applies to every word of it.
 */
export const HOW_IT_STARTS: readonly { step: Copy; detail: Copy }[] = [
  {
    step: { de: "Sie fragen an und bestätigen Ihre Adresse", en: "You ask, and confirm your address", fr: "Vous demandez et confirmez votre adresse", it: "Fate la richiesta e confermate il vostro indirizzo", rm: "Vus dumandais e confermais Vossa adressa", ru: "Вы оставляете заявку и подтверждаете адрес" },
    detail: {
      de: "Kein Verkaufsgespräch. Mit einer Arbeitsadresse öffnet der Link in der E-Mail gleich die Seite für Ihr Team, bis zu zwölf Personen. Für mehr, oder wenn Sie zuerst reden möchten, schreiben Sie uns.",
      en: "No sales call. With a work address, the link in the email opens your team's page right away, for up to twelve people. For more, or if you would like to talk first, write to us.",
      fr: "Pas d’appel commercial. Avec une adresse professionnelle, le lien reçu par e-mail ouvre tout de suite la page de votre équipe, pour douze personnes au plus. Pour davantage, ou pour en parler d’abord, écrivez-nous.",
      it: "Nessuna telefonata commerciale. Con un indirizzo di lavoro, il link nell’e-mail apre subito la pagina della vostra squadra, per dodici persone al massimo. Per di più, o se volete prima parlarne, scriveteci.",
      rm: "Nagin clom da vendita. Cun in’adressa da lavur avra il link en l’e-mail immediat la pagina da Vossa squadra, per fin a dudesch persunas. Per dapli, u sche Vus vulais discurrer avant, scrivai a nus.",
      ru: "Без звонков продавцов. С рабочим адресом ссылка из письма сразу открывает страницу вашей команды — до двенадцати человек. Если нужно больше или хотите сначала поговорить, напишите нам.",
    },
  },
  {
    step: { de: "Sie bekommen einen Zugang, Ihre Leute einen Link", en: "You get an account, your people a link", fr: "Vous recevez un compte, vos collaborateurs un lien", it: "Ricevete un account, le vostre persone un link", rm: "Vus survegnis in conto, Vossa glieud in link", ru: "Вы получаете аккаунт, ваши сотрудники — ссылку" },
    detail: {
      de: "Eine Seite für Sie, mit Plätzen, Teams und Teilnahme, und ein Beitrittslink für Ihre Leute: auf dem eigenen Handy, im Browser, ohne Firmen-E-Mail. Vier Wochen, kostenlos, bevor irgendjemand über Geld redet.",
      en: "A page for you, with seats, teams and who takes part, and a join link for your people: on their own phone, in the browser, no work email needed. Four weeks, free, before anybody talks about money.",
      fr: "Une page pour vous, avec les places, les équipes et les participants, et un lien pour vos collaborateurs : sur leur téléphone, dans le navigateur, sans adresse professionnelle. Quatre semaines gratuites avant de parler d’argent.",
      it: "Una pagina per voi, con posti, squadre e partecipanti, e un link per le vostre persone: sul loro telefono, nel browser, senza e-mail di lavoro. Quattro settimane gratis, prima che si parli di soldi.",
      rm: "Ina pagina per Vus, cun plazzas, squadras e participants, ed in link per Vossa glieud: sin lur telefonin, en il navigatur, senza adressa da lavur. Quatter emnas gratuit, avant che insatgi discurra da daners.",
      ru: "Страница для вас — с местами, командами и участниками — и ссылка для сотрудников: на их телефоне, в браузере, без рабочей почты. Четыре недели бесплатно, прежде чем кто-то заговорит о деньгах.",
    },
  },
  {
    step: { de: "Wir bauen Ihre Szenen — oder sagen ab", en: "We build your scenes — or say no", fr: "Nous écrivons vos scènes — ou nous disons non", it: "Scriviamo le vostre scene — o diciamo di no", rm: "Nus scrivain Vossas scenas — u schain na", ru: "Мы пишем ваши сцены — или говорим «нет»" },
    detail: {
      de: "Wenn es taugt, schreiben wir die Sätze für Ihren Betrieb, geprüft auf Zürcher Formen wie alle anderen, und Ihr Team übt sie wie jede andere Situation. Sie stehen dann allen Lernenden offen; Namen und Vertrauliches kommen nicht hinein. Wenn nicht, sagen wir das. Preise stehen hier keine, weil wir noch nie einen verlangt haben — eine erfundene Zahl wäre schlechter als gar keine.",
      en: "If it holds up, we write the lines for your setting, checked for Zurich forms like every other, and your team practices them like any other situation. They are then open to every learner; no names and nothing confidential go into them. If it does not, we say so. There are no prices here because we have never charged one — an invented number would be worse than none.",
      fr: "Si cela tient la route, nous écrivons les phrases pour votre cadre, vérifiées sur les formes zurichoises comme toutes les autres, et votre équipe les travaille comme n’importe quelle situation. Elles sont ensuite ouvertes à tous les apprenants ; aucun nom ni rien de confidentiel n’y entre. Sinon, nous le disons. Il n’y a pas de prix ici parce que nous n’en avons jamais facturé — un chiffre inventé serait pire que rien.",
      it: "Se regge, scriviamo le frasi per il vostro contesto, controllate sulle forme zurighesi come tutte le altre, e la vostra squadra le esercita come qualsiasi situazione. Poi sono aperte a tutti quelli che imparano; non vi entrano nomi né nulla di confidenziale. Se non regge, lo diciamo. Qui non ci sono prezzi perché non ne abbiamo mai fatto pagare uno — una cifra inventata sarebbe peggio di nessuna.",
      rm: "Sche quai tegna, scrivain nus las frasas per Voss ambient, controlladas sin furmas da Turitg sco tuttas, e Vossa squadra las exercitescha sco mintga autra situaziun. Lura èn ellas avertas a tuts che emprendan; nagins nums e nagut confidenzial na vegn en. Uschiglio schain nus quai. Qua n’èn nagins pretschs, perquai che nus n’avain mai fatg pajar in — ina cifra inventada fiss pli nauscha che nagina.",
      ru: "Если всё складывается, мы пишем фразы для вашей обстановки, проверенные на цюрихские формы, как и все остальные, и команда тренирует их как любую ситуацию. Потом они открыты всем учащимся; в них нет имён и ничего конфиденциального. Если не складывается, мы так и говорим. Цен здесь нет, потому что мы ещё никому их не выставляли: выдуманная цифра хуже, чем никакой.",
    },
  },
];

/** The sector with a sheet to print for the management (`config/brief.ts`). */
export const BRIEF_SECTOR = "care";

/**
 * What Heidi is NOT for, said on the page that addresses care homes and
 * hospitals.
 *
 * The page describes a ward round and a handover, and invites a manager to
 * let staff "work with it for a week". Read together that suggests Heidi sits
 * next to the bed. It does not, and its data handling could not carry it
 * there: every chat message is answered by a company in the United States,
 * each under that company's own terms
 * (`privacy.ts`, the privacy page). So the page says where the line is, in
 * the same place it makes the offer.
 */
export const DATA_BOUNDARY: { title: Copy; body: Copy; link: Copy } = {
  title: { de: "Wofür Heidi nicht da ist", en: "What Heidi is not for", fr: `Ce que ${ASSISTANT_NAME} n’est pas`, it: `A cosa ${ASSISTANT_NAME} non serve`, rm: `Per tge che ${ASSISTANT_NAME} n’è betg`, ru: `Для чего ${ASSISTANT_NAME} не предназначен` },
  body: {
    de: "Heidi ist zum Üben da und zum Verstehen, abseits von Bewohnerinnen, Bewohnern, Patientinnen und Patienten. Sie ist kein Werkzeug für die Pflege oder die Behandlung, übersetzt keine Gespräche am Bett und ersetzt keine Dolmetscherin. Geben Sie keine Namen, keine Gesundheitsangaben und nichts ein, womit sich eine Person erkennen lässt: Die Antworten im Chat kommen von Unternehmen in den USA, die sie nach ihren eigenen Nutzungsbedingungen bearbeiten.",
    en: "Heidi is for practicing and for understanding, away from residents and patients. It is not a tool for care or treatment, does not interpret conversations at the bedside and does not replace an interpreter. Do not enter names, health details or anything that identifies a person: chat answers come from companies in the United States, which process them under their own terms of service.",
    fr: `${ASSISTANT_NAME} sert à s’entraîner et à comprendre, à l’écart des résidents et des patients. Ce n’est pas un outil de soins ou de traitement, il n’interprète pas les conversations au chevet et ne remplace pas un interprète. N’y saisissez ni noms, ni données de santé, ni rien qui identifie une personne : les réponses du chat viennent d’entreprises aux États-Unis, qui les traitent selon leurs propres conditions d’utilisation.`,
    it: `${ASSISTANT_NAME} serve a esercitarsi e a capire, lontano da residenti e pazienti. Non è uno strumento di cura o di terapia, non interpreta le conversazioni al letto e non sostituisce un interprete. Non inserite nomi, dati sanitari o qualsiasi cosa identifichi una persona: le risposte della chat vengono da aziende negli Stati Uniti, che le trattano secondo le proprie condizioni d’uso.`,
    rm: `${ASSISTANT_NAME} è per exercitar e per chapir, davent da las persunas ch’abitan en chasa e da las pazientas ed ils pazients. I n’è nagin instrument per la tgira u il tractament, na translatescha betg discurs sper il letg e na substituescha nagin interpret. Na scrivai betg nums, datas da sanadad u insatge che identifitgescha ina persuna: las respostas dal chat vegnan da firmas en ils Stadis Unids che las elavuran tenor lur atgnas cundiziuns.`,
    ru: `${ASSISTANT_NAME} нужен для тренировки и понимания, вдали от жильцов и пациентов. Это не инструмент ухода или лечения, он не переводит разговоры у постели и не заменяет переводчика. Не вводите имена, данные о здоровье и ничего, что позволяет узнать человека: на сообщения в чате отвечают компании в США, которые обрабатывают их по своим условиям использования.`,
  },
  link: { de: "Was mit Ihren Worten geschieht", en: "What happens to your words", fr: "Ce que deviennent vos mots", it: "Che cosa succede alle vostre parole", rm: "Tge che succeda cun Voss pleds", ru: "Что происходит с вашими словами" },
};

export const FORBIDDEN_CLAIMS: readonly string[] = [
  "our customers",
  "unsere Kunden",
  "case study",
  "Fallstudie",
  "trusted by",
  "vertrauen auf",
  "proven",
  "bewährt",
  // A bank has clients of its own, and its page may say so.
  "our clients",
  "Referenzen",
];

/**
 * The words of a sector page (`/organisations/<sector>`), in the two
 * languages the sector argument is written in. Here and not in the seven
 * dictionaries for the reason at the top of this file.
 */
/**
 * What a home's director asks before saying yes, answered where they read it.
 * Every answer is a fact held elsewhere in the code, cited beside it, so the
 * page cannot promise more than the product does:
 *
 * - hosting: `HOSTING` in privacy.ts (read from the machine: Hetzner fsn1);
 * - the chat's vendors and where they are: `VENDOR_PLACES`;
 * - what a manager sees: the team share (`groups.shareBody`): situations,
 *   never sentences or mistakes, and only after the person turns it on;
 * - time: «Etwa fünf Minuten» for a team's first situation (`groups.startLead`);
 * - who: the Impressum (bitbaum, not a registered company, source open);
 * - price: none is set, so none is shown; the pilot is free (every `pilot`).
 */
export const DECISION_FAQ: readonly { q: Copy; a: Copy }[] = [
  {
    q: { de: "Was kostet es?", en: "What does it cost?", fr: "Combien ça coûte ?", it: "Quanto costa?", rm: "Tge custa quai?", ru: "Сколько это стоит?" },
    a: {
      de: "Der Pilot kostet nichts. Danach vereinbaren wir den Preis pro Platz direkt mit Ihnen. Wer geht, gibt seinen Platz frei, und eine neue Person tritt über denselben Link bei. Einen Listenpreis nennen wir erst, wenn ihn jemand bezahlt hat.",
      en: "The pilot costs nothing. After it we agree a price per seat with you directly. Whoever leaves frees their seat, and a new person joins by the same link. We will publish a list price once someone has paid it.",
      fr: "Le pilote ne coûte rien. Ensuite, nous convenons directement avec vous d’un prix par place. Qui s’en va libère sa place, et une nouvelle personne rejoint par le même lien. Nous publierons un prix catalogue quand quelqu’un l’aura payé.",
      it: "Il progetto pilota non costa nulla. Dopo concordiamo direttamente con voi un prezzo per posto. Chi se ne va libera il suo posto, e una persona nuova entra con lo stesso link. Pubblicheremo un prezzo di listino quando qualcuno l’avrà pagato.",
      rm: "Il pilot na custa nagut. Suenter fixain nus directamain cun Vus in pretsch per plazza. Tgi che va, libra sia plazza, ed ina persuna nova entra cun il medem link. In pretsch da glista publitgain nus cur che insatgi l’ha pajà.",
      ru: "Пилот ничего не стоит. После него мы напрямую договариваемся с вами о цене за место. Кто уходит, освобождает место, и новый человек присоединяется по той же ссылке. Прейскурант мы опубликуем, когда кто-нибудь по нему заплатит.",
    },
  },
  {
    q: { de: "Welche Sprachen gibt es?", en: "Which languages are there?", fr: "Quelles langues y a-t-il ?", it: "Quali lingue ci sono?", rm: "Tge linguas datti?", ru: "Какие есть языки?" },
    a: {
      de: "Welche heute offen sind und was jede für Ihren Bereich enthält, steht auf der Seite Ihres Bereichs. Sie können Ihrem Team mehrere geben: zum Beispiel zuerst Hochdeutsch und danach Zürichdeutsch. Jede Person lernt in ihrem eigenen Tempo.",
      en: "Your sector's page lists the ones open today and what each holds for your sector. You can give your team more than one: Standard German first and Zurich German after it, for example. Each person learns at their own pace.",
      fr: "La page de votre secteur indique celles qui sont ouvertes aujourd’hui et ce que chacune contient pour votre secteur. Vous pouvez en donner plusieurs à votre équipe : d’abord l’allemand standard, puis le zurichois, par exemple. Chaque personne avance à son rythme.",
      it: "La pagina del vostro settore elenca quelle aperte oggi e che cosa ciascuna contiene per il vostro settore. Potete darne più di una alla vostra squadra: per esempio prima il tedesco standard e poi lo zurighese. Ognuno procede al proprio ritmo.",
      rm: "La pagina da Voss sectur inditgescha quellas ch’èn avertas oz e tge che mintgina cuntegna per Voss sectur. Vus pudais dar a Vossa squadra pli che ina: per exempel l’emprim il tudestg da standard e lura il tudestg da Turitg. Mintgin emprenda en ses tempo.",
      ru: "На странице вашей отрасли перечислены открытые сегодня языки и то, что каждый из них содержит для вас. Команде можно дать несколько: например, сначала литературный немецкий, а потом цюрихский. Каждый учится в своём темпе.",
    },
  },
  {
    q: { de: "Wie viel Zeit braucht es?", en: "How much time does it take?", fr: "Combien de temps faut-il ?", it: "Quanto tempo ci vuole?", rm: "Quant temp dovri?", ru: "Сколько времени это занимает?" },
    a: {
      de: "Eine Situation dauert etwa fünf Minuten, auf dem eigenen Handy, im Browser, ohne App aus einem Store. Wann und wie oft, entscheiden Ihre Leute; es gibt keinen Kurstermin, den eine Schicht verschieben müsste.",
      en: "One situation takes about five minutes, on their own phone, in the browser, with no app to install. When and how often is up to your people; there is no class a shift has to move for.",
      fr: "Une situation prend environ cinq minutes, sur le téléphone de chacun, dans le navigateur, sans application à installer. Quand et à quelle fréquence, vos collaborateurs en décident ; il n’y a pas de cours pour lequel un horaire doit bouger.",
      it: "Una situazione richiede circa cinque minuti, sul proprio telefono, nel browser, senza installare un’app. Quando e quanto spesso lo decidono le vostre persone; non c’è un corso per cui spostare un turno.",
      rm: "Ina situaziun dovra circa tschintg minutas, sin l’agen telefonin, en il navigatur, senza installar in’app. Cura e quant savens decida Vossa glieud; i na dat nagin curs per il qual in turnus sto vegnir spustà.",
      ru: "Одна ситуация занимает около пяти минут, на своём телефоне, в браузере, без установки приложения. Когда и как часто — решают ваши сотрудники; нет занятий, ради которых пришлось бы менять смену.",
    },
  },
  {
    q: { de: "Was sehe ich als Leitung?", en: "What do I see as a manager?", fr: "Que vois-je en tant que responsable ?", it: "Che cosa vedo come responsabile?", rm: "Tge ves jau sco responsabla u responsabel?", ru: "Что видит руководитель?" },
    a: {
      de: "Wer beigetreten ist und wer die Prüfung vorher und nachher gemacht hat. Ergebnisse nur als Durchschnitt, erst ab drei Personen. Wie weit jemand in den Situationen ist, nur wenn die Person es selbst freigibt, und nie, welche Sätze sie geübt oder was sie falsch gemacht hat. Wer eine Situation beherrscht, bekommt einen Nachweis, den Sie über einen Link prüfen können.",
      en: "Who has joined and who has taken the check before and after. Results only as an average, and only from three people. How far someone has got in the situations only once they choose to show it, and never which lines they practiced or what they got wrong. Whoever masters a situation gets a certificate you can check by its link.",
      fr: "Qui a rejoint et qui a fait le test avant et après. Les résultats seulement en moyenne, et à partir de trois personnes. L’avancement de quelqu’un dans les situations seulement s’il choisit de le montrer, et jamais les phrases travaillées ni les erreurs. Qui maîtrise une situation reçoit une attestation que vous pouvez vérifier par son lien.",
      it: "Chi ha aderito e chi ha fatto il test prima e dopo. I risultati solo come media, e solo da tre persone in su. A che punto è qualcuno nelle situazioni solo se sceglie di mostrarlo, e mai quali frasi ha esercitato o che cosa ha sbagliato. Chi padroneggia una situazione riceve un attestato che potete verificare con il suo link.",
      rm: "Tgi ch’è entrà e tgi ch’ha fatg il test avant e suenter. Ils resultats mo sco media e pir a partir da trais persunas. Quant lunsch insatgi è en las situaziuns mo sch’el u ella decida da mussar quai, e mai tge frasas ch’el ha exercità u tge ch’el ha fatg sbagl. Tgi che domineschesch ina situaziun survegn in attest che Vus pudais controllar cun ses link.",
      ru: "Кто присоединился и кто прошёл проверку до и после. Результаты только в среднем и только от трёх человек. Насколько человек продвинулся в ситуациях — только если он сам это покажет, и никогда — какие фразы он тренировал и в чём ошибался. Освоивший ситуацию получает подтверждение, которое можно проверить по ссылке.",
    },
  },
  {
    q: { de: "Wo liegen die Daten?", en: "Where is the data?", fr: "Où sont les données ?", it: "Dove stanno i dati?", rm: "Nua èn las datas?", ru: "Где хранятся данные?" },
    a: {
      de: "Unser Server steht bei Hetzner in Falkenstein, in Deutschland — nicht in der Schweiz. Was jemand in den Chat schreibt, beantworten Anbieter in den USA nach ihren eigenen Nutzungsbedingungen. Deshalb gehören keine Namen und keine Gesundheitsangaben hinein; geübt wird mit unseren Sätzen, nicht mit Ihren Fällen.",
      en: "Our server is at Hetzner in Falkenstein, Germany — not in Switzerland. What someone types into the chat is answered by vendors in the US under their own terms of service. So no names and no health details go in; practice uses our lines, not your cases.",
      fr: "Notre serveur est chez Hetzner à Falkenstein, en Allemagne — pas en Suisse. Ce qu’on écrit dans le chat reçoit la réponse de prestataires aux États-Unis, selon leurs propres conditions. N’y mettez donc ni noms ni données de santé ; l’entraînement utilise nos phrases, pas vos cas.",
      it: "Il nostro server è da Hetzner a Falkenstein, in Germania — non in Svizzera. A quello che si scrive nella chat rispondono fornitori negli Stati Uniti, secondo le loro condizioni. Perciò niente nomi né dati sanitari; l’esercizio usa le nostre frasi, non i vostri casi.",
      rm: "Noss server è tar Hetzner a Falkenstein en Germania — betg en Svizra. Sin quai che vegn scrit en il chat respundan furniturs en ils Stadis Unids tenor lur cundiziuns. Perquai nagins nums e naginas datas da sanadad; l’exercizi dovra nossas frasas, betg Voss cas.",
      ru: "Наш сервер стоит у Hetzner в Фалькенштейне, в Германии — не в Швейцарии. На то, что пишут в чат, отвечают поставщики в США по своим условиям. Поэтому никаких имён и данных о здоровье; тренировка идёт на наших фразах, а не на ваших случаях.",
    },
  },
  {
    q: { de: "Wer steht dahinter?", en: "Who is behind it?", fr: "Qui est derrière ?", it: "Chi c’è dietro?", rm: "Tgi stat davos?", ru: "Кто за этим стоит?" },
    a: {
      de: "Heidi ist ein Projekt von bitbaum, kein eingetragenes Unternehmen. Der Quelltext ist offen, jede Änderung ist öffentlich nachlesbar, und auf Ihre Anfrage antwortet ein Mensch, nicht ein Verkaufsteam.",
      en: "Heidi is a project of bitbaum, not a registered company. The source is open, every change can be read in public, and a person answers your request, not a sales team.",
      fr: `${ASSISTANT_NAME} est un projet de bitbaum, pas une société inscrite. Le code est ouvert, chaque changement peut être lu en public, et c’est une personne qui répond à votre demande, pas une équipe de vente.`,
      it: `${ASSISTANT_NAME} è un progetto di bitbaum, non una società iscritta. Il codice è aperto, ogni modifica si può leggere pubblicamente, e alla vostra richiesta risponde una persona, non un reparto vendite.`,
      rm: `${ASSISTANT_NAME} è in project da bitbaum, betg ina firma inscritta. Il code è avert, mintga midada sa po leger publicamain, ed a Vossa dumonda respunda ina persuna, betg in team da vendita.`,
      ru: `${ASSISTANT_NAME} — проект bitbaum, не зарегистрированная компания. Исходный код открыт, каждое изменение можно прочитать, а на вашу заявку отвечает человек, а не отдел продаж.`,
    },
  },
  {
    q: { de: "Und wenn es nichts bringt?", en: "And if it does not help?", fr: "Et si ça n’aide pas ?", it: "E se non serve?", rm: "E sche quai na gida betg?", ru: "А если это не поможет?" },
    a: {
      de: "Dann sagen wir das am Ende des Piloten, und Sie haben nichts bezahlt. Wir fragen Ihre Leute, ob es im Alltag geholfen hat, und zeigen Ihnen die Antworten.",
      en: "Then we say so at the end of the pilot, and you have paid nothing. We ask your people whether it helped at work and show you the answers.",
      fr: "Alors nous le disons à la fin du pilote, et vous n’avez rien payé. Nous demandons à vos collaborateurs si cela a aidé au travail et nous vous montrons les réponses.",
      it: "Allora lo diciamo alla fine del progetto pilota, e non avrete pagato nulla. Chiediamo alle vostre persone se ha aiutato al lavoro e vi mostriamo le risposte.",
      rm: "Lura schain nus quai a la fin dal pilot, e Vus n’avais pajà nagut. Nus dumandain Vossa glieud sche quai ha gidà a la lavur e mussain a Vus las respostas.",
      ru: "Тогда мы так и скажем в конце пилота, а вы ничего не заплатите. Мы спрашиваем ваших сотрудников, помогло ли это в работе, и показываем вам ответы.",
    },
  },
];

export const SECTOR_PAGE = {
  // The languages this sector can train in, each with what it has (`domain/orgs/sector-courses.ts`).
  coursesTitle: { de: "In welcher Sprache?", en: "In which language?", fr: "Dans quelle langue ?", it: "In quale lingua?", rm: "En tge lingua?", ru: "На каком языке?" },
  coursesLead: {
    de: "Sie wählen, was Ihr Team braucht, auch mehrere. Öffnen Sie eine Situation und urteilen Sie selbst.",
    en: "You choose what your team needs, and it can be more than one. Open a situation and judge for yourself.",
    fr: "Vous choisissez ce dont votre équipe a besoin, et ce peut être plusieurs. Ouvrez une situation et jugez vous-même.",
    it: "Scegliete di che cosa ha bisogno la vostra squadra, anche più di una. Aprite una situazione e giudicate voi.",
    rm: "Vus tschernis tge che Vossa squadra dovra, era pli che ina. Avrì ina situaziun e giuditgai sez.",
    ru: "Вы выбираете, что нужно вашей команде, и это может быть не один язык. Откройте ситуацию и оцените сами.",
  },
  courseSibling: { de: "Für Leute, die schon Deutsch können und die Mundart verstehen wollen.", en: "For people who already have German and want to follow the dialect.", fr: "Pour les personnes qui ont déjà l’allemand et veulent suivre le dialecte.", it: "Per chi sa già il tedesco e vuole seguire il dialetto.", rm: "Per persunas che san gia tudestg e vulan suandar il dialect.", ru: "Для тех, кто уже знает немецкий и хочет понимать диалект." },
  courseZero: { de: "Von Anfang an, ohne Vorkenntnisse.", en: "From the very beginning, no knowledge needed.", fr: "Depuis le tout début, sans connaissances préalables.", it: "Fin dall’inizio, senza conoscenze preliminari.", rm: "Dal tuttafatg nov, senza enconuschientschas.", ru: "С самого начала, без каких-либо знаний." },
  // The languages are read from the course (`course/explained.ts`), never typed here.
  courseExplained: { de: "Erklärt auf {languages}.", en: "Explained in {languages}.", fr: "Explications en {languages}.", it: "Spiegazioni in {languages}.", rm: "Explitgà en {languages}.", ru: "Объяснения на языках: {languages}." },
  courseCheck: { de: "Test vorher und nachher", en: "check before and after", fr: "test avant et après", it: "test prima e dopo", rm: "test avant e suenter", ru: "проверка до и после" },
  videoTitle: { de: "So sieht es auf dem Handy aus", en: "What it looks like on a phone", fr: "Ce que cela donne sur un téléphone", it: "Come si presenta sul telefono", rm: "Co che quai vesa or sin il telefonin", ru: "Как это выглядит на телефоне" },
  decisionTitle: { de: "Was eine Leitung wissen will", en: "What a manager wants to know", fr: "Ce qu’une direction veut savoir", it: "Che cosa vuole sapere una direzione", rm: "Tge ch’ina direcziun vul savair", ru: "Что хочет знать руководитель" },
  back: { de: "Alle Bereiche", en: "All sectors", fr: "Tous les secteurs", it: "Tutti i settori", rm: "Tut ils secturs", ru: "Все отрасли" },
  // The module (`domain/situations/module.ts`): what the people learn, and how far it has come.
  moduleTitle: { de: "Das Modul", en: "The module", fr: "Le module", it: "Il modulo", rm: "Il modul", ru: "Модуль" },
  // The hub (`/organisations`): the choice first, then how an organisation works with Heidi.
  chooseTitle: { de: "Welcher Bereich ist Ihrer?", en: "Which sector is yours?", fr: "Quel est votre secteur ?", it: "Qual è il vostro settore?", rm: "Tge è Voss sectur?", ru: "Какая у вас отрасль?" },
  /** Under the list: any job, from its description (`lib/domain/made/`). */
  missingTitle: { de: "Ihr Beruf ist nicht dabei?", en: "Is your line of work missing?", fr: "Votre métier n’y est pas ?", it: "La vostra professione non c’è?", rm: "Vossa professiun n’è betg qua?", ru: "Вашей профессии здесь нет?" },
  missingBody: { de: "Fügen Sie eine Stellenbeschreibung ein, und Sie sehen in etwa einer halben Minute, welchen Lernweg jemand für genau diese Stelle bekommt: mit Gesprächen aus dieser Arbeit, auf dem Niveau der Person.", en: "Paste a job description, and in about half a minute you see the learning path somebody gets for exactly that job: with conversations from that work, at the person’s level.", fr: "Collez une description de poste : en une demi-minute environ, vous voyez le parcours que quelqu’un reçoit pour ce poste précis, avec des conversations tirées de ce travail, au niveau de la personne.", it: "Incollate la descrizione di un posto: in circa mezzo minuto vedete il percorso che una persona riceve proprio per quel posto, con conversazioni di quel lavoro, al suo livello.", rm: "Encollai ina descripziun d’ina plazza, ed en circa ina mesa minuta vesais Vus la via ch’insatgi survegn per exact questa plazza: cun discurs da questa lavur, sin il nivel da la persuna.", ru: "Вставьте описание вакансии, и примерно через полминуты вы увидите, какой учебный путь получит человек именно для этой работы: с разговорами из неё, на его уровне." },
  missingLink: { de: "Mit einer Stelle ausprobieren", en: "Try it with a job", fr: "Essayer avec un poste", it: "Provare con un posto", rm: "Empruvar cun ina plazza", ru: "Попробовать с вакансией" },
  chooseLead: {
    de: "Jeder Bereich hat sein Modul: die Situationen, die Ihre Leute treffen, die Sätze, die sie hören, und die Wörter darin.",
    en: "Each sector has its module: the situations your people meet, the lines they hear, and the words in them.",
    fr: "Chaque secteur a son module : les situations que vivent vos collaborateurs, les phrases qu’ils entendent et les mots qu’elles contiennent.",
    it: "Ogni settore ha il suo modulo: le situazioni che vivono le vostre persone, le frasi che sentono e le parole che contengono.",
    rm: "Mintga sectur ha ses modul: las situaziuns da Vossa glieud, las frasas ch’ella auda ed ils pleds en ellas.",
    ru: "У каждой отрасли свой модуль: ситуации ваших сотрудников, фразы, которые они слышат, и слова из них.",
  },
  howTitle: { de: "So arbeiten Sie mit Heidi", en: "How you work with Heidi", fr: `Comment vous travaillez avec ${ASSISTANT_NAME}`, it: `Come lavorate con ${ASSISTANT_NAME}`, rm: `Co che Vus lavurais cun ${ASSISTANT_NAME}`, ru: `Как вы работаете с ${ASSISTANT_NAME}` },
  /** How many languages a sector's situations are in: `{n}`. */
  glanceLanguages: { de: "in {n} Sprachen", en: "in {n} languages", fr: "en {n} langues", it: "in {n} lingue", rm: "en {n} linguas", ru: "языков: {n}" },
  glanceOwn: { de: "Eigenes Modul", en: "Own module", fr: "Module propre", it: "Modulo proprio", rm: "Agen modul", ru: "Свой модуль" },
  glanceShared: { de: "Mit Alltagssituationen", en: "With everyday situations", fr: "Avec des situations du quotidien", it: "Con situazioni di tutti i giorni", rm: "Cun situaziuns da mintgadi", ru: "С повседневными ситуациями" },
  moduleLead: {
    de: "Was Ihre Leute lernen: die Situationen, die Sätze, die sie hören, und die Wörter darin. Jeder Satz nennt, woher er kommt und ob ihn jemand gelesen hat, der die Sprache von Haus aus spricht.",
    en: "What your people learn: the situations, the lines they will hear, and the words in them. Every line says where it comes from and whether somebody who grew up with the language has read it.",
    fr: "Ce que vos collaborateurs apprennent : les situations, les phrases qu’ils entendront et les mots qu’elles contiennent. Chaque phrase dit d’où elle vient et si quelqu’un dont c’est la langue maternelle l’a relue.",
    it: "Che cosa imparano le vostre persone: le situazioni, le frasi che sentiranno e le parole che contengono. Ogni frase dice da dove viene e se l’ha riletta qualcuno che parla la lingua da sempre.",
    rm: "Tge che Vossa glieud emprenda: las situaziuns, las frasas ch’ella vegn ad udir ed ils pleds en ellas. Mintga frasa di danunder ch’ella vegn e sch’insatgi che discurra la lingua da chasa ennà l’ha relegida.",
    ru: "Что учат ваши сотрудники: ситуации, фразы, которые они услышат, и слова из них. У каждой фразы указано, откуда она и прочитал ли её носитель языка.",
  },
  statusSituations: { de: "Situationen", en: "Situations", fr: "Situations", it: "Situazioni", rm: "Situaziuns", ru: "Ситуации" },
  statusOwn: { de: "eigens für diesen Bereich", en: "written for this sector", fr: "écrites pour ce secteur", it: "scritte per questo settore", rm: "scrittas per quest sectur", ru: "написаны для этой отрасли" },
  /** In place of two equal figures, when every situation is the sector's own (`statusFigures`). */
  statusAllOwn: { de: "Situationen, alle eigens für diesen Bereich", en: "Situations, all written for this sector", fr: "Situations, toutes écrites pour ce secteur", it: "Situazioni, tutte scritte per questo settore", rm: "Situaziuns, tuttas scrittas per quest sectur", ru: "Ситуации, все написанные для этой отрасли" },
  statusLines: { de: "Sätze", en: "Lines", fr: "Phrases", it: "Frasi", rm: "Frasas", ru: "Фразы" },
  statusReviewed: { de: "von Muttersprachlern gelesen", en: "read by native speakers", fr: "relues par des locuteurs natifs", it: "rilette da madrelingua", rm: "relegidas da persunas da lingua materna", ru: "проверены носителями языка" },
  statusRecorded: { de: "von echten Stimmen aufgenommen", en: "recorded by real voices", fr: "enregistrées par de vraies voix", it: "registrate con voci vere", rm: "registradas cun vuschs veras", ru: "записаны настоящими голосами" },
  statusWords: { de: "Wörter darin", en: "words in them", fr: "mots qu’elles contiennent", it: "parole che contengono", rm: "pleds en ellas", ru: "слова из них" },
  /**
   * In place of two zeros. «0 von Muttersprachlern gelesen» as a big number
   * was the first hard figure a Heimleitung read, and it read as a verdict.
   * It is a step not yet taken, and the pilot is where it is taken, so the
   * page says that, in words, with the truth intact.
   */
  pilotBrings: {
    de: "Noch nicht gegengelesen und noch nicht aufgenommen. Das ist der erste Schritt eines Piloten: Wer bei Ihnen Zürichdeutsch spricht, liest die Sätze gegen, wir korrigieren, was nicht stimmt, und erst danach nehmen echte Stimmen sie auf — keine Maschine.",
    en: "Not yet read by native speakers and not yet recorded. That is the first step of a pilot: whoever speaks Zurich German at your place reads the lines, we correct what is wrong, and only then do real voices record them — not a machine.",
    fr: "Pas encore relues par des locuteurs natifs et pas encore enregistrées. C’est la première étape d’un pilote : qui parle zurichois chez vous relit les phrases, nous corrigeons ce qui est faux, et alors seulement de vraies voix les enregistrent — pas une machine.",
    it: "Non ancora rilette da madrelingua e non ancora registrate. È il primo passo di un progetto pilota: chi da voi parla zurighese rilegge le frasi, correggiamo ciò che è sbagliato, e solo allora voci vere le registrano — non una macchina.",
    rm: "Anc betg relegidas da persunas da lingua materna e anc betg registradas. Quai è l’emprim pass d’in pilot: tgi che discurra tudestg da Turitg tar Vus legia las frasas, nus curregin quai ch’è fallà, e pir lura las registreschan vuschs veras — betg ina maschina.",
    ru: "Ещё не проверены носителями и не записаны. Это первый шаг пилота: тот, кто у вас говорит на цюрихском, читает фразы, мы исправляем ошибки, и только потом их записывают живые голоса, а не машина.",
  },
  /** Some of the module is the sector's own, the rest from other areas: both counted (`{own}`, `{rest}`). */
  ownNext: {
    de: "{own} davon sind für diesen Bereich geschrieben; die anderen {rest} stammen aus anderen Bereichen und kommen bei Ihnen auch vor.",
    en: "{own} of these were written for this sector; the other {rest} come from other areas and happen at your place too.",
    fr: "{own} ont été écrites pour ce secteur ; les {rest} autres viennent d’autres domaines et arrivent chez vous aussi.",
    it: "{own} sono state scritte per questo settore; le altre {rest} vengono da altri ambiti e capitano anche da voi.",
    rm: "{own} da quellas èn scrittas per quest sectur; las autras {rest} vegnan d’auters champs e succedan era tar Vus.",
    ru: "{own} из них написаны для этой отрасли; остальные {rest} — из других областей и случаются и у вас.",
  },
  /** None of the module is the sector's own yet. */
  ownNone: {
    de: "Die eigenen Situationen für diesen Bereich schreiben wir als Nächstes. Bis dahin üben Ihre Leute mit Situationen aus anderen Bereichen, die bei Ihnen auch vorkommen.",
    en: "This sector's own situations are what we write next. Until then your people practice with situations from other areas that happen at your place too.",
    fr: "Les situations propres à ce secteur sont les prochaines que nous écrivons. D’ici là, vos collaborateurs s’entraînent avec des situations d’autres domaines qui arrivent chez vous aussi.",
    it: "Le situazioni proprie di questo settore sono le prossime che scriviamo. Fino ad allora le vostre persone si esercitano con situazioni di altri ambiti che capitano anche da voi.",
    rm: "Las situaziuns agenas da quest sectur èn las proximas che nus scrivain. Fin lura exercitescha Vossa glieud cun situaziuns d’auters champs che succedan era tar Vus.",
    ru: "Собственные ситуации этой отрасли — следующие, что мы напишем. Пока ваши сотрудники тренируются на ситуациях из других областей, которые случаются и у вас.",
  },
  recordedNext: {
    de: "Aufnahmen kommen, sobald die Sätze gelesen sind: gesprochen von Menschen, die Zürichdeutsch sprechen, nicht von einer Maschine. Eine Zürichdeutsche Stimme, die wir verantworten könnten, gibt es heute nicht.",
    en: "Recordings come once the lines have been read: spoken by people who speak Zurich German, not by a machine. No Zurich German voice we could stand behind exists today.",
    fr: "Les enregistrements viennent une fois les phrases relues : dites par des personnes qui parlent zurichois, pas par une machine. Il n’existe aujourd’hui aucune voix zurichoise dont nous puissions répondre.",
    it: "Le registrazioni arrivano dopo la rilettura delle frasi: dette da persone che parlano zurighese, non da una macchina. Oggi non esiste una voce zurighese di cui potremmo rispondere.",
    rm: "Registraziuns vegnan suenter che las frasas èn relegidas: discurridas da persunas che discurran tudestg da Turitg, betg d’ina maschina. Oz na datti nagina vusch da Turitg per la quala nus pudessan star bun.",
    ru: "Записи появятся после проверки фраз: их произнесут люди, говорящие на цюрихском, а не машина. Цюрихского голоса, за который мы могли бы поручиться, сегодня нет.",
  },
  sampleTitle: { de: "Sätze, die Ihre Leute hören", en: "Lines your people will hear", fr: "Les phrases que vos collaborateurs entendront", it: "Le frasi che le vostre persone sentiranno", rm: "Frasas che Vossa glieud vegn ad udir", ru: "Фразы, которые услышат ваши сотрудники" },
  wordsTitle: { de: "Wörter daraus", en: "Words from them", fr: "Les mots qu’elles contiennent", it: "Le parole che contengono", rm: "Pleds or da quellas", ru: "Слова из них" },
  situationsTitle: { de: "Die Situationen, die Ihre Leute treffen", en: "The situations your people meet", fr: "Les situations que vivent vos collaborateurs", it: "Le situazioni che vivono le vostre persone", rm: "Las situaziuns da Vossa glieud", ru: "Ситуации ваших сотрудников" },
  situationsLead: {
    de: "Jede ist ein Gespräch, Satz für Satz, mit dem Deutsch daneben, und jede lässt sich in ein paar Minuten auf dem Handy üben. Öffnen Sie eine und urteilen Sie selbst.",
    en: "Each is a conversation, line by line, with the German beside it, and each can be practiced in a few minutes on a phone. Open one and judge for yourself.",
    fr: "Chacune est une conversation, phrase par phrase, avec l’allemand à côté, et se travaille en quelques minutes sur un téléphone. Ouvrez-en une et jugez vous-même.",
    it: "Ognuna è una conversazione, frase per frase, con il tedesco accanto, e si esercita in pochi minuti sul telefono. Apritene una e giudicate voi.",
    rm: "Mintgina è in discurs, frasa per frasa, cun il tudestg da sper, ed ins po exercitar mintgina en paucas minutas sin in telefonin. Avrì ina e giuditgai sez.",
    ru: "Каждая — это разговор, фраза за фразой, с немецким рядом, и каждую можно отработать за несколько минут на телефоне. Откройте одну и оцените сами.",
  },
  lines: { de: "Sätze", en: "lines", fr: "phrases", it: "frasi", rm: "frasas", ru: "фраз" },
  tryChat: { de: "Oder fügen Sie eine echte Nachricht in den Chat ein", en: "Or paste a real message into the chat", fr: "Ou collez un vrai message dans le chat", it: "Oppure incollate un messaggio vero nella chat", rm: "U tatgai in vair messadi en il chat", ru: "Или вставьте настоящее сообщение в чат" },
  pilotTitle: { de: "So sieht ein Pilot aus", en: "What a pilot looks like", fr: "À quoi ressemble un pilote", it: "Com’è un progetto pilota", rm: "Co ch’in pilot vesa or", ru: "Как выглядит пилот" },
  formTitle: { de: "Pilot anfragen", en: "Ask for a pilot", fr: "Demander un pilote", it: "Richiedere un pilota", rm: "Dumandar in pilot", ru: "Запросить пилот" },
  /** The low-commitment second door beside the first: see one situation before writing. */
  tryScene: { de: "Erst eine Situation ansehen", en: "Look at one situation first", fr: "Regarder d’abord une situation", it: "Guardare prima una situazione", rm: "Guardar l’emprim ina situaziun", ru: "Сначала посмотреть одну ситуацию" },
  /** The terms in one line, under the call to action, so nobody scrolls to learn them. */
  terms: { de: "4 Wochen · kostenlos · ohne App aus einem Store", en: "4 weeks · free · no app to install", fr: "4 semaines · gratuit · aucune application à installer", it: "4 settimane · gratis · nessuna app da installare", rm: "4 emnas · gratuit · nagina app da installar", ru: "4 недели · бесплатно · без установки приложения" },
  more: { de: "Noch etwas, das wir wissen sollten?", en: "Anything else we should know?", fr: "Autre chose que nous devrions savoir ?", it: "Altro che dovremmo sapere?", rm: "Insatge auter che nus stuessan savair?", ru: "Что ещё нам стоит знать?" },
  /** On the hub, where no sector page has chosen it: which room the pilot is for. */
  sector: { de: "Ihr Bereich", en: "Your sector", fr: "Votre secteur", it: "Il vostro settore", rm: "Voss sectur", ru: "Ваша отрасль" },
  name: { de: "Ihr Name", en: "Your name", fr: "Votre nom", it: "Il vostro nome", rm: "Voss num", ru: "Ваше имя" },
  organisation: { de: "Organisation", en: "Organization", fr: "Organisation", it: "Organizzazione", rm: "Organisaziun", ru: "Организация" },
  role: { de: "Ihre Rolle (freiwillig)", en: "Your role (optional)", fr: "Votre fonction (facultatif)", it: "La vostra funzione (facoltativo)", rm: "Vossa funcziun (facultativ)", ru: "Ваша должность (необязательно)" },
  email: { de: "E-Mail", en: "Email", fr: "E-mail", it: "E-mail", rm: "E-mail", ru: "Эл. почта" },
  people: { de: "Wie viele Leute ungefähr? (freiwillig)", en: "About how many people? (optional)", fr: "Environ combien de personnes ? (facultatif)", it: "Circa quante persone? (facoltativo)", rm: "Circa quantas persunas? (facultativ)", ru: "Примерно сколько человек? (необязательно)" },
  message: { de: "Was sollen wir wissen? (freiwillig)", en: "Anything we should know? (optional)", fr: "Quelque chose que nous devrions savoir ? (facultatif)", it: "Qualcosa che dovremmo sapere? (facoltativo)", rm: "Insatge che nus stuessan savair? (facultativ)", ru: "Что нам стоит знать? (необязательно)" },
  send: { de: "Pilot anfragen", en: "Ask for a pilot", fr: "Demander un pilote", it: "Richiedere un pilota", rm: "Dumandar in pilot", ru: "Запросить пилот" },
  sending: { de: "Wird gesendet …", en: "Sending …", fr: "Envoi …", it: "Invio in corso …", rm: "Tramettain …", ru: "Отправляем …" },
  failed: {
    de: "Das hat nicht geklappt. Prüfen Sie die Felder oder schreiben Sie uns direkt:",
    en: "That did not go through. Check the fields or write to us directly:",
    fr: "L’envoi n’a pas passé. Vérifiez les champs ou écrivez-nous directement :",
    it: "L’invio non è riuscito. Controllate i campi o scriveteci direttamente:",
    rm: "Quai n’è betg ì. Controllai ils champs u scrivai directamain a nus:",
    ru: "Не отправилось. Проверьте поля или напишите нам напрямую:",
  },
  others: { de: "Andere Bereiche", en: "Other sectors", fr: "Autres secteurs", it: "Altri settori", rm: "Auters secturs", ru: "Другие отрасли" },
} satisfies Record<string, Copy>;

/** The words for each of a module's figures (`statusFigures`), so the sector page and the brief say them alike. */
export const FIGURE_LABEL = {
  situations: SECTOR_PAGE.statusSituations,
  allOwn: SECTOR_PAGE.statusAllOwn,
  own: SECTOR_PAGE.statusOwn,
  lines: SECTOR_PAGE.statusLines,
  reviewed: SECTOR_PAGE.statusReviewed,
  recorded: SECTOR_PAGE.statusRecorded,
} satisfies Record<StatusFigure["key"], Copy>;
