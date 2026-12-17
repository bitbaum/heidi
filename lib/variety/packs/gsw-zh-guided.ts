import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * The Zurich German course's guided paths, their lessons, role plays and
 * checkpoints. German and English are the explanation languages the chat
 * prompt is written in (`zurichConversationPrompt`).
 *
 * FRENCH, ITALIAN, ROMANSH AND RUSSIAN beside them (`fr`, `it`, `rm`, `ru`):
 * a reader of the site in one of those languages read the path names, goals,
 * role plays, checkpoints and «why it follows» lines in English (or German on
 * `/rm`) between buttons in their own language (walked 2026-12-17 on `/fr`).
 * These are texts ABOUT the lessons, never lines the course teaches, so they
 * carry no source. Translated from the German and English here, informal
 * address, nothing that guesses the reader's gender; NOT YET READ BY A NATIVE
 * SPEAKER [unverified], Romansh least of all.
 */
export const ZURICH_PATHS: readonly LearningPath[] = [
  {
    id: "conversation",
    title: { de: "Ins Gespräch kommen", en: "Joining a conversation", fr: "Engager la conversation", it: "Avviare una conversazione", rm: "Entrar en discurs", ru: "Завязать разговор" },
    course: "gsw-zh",
    reasons: ["everyday", "family", "moving"],
    interests: ["everyday", "family", "food"],
    lessons: ["neighbours", "small-talk", "apero"],
  },
  {
    id: "work",
    goals: ["start"],
    title: { de: "Arbeit in Zürich", en: "Working in Zürich", fr: "Travailler à Zurich", it: "Lavorare a Zurigo", rm: "Lavurar a Turitg", ru: "Работа в Цюрихе" },
    course: "gsw-zh",
    reasons: ["work"],
    interests: ["work"],
    immediate: ["meeting"],
    lessons: ["at-work", "coffee-break", "team-meeting"],
  },
  {
    id: "care",
    title: { de: "Im Pflegealltag sprechen", en: "Communicating in care", fr: "Communiquer dans les soins", it: "Comunicare nell’assistenza", rm: "Communitgar en la tgira", ru: "Общение в сфере ухода" },
    course: "gsw-zh",
    reasons: ["care"],
    /**
     * Every care situation, in the order of a shift (owner, 2026-12-13: a
     * pilot ward works through all of them in four weeks, about one every
     * two days). The path still opens on the first one the learner's focus
     * calls for (`orderLessons`), not blindly on the first in this list.
     */
    lessons: [
      "handover",
      "morning-care",
      "washing-dressing",
      "meals",
      "medication-round",
      "pain",
      "pain-detail",
      "doctor-rounds",
      "visitors",
      "relative-phone",
      "first-day",
      "evening-unrest",
      "at-the-door",
      "night-check",
    ],
  },
  {
    /**
     * Health, from the patient's side: the call for an appointment, the
     * reception and the consultation, the pharmacy, the emergency desk.
     * Owner, 2026-12-13: "go really deep on everything healthcare related".
     * Its reasons are the conversation path's, and it is listed after it, so
     * it never displaces a recommendation a learner already had: it is CHOSEN
     * in the path picker. A care worker keeps the care path, which shares
     * the doctor's round and pain scenes from the staff side.
     */
    id: "health",
    title: { de: "Beim Arzt, in der Apotheke, im Spital", en: "At the doctor's, the pharmacy and hospital", fr: "Chez le médecin, à la pharmacie, à l’hôpital", it: "Dal medico, in farmacia, all’ospedale", rm: "Tar il medi, en l’apoteca, en l’ospital", ru: "У врача, в аптеке, в больнице" },
    course: "gsw-zh",
    reasons: ["everyday", "moving", "family"],
    lessons: ["appointment", "doctor", "pharmacy", "emergency"],
  },
  {
    /**
     * Appointments and calls (L06): asking for one, being put on a waiting
     * list, moving one, the insurer on the phone. Every scene is one that
     * exists in the situation packs; the path only orders them. Listed after
     * the paths above with reasons they already serve, so it never displaces
     * a recommendation: it is chosen, or it is what a learner gets for the
     * two weeks after saying an appointment or a call is coming up.
     */
    id: "appointments",
    title: { de: "Termine und Telefonate", en: "Appointments and phone calls", fr: "Rendez-vous et appels téléphoniques", it: "Appuntamenti e telefonate", rm: "Termins e cloms", ru: "Записи на приём и звонки" },
    course: "gsw-zh",
    reasons: ["everyday", "moving"],
    immediate: ["appointment", "call"],
    lessons: ["appointment", "new-doctor", "health-insurance"],
  },
  {
    /**
     * School and kindergarten, from the parent's side (L06), from the scenes
     * `gsw-zh-school.ts` and the everyday pack already have. Its reason is
     * the conversation path's, and it comes after it, so it is chosen rather
     * than displacing that one, or taken for two weeks when something at
     * school is coming up.
     */
    id: "school",
    title: { de: "Schule und Kindergarten", en: "School and kindergarten", fr: "L’école et l’école enfantine", it: "Scuola e scuola dell’infanzia", rm: "Scola e scolina", ru: "Школа и детский сад" },
    course: "gsw-zh",
    reasons: ["family"],
    immediate: ["school"],
    lessons: ["school-parents", "kindergarten-pickup", "sick-call", "parents-evening", "playground"],
  },
];

export const ZURICH_ROLE_PLAYS: Record<string, Texts> = {
  neighbours: {
    de: "Begrüsst euch als neue Nachbarn und fragt, seit wann ihr hier wohnt. Tauscht danach die Rollen.",
    en: "Greet each other as new neighbours and ask how long each of you has lived here. Then swap roles.",
    fr: "Vous vous croisez pour la première fois dans l’immeuble : saluez-vous et demandez à l’autre personne depuis quand elle habite ici. Puis échangez les rôles.",
    it: "Vi incontrate per la prima volta nel palazzo: salutatevi e chiedete all’altra persona da quanto tempo abita qui. Poi scambiatevi i ruoli.",
    rm: "En la chasa: salidai e dumandai l’autra persuna dapi cura ch’ella abitescha qua. Lura barattai las rollas.",
    ru: "Поздоровайтесь как новые соседи и спросите друг друга, давно ли вы здесь живёте. Потом поменяйтесь ролями.",
  },
  "small-talk": {
    de: "Beginne ein kurzes Gespräch übers Wetter. Dein Gegenüber stellt eine Rückfrage. Tauscht danach die Rollen.",
    en: "Start a short conversation about the weather. Your partner asks a follow-up question. Then swap roles.",
    fr: "Lance une courte conversation sur la météo. L’autre personne pose une question en retour. Puis échangez les rôles.",
    it: "Avvia una breve conversazione sul tempo. L’altra persona fa una domanda a sua volta. Poi scambiatevi i ruoli.",
    rm: "Cumenza in curt discurs davart l’aura. L’autra persuna fa ina dumonda. Lura barattai las rollas.",
    ru: "Начни короткий разговор о погоде. Собеседник задаёт встречный вопрос. Потом поменяйтесь ролями.",
  },
  apero: {
    de: "Lade jemanden zum Apéro ein. Dein Gegenüber fragt nach der Uhrzeit und sagt zu oder ab. Tauscht danach die Rollen.",
    en: "Invite someone to an apéro. Your partner asks what time and accepts or declines. Then swap roles.",
    fr: "Invite quelqu’un à l’apéro. L’autre personne demande à quelle heure et accepte ou refuse. Puis échangez les rôles.",
    it: "Invita qualcuno a un aperitivo. L’altra persona chiede a che ora e accetta o rifiuta. Poi scambiatevi i ruoli.",
    rm: "Envida insatgi ad in apéro. L’autra persuna dumonda a tge ura ed accepta u refusa. Lura barattai las rollas.",
    ru: "Пригласи кого-нибудь на аперитив. Собеседник спрашивает, во сколько, и соглашается или отказывается. Потом поменяйтесь ролями.",
  },
  "at-work": {
    de: "Gib eine kurze Anweisung. Dein Gegenüber bittet dich, einen Schritt zu wiederholen. Tauscht danach die Rollen.",
    en: "Give a short instruction. Your partner asks you to repeat one step. Then swap roles.",
    fr: "Donne une courte consigne. L’autre personne te demande de répéter une étape. Puis échangez les rôles.",
    it: "Da’ una breve istruzione. L’altra persona ti chiede di ripetere un passaggio. Poi scambiatevi i ruoli.",
    rm: "Dà ina curta instrucziun. L’autra persuna ta dumonda da repeter in pass. Lura barattai las rollas.",
    ru: "Дай короткое указание. Собеседник просит тебя повторить один шаг. Потом поменяйтесь ролями.",
  },
  "coffee-break": {
    de: "Schlage eine Kaffeepause vor. Dein Gegenüber nennt eine andere Uhrzeit. Einigt euch und tauscht die Rollen.",
    en: "Suggest a coffee break. Your partner proposes another time. Agree on a time and swap roles.",
    fr: "Propose une pause café. L’autre personne propose une autre heure. Mettez-vous d’accord et échangez les rôles.",
    it: "Proponi una pausa caffè. L’altra persona propone un altro orario. Accordatevi e scambiatevi i ruoli.",
    rm: "Propona ina pausa da caffè. L’autra persuna propona in’autra ura. Fixai ina ura e barattai las rollas.",
    ru: "Предложи сделать перерыв на кофе. Собеседник предлагает другое время. Договоритесь и поменяйтесь ролями.",
  },
  handover: {
    de: "Fasse eine fiktive Übergabe für die nächste Schicht zusammen. Dein Gegenüber fragt nach der Uhrzeit eines Besuchs. Tauscht danach die Rollen.",
    en: "Summarise a fictional handover for the next shift. Your partner asks what time a visitor is coming. Then swap roles.",
    fr: "Résume une transmission fictive pour l’équipe suivante. L’autre personne demande à quelle heure vient une visite. Puis échangez les rôles.",
    it: "Riassumi un passaggio di consegne inventato per il turno successivo. L’altra persona chiede a che ora arriva una visita. Poi scambiatevi i ruoli.",
    rm: "Fa curt ina surdada fictiva. L’autra persuna dumonda a tge ura che vegn ina visita. Lura barattai las rollas.",
    ru: "Кратко изложи вымышленную передачу дел следующей смене. Собеседник спрашивает, во сколько придёт посетитель. Потом поменяйтесь ролями.",
  },
  "first-day": {
    de: "Eine neue Bewohnerin kommt an. Begrüsse sie, zeig ihr das Zimmer und frag, was sie braucht. Dein Gegenüber fragt, ob das jetzt ihr Zimmer ist. Tauscht danach die Rollen.",
    en: "A new resident arrives. Welcome her, show her the room and ask what she needs. Your partner asks whether this is her room now. Then swap roles.",
    fr: "Une nouvelle résidente arrive. Accueille-la, montre-lui sa chambre et demande-lui ce dont elle a besoin. L’autre personne demande si c’est maintenant sa chambre. Puis échangez les rôles.",
    it: "Arriva una nuova ospite. Accoglila, mostrale la camera e chiedile di che cosa ha bisogno. L’altra persona chiede se adesso questa è la sua camera. Poi scambiatevi i ruoli.",
    rm: "Ina nova abitanta arriva. Di bainvegni, mussa la stanza e dumonda tge ch’ella dovra. L’autra persuna dumonda sche quai è uss sia stanza. Lura barattai las rollas.",
    ru: "Приезжает новая жительница. Поприветствуй её, покажи ей комнату и спроси, что ей нужно. Собеседник спрашивает, правда ли это теперь её комната. Потом поменяйтесь ролями.",
  },
  "morning-care": {
    de: "Weck eine Bewohnerin am Morgen und frag, ob sie duschen oder sich nur waschen möchte. Dein Gegenüber möchte noch liegen bleiben. Tauscht danach die Rollen.",
    en: "Wake a resident in the morning and ask whether she wants a shower or just a wash. Your partner wants to stay in bed a little longer. Then swap roles.",
    fr: "Réveille une résidente le matin et demande-lui si elle veut une douche ou juste une toilette. L’autre personne veut rester encore un peu au lit. Puis échangez les rôles.",
    it: "Sveglia un’ospite al mattino e chiedile se vuole fare la doccia o soltanto lavarsi. L’altra persona vuole restare ancora un po’ a letto. Poi scambiatevi i ruoli.",
    rm: "La damaun: dumonda in’abitanta sch’ella vul ir sut la duscha u mo sa lavar. L’autra persuna vul restar anc in pau en letg. Lura barattai las rollas.",
    ru: "Разбуди утром жительницу и спроси, хочет ли она принять душ или только умыться. Собеседник хочет ещё немного полежать. Потом поменяйтесь ролями.",
  },
  "washing-dressing": {
    de: "Frag, ob du beim Waschen helfen darfst, und sag, was du als Nächstes machst. Dein Gegenüber sagt, was es noch selbst kann. Tauscht danach die Rollen.",
    en: "Ask whether you may help with washing and say what you will do next. Your partner says what they can still do themselves. Then swap roles.",
    fr: "Demande si tu peux aider à la toilette et dis ce que tu fais ensuite. L’autre personne dit ce qu’elle peut encore faire elle-même. Puis échangez les rôles.",
    it: "Chiedi se puoi aiutare a lavarsi e di’ che cosa fai dopo. L’altra persona dice che cosa riesce ancora a fare da sé. Poi scambiatevi i ruoli.",
    rm: "Dumonda sche ti pos gidar a sa lavar e di tge che ti fas sco proxim. L’autra persuna di tge ch’ella po anc far senza agid. Lura barattai las rollas.",
    ru: "Спроси, можно ли помочь с умыванием, и скажи, что будешь делать дальше. Собеседник говорит, что ещё может делать без помощи. Потом поменяйтесь ролями.",
  },
  meals: {
    de: "Sag, was es heute zu essen gibt. Dein Gegenüber hat keinen Hunger; frag, ob es wenigstens ein paar Löffel möchte. Tauscht danach die Rollen.",
    en: "Say what is for lunch today. Your partner is not hungry; ask whether they would like at least a few spoonfuls. Then swap roles.",
    fr: "Dis ce qu’il y a à manger aujourd’hui. L’autre personne n’a pas faim ; demande-lui si elle veut au moins quelques cuillerées. Puis échangez les rôles.",
    it: "Di’ che cosa c’è da mangiare oggi. L’altra persona non ha fame: chiedile se ne vuole almeno qualche cucchiaio. Poi scambiatevi i ruoli.",
    rm: "Di tge ch’i dat oz da mangiar. L’autra persuna n’ha betg fom; dumonda sch’ella vul almain in pèr tschaduns. Lura barattai las rollas.",
    ru: "Скажи, что сегодня на обед. Собеседнику не хочется есть; спроси, не хочет ли он хотя бы пару ложек. Потом поменяйтесь ролями.",
  },
  "medication-round": {
    de: "Bring die Tabletten. Dein Gegenüber fragt, wofür eine davon ist, und mag keine mehr nehmen. Bleib freundlich und erkläre. Tauscht danach die Rollen.",
    en: "Bring the tablets. Your partner asks what one of them is for and does not want any more. Stay friendly and explain. Then swap roles.",
    fr: "Apporte les comprimés. L’autre personne demande à quoi sert l’un d’eux et n’en veut plus. Reste aimable et explique. Puis échangez les rôles.",
    it: "Porta le pastiglie. L’altra persona chiede a che cosa serve una delle pastiglie e non ne vuole più. Resta gentile e spiega. Poi scambiatevi i ruoli.",
    rm: "Porta las pastiglias. L’autra persuna dumonda per tge ch’ina da quellas serva e na vul betg pli prender. Explitga cun pazienza. Lura barattai las rollas.",
    ru: "Принеси таблетки. Собеседник спрашивает, от чего одна из них, и больше не хочет их принимать. Объясни спокойно и приветливо. Потом поменяйтесь ролями.",
  },
  pain: {
    de: "Frag, wo es weh tut. Dein Gegenüber beschreibt den Schmerz. Sag, was du jetzt machst. Tauscht danach die Rollen.",
    en: "Ask where it hurts. Your partner describes the pain. Say what you will do now. Then swap roles.",
    fr: "Demande où ça fait mal. L’autre personne décrit la douleur. Dis ce que tu fais maintenant. Puis échangez les rôles.",
    it: "Chiedi dove fa male. L’altra persona descrive il dolore. Di’ che cosa fai adesso. Poi scambiatevi i ruoli.",
    rm: "Dumonda nua ch’i fa mal. L’autra persuna descriva la dolur. Di tge che ti fas uss. Lura barattai las rollas.",
    ru: "Спроси, где болит. Собеседник описывает боль. Скажи, что ты сейчас сделаешь. Потом поменяйтесь ролями.",
  },
  "pain-detail": {
    de: "Lass dir zeigen, wo es weh tut, und frag, seit wann und wie stark. Fasse zusammen, was du der Ärztin weitergibst. Tauscht danach die Rollen.",
    en: "Have your partner show you where it hurts and ask since when and how badly. Sum up what you will pass on to the doctor. Then swap roles.",
    fr: "Fais-toi montrer où ça fait mal et demande depuis quand et à quel point. Résume ce que tu transmets au médecin. Puis échangez les rôles.",
    it: "Fatti mostrare dove fa male e chiedi da quando e quanto forte. Riassumi che cosa riferisci al medico. Poi scambiatevi i ruoli.",
    rm: "L’autra persuna ta mussa nua ch’i fa mal. Dumonda dapi cura e quant fitg. Di curt tge che ti das vinavant a la medica. Lura barattai las rollas.",
    ru: "Попроси собеседника показать, где болит, и спроси, с каких пор и насколько сильно. Подведи итог: что ты передашь врачу. Потом поменяйтесь ролями.",
  },
  "doctor-rounds": {
    de: "Bei der Visite fragt die Ärztin, wie die Nacht war. Berichte kurz über eine erfundene Bewohnerin. Dein Gegenüber fragt nach Schmerzen. Tauscht danach die Rollen.",
    en: "On the round the doctor asks how the night was. Report briefly on a made-up resident. Your partner asks about pain. Then swap roles.",
    fr: "Pendant la visite, la médecin demande comment s’est passée la nuit. Fais un bref compte rendu sur une résidente inventée. L’autre personne pose des questions sur la douleur. Puis échangez les rôles.",
    it: "Durante il giro visite la dottoressa chiede com’è andata la notte. Riferisci brevemente di un’ospite inventata. L’altra persona chiede dei dolori. Poi scambiatevi i ruoli.",
    rm: "Tar la visita dumonda la medica co ch’è stada la notg. Di curt co ch’i va ad ina abitanta inventada. L’autra persuna dumonda da las dolurs. Lura barattai las rollas.",
    ru: "Во время обхода врач спрашивает, как прошла ночь. Кратко расскажи о вымышленной жительнице. Собеседник спрашивает о боли. Потом поменяйтесь ролями.",
  },
  visitors: {
    de: "Jemand kommt zu Besuch. Begrüsse die Person, frag, zu wem sie möchte, und zeig ihr den Weg. Tauscht danach die Rollen.",
    en: "Someone comes to visit. Greet them, ask who they have come to see and show them the way. Then swap roles.",
    fr: "Quelqu’un vient en visite. Salue la personne, demande-lui qui elle vient voir et montre-lui le chemin. Puis échangez les rôles.",
    it: "Arriva qualcuno in visita. Saluta la persona, chiedile da chi vuole andare e mostrale la strada. Poi scambiatevi i ruoli.",
    rm: "Insatgi vegn en visita. Salida la persuna, dumonda tar tgi ch’ella vul ir e mussa la via. Lura barattai las rollas.",
    ru: "Кто-то приходит в гости. Поздоровайся, спроси, кого человек хочет навестить, и покажи дорогу. Потом поменяйтесь ролями.",
  },
  "evening-unrest": {
    de: "Am Abend sagt eine Bewohnerin: «Ich will nach Hause.» Beruhige sie, ohne zu widersprechen, und schlag etwas vor. Tauscht danach die Rollen.",
    en: "In the evening a resident says: «I want to go home.» Calm her without contradicting her, and suggest something. Then swap roles.",
    fr: "Le soir, une résidente dit : «Je veux rentrer chez moi.» Rassure-la sans la contredire et propose-lui quelque chose. Puis échangez les rôles.",
    it: "La sera un’ospite dice: «Voglio andare a casa.» Tranquillizzala senza contraddirla e proponile qualcosa. Poi scambiatevi i ruoli.",
    rm: "La saira di in’abitanta: «Jau vi ir a chasa.» Discurra cun ella cun pazienza, senza cuntradir, e propona insatge. Lura barattai las rollas.",
    ru: "Вечером жительница говорит: «Я хочу домой.» Успокой её, не возражая, и предложи что-нибудь. Потом поменяйтесь ролями.",
  },
  "at-the-door": {
    de: "Eine Bewohnerin steht an der Tür und will hinaus. Frag, wohin sie möchte, und begleite sie zurück. Tauscht danach die Rollen.",
    en: "A resident stands at the door and wants to go out. Ask where she wants to go and walk her back. Then swap roles.",
    fr: "Une résidente se tient à la porte et veut sortir. Demande-lui où elle veut aller et raccompagne-la. Puis échangez les rôles.",
    it: "Un’ospite è alla porta e vuole uscire. Chiedile dove vuole andare e riaccompagnala dentro. Poi scambiatevi i ruoli.",
    rm: "In’abitanta stat sper l’isch e vul ir ora. Dumonda nua ch’ella vul ir e va cun ella enavos. Lura barattai las rollas.",
    ru: "Жительница стоит у двери и хочет выйти. Спроси, куда она хочет пойти, и проводи её обратно. Потом поменяйтесь ролями.",
  },
  "night-check": {
    de: "Du machst die Nachtrunde. Jemand wacht auf und fragt, wie spät es ist. Antworte ruhig und frag, ob er etwas braucht. Tauscht danach die Rollen.",
    en: "You are on the night round. Someone wakes up and asks what time it is. Answer calmly and ask whether they need anything. Then swap roles.",
    fr: "Tu fais la ronde de nuit. Quelqu’un se réveille et demande l’heure. Réponds calmement et demande si la personne a besoin de quelque chose. Puis échangez les rôles.",
    it: "Fai il giro di notte. Qualcuno si sveglia e chiede che ore sono. Rispondi con calma e chiedi se ha bisogno di qualcosa. Poi scambiatevi i ruoli.",
    rm: "Ti fas la runda da notg. Insatgi sa dasda e dumonda tge ura ch’i è. Respunda cun pazienza e dumonda sche la persuna dovra insatge. Lura barattai las rollas.",
    ru: "Ты делаешь ночной обход. Кто-то просыпается и спрашивает, который час. Ответь спокойно и спроси, не нужно ли человеку что-нибудь. Потом поменяйтесь ролями.",
  },
  "relative-phone": {
    de: "Jemand ruft an und fragt nach den Besuchszeiten. Vereinbart eine Uhrzeit. Verwendet für die Übung erfundene Namen.",
    en: "Someone calls to ask about visitor hours. Agree on a time. Use fictional names for the exercise.",
    fr: "Quelqu’un appelle pour demander les heures de visite. Convenez d’une heure. Utilisez des noms inventés pour l’exercice.",
    it: "Qualcuno chiama per chiedere gli orari di visita. Accordatevi su un orario. Per l’esercizio usate nomi inventati.",
    rm: "Insatgi telefonescha e dumonda las uras da visita. Fixai ina ura. Duvrai nums inventads per l’exercizi.",
    ru: "Кто-то звонит и спрашивает о часах посещения. Договоритесь о времени. Для упражнения используйте вымышленные имена.",
  },
  appointment: {
    de: "Ruf in einer Praxis an und bitte um einen Termin. Dein Gegenüber fragt, worum es geht und seit wann, und schlägt einen Tag vor. Tauscht danach die Rollen.",
    en: "Call a practice and ask for an appointment. Your partner asks what it is about and since when, and offers a day. Then swap roles.",
    fr: "Appelle un cabinet médical et demande un rendez-vous. L’autre personne demande de quoi il s’agit et depuis quand, et propose un jour. Puis échangez les rôles.",
    it: "Chiama uno studio medico e chiedi un appuntamento. L’altra persona chiede di che cosa si tratta e da quando, e propone un giorno. Poi scambiatevi i ruoli.",
    rm: "Telefonescha en ina pratica e dumonda in termin. L’autra persuna dumonda da tge ch’i sa tracta e dapi cura, e propona in di. Lura barattai las rollas.",
    ru: "Позвони в кабинет врача и попроси о приёме. Собеседник спрашивает, в чём дело и с каких пор, и предлагает день. Потом поменяйтесь ролями.",
  },
  doctor: {
    de: "Du bist beim Arzt. Sag, was dir fehlt und seit wann. Dein Gegenüber fragt, ob du schon etwas genommen hast und ob du allergisch bist. Tauscht danach die Rollen.",
    en: "You're at the doctor's. Say what is wrong and since when. Your partner asks whether you've taken anything and whether you have allergies. Then swap roles.",
    fr: "Tu es chez le médecin. Dis ce qui ne va pas et depuis quand. L’autre personne demande si tu as déjà pris quelque chose et si tu as des allergies. Puis échangez les rôles.",
    it: "Sei dal medico. Di’ che cosa non va e da quando. L’altra persona chiede se hai già preso qualcosa e se hai allergie. Poi scambiatevi i ruoli.",
    rm: "Ti es tar il medi. Di tge che na va betg e dapi cura. L’autra persuna dumonda sche ti has gia prendì insatge e sche ti has allergias. Lura barattai las rollas.",
    ru: "Ты у врача. Скажи, что тебя беспокоит и с каких пор. Собеседник спрашивает, принимаешь ли ты уже что-нибудь и есть ли у тебя аллергия. Потом поменяйтесь ролями.",
  },
  pharmacy: {
    de: "Du gibst in der Apotheke ein Rezept ab. Das Mittel ist nicht da. Vereinbart, wann du es abholen kannst. Tauscht danach die Rollen.",
    en: "You hand in a prescription at the pharmacy. The medicine isn't in stock. Agree when you can collect it. Then swap roles.",
    fr: "Tu donnes une ordonnance à la pharmacie. Le médicament n’est pas en stock. Convenez du moment où tu peux venir le chercher. Puis échangez les rôles.",
    it: "Consegni una ricetta in farmacia. Il medicamento non è disponibile. Accordatevi su quando puoi ritirarlo. Poi scambiatevi i ruoli.",
    rm: "Ti portas ina recepta en l’apoteca. Il medicament n’è betg sin lager. Fixai cura che ti pos vegnir a prender il medicament. Lura barattai las rollas.",
    ru: "Ты сдаёшь рецепт в аптеке. Лекарства нет в наличии. Договоритесь, когда ты сможешь его забрать. Потом поменяйтесь ролями.",
  },
  emergency: {
    de: "Du bist am Empfang des Notfalls. Erkläre, was passiert ist, wo es weh tut und seit wann. Dein Gegenüber fragt nach der Versicherungskarte. Tauscht danach die Rollen.",
    en: "You're at the emergency desk. Explain what happened, where it hurts and since when. Your partner asks for your insurance card. Then swap roles.",
    fr: "Tu es à l’accueil des urgences. Explique ce qui s’est passé, où ça fait mal et depuis quand. L’autre personne demande ta carte d’assurance. Puis échangez les rôles.",
    it: "Sei all’accettazione del pronto soccorso. Spiega che cosa è successo, dove fa male e da quando. L’altra persona chiede la tua tessera d’assicurazione. Poi scambiatevi i ruoli.",
    rm: "Ti es a la recepziun da l’urgenza. Explitga tge ch’è capità, nua ch’i fa mal e dapi cura. L’autra persuna dumonda tia carta d’assicuranza. Lura barattai las rollas.",
    ru: "Ты в приёмном отделении больницы. Объясни, что случилось, где болит и с каких пор. Собеседник просит страховую карточку. Потом поменяйтесь ролями.",
  },
  "new-doctor": {
    de: "Ruf in einer Praxis an und frag, ob sie neue Patienten nimmt. Dein Gegenüber sagt, die Praxis sei voll, und nennt eine andere. Ruf dort an und vereinbart einen Termin. Tauscht danach die Rollen.",
    en: "Call a practice and ask whether they take new patients. Your partner says the practice is full and names another one. Call that one and agree on an appointment. Then swap roles.",
    fr: "Appelle un cabinet médical et demande s’il prend de nouveaux patients. L’autre personne dit que le cabinet est complet et en indique un autre. Appelle celui-là et convenez d’un rendez-vous. Puis échangez les rôles.",
    it: "Chiama uno studio medico e chiedi se accetta nuovi pazienti. L’altra persona dice che lo studio è al completo e ne indica un altro. Chiama quello e accordatevi su un appuntamento. Poi scambiatevi i ruoli.",
    rm: "Telefonescha en ina pratica e dumonda sch’ella prenda novs pazients. L’autra persuna di che la pratica è plaina e numna in’autra. Telefonescha là e fixai in termin. Lura barattai las rollas.",
    ru: "Позвони в кабинет врача и спроси, берут ли там новых пациентов. Собеседник говорит, что мест нет, и называет другой кабинет. Позвони туда и договоритесь о приёме. Потом поменяйтесь ролями.",
  },
  "health-insurance": {
    de: "Ruf bei einer Krankenkasse an. Dein Gegenüber fragt, seit wann du hier wohnst, und erklärt die Franchise. Frag nach dem Unterschied und bitte um eine Offerte. Tauscht danach die Rollen.",
    en: "Call a health insurer. Your partner asks how long you have lived here and explains the deductible. Ask what the difference is and ask for an offer. Then swap roles.",
    fr: "Appelle une caisse maladie. L’autre personne demande depuis quand tu habites ici et explique la franchise. Demande quelle est la différence et demande une offre. Puis échangez les rôles.",
    it: "Chiama una cassa malati. L’altra persona chiede da quanto tempo abiti qui e spiega la franchigia. Chiedi qual è la differenza e chiedi un’offerta. Poi scambiatevi i ruoli.",
    rm: "Telefonescha a la cassa da malsauns. L’autra persuna dumonda dapi cura che ti abiteschas qua ed explitga la franchisa. Dumonda tge che la differenza è e dumonda ina offerta. Lura barattai las rollas.",
    ru: "Позвони в больничную кассу. Собеседник спрашивает, как давно ты здесь живёшь, и объясняет франшизу. Спроси, в чём разница, и попроси прислать предложение. Потом поменяйтесь ролями.",
  },
  "school-parents": {
    de: "Du holst dein Kind im Kindergarten ab. Dein Gegenüber sagt, was heute war und was morgen mitkommen muss. Frag, wann der Ausflug ist. Tauscht danach die Rollen.",
    en: "You pick your child up from kindergarten. Your partner says how the day went and what to bring tomorrow. Ask when the outing is. Then swap roles.",
    fr: "Tu vas chercher ton enfant à l’école enfantine. L’autre personne raconte comment s’est passée la journée et ce qu’il faut apporter demain. Demande quand a lieu la sortie. Puis échangez les rôles.",
    it: "Vai a prendere tuo figlio o tua figlia alla scuola dell’infanzia. L’altra persona racconta com’è andata la giornata e che cosa portare domani. Chiedi quando c’è la gita. Poi scambiatevi i ruoli.",
    rm: "Ti vas a prender tes uffant en la scolina. L’autra persuna raquinta co ch’è stà il di e tge ch’i dovra damaun. Dumonda cura che l’excursiun è. Lura barattai las rollas.",
    ru: "Ты забираешь ребёнка из детского сада. Собеседник рассказывает, как прошёл день и что нужно взять с собой завтра. Спроси, когда будет экскурсия. Потом поменяйтесь ролями.",
  },
  "kindergarten-pickup": {
    de: "Frag beim Abholen, wie der Tag war. Dein Gegenüber erzählt und sagt, dass morgen Waldtag ist. Frag, was dein Kind mitbringen muss und wann sie zurück sind. Tauscht danach die Rollen.",
    en: "At pick-up, ask how the day went. Your partner tells you and says tomorrow is a day in the woods. Ask what your child needs to bring and when they will be back. Then swap roles.",
    fr: "Quand tu viens chercher ton enfant, demande comment s’est passée la journée. L’autre personne raconte et dit que demain, c’est la journée en forêt. Demande ce que ton enfant doit apporter et à quelle heure le groupe sera de retour. Puis échangez les rôles.",
    it: "Quando vai a prendere tuo figlio o tua figlia, chiedi com’è andata la giornata. L’altra persona racconta e dice che domani c’è la giornata nel bosco. Chiedi che cosa deve portare e a che ora torna il gruppo. Poi scambiatevi i ruoli.",
    rm: "Cura che ti vas a prender tes uffant, dumonda co ch’è stà il di. L’autra persuna raquinta e di che damaun è il di en il guaud. Dumonda tge che tes uffant sto prender cun sai e cura che la gruppa turna. Lura barattai las rollas.",
    ru: "Забирая ребёнка, спроси, как прошёл день. Собеседник рассказывает и говорит, что завтра день в лесу. Спроси, что ребёнку взять с собой и когда группа вернётся. Потом поменяйтесь ролями.",
  },
  "sick-call": {
    de: "Ruf früh in der Schule an und melde dein Kind krank. Dein Gegenüber fragt, wie lange es zu Hause bleibt, und erwähnt eine Prüfung am Freitag. Frag, ob man sie nachholen kann. Tauscht danach die Rollen.",
    en: "Call the school early and report your child sick. Your partner asks how long they will stay at home and mentions a test on Friday. Ask whether it can be taken later. Then swap roles.",
    fr: "Appelle l’école tôt le matin et annonce que ton enfant est malade. L’autre personne demande combien de temps l’enfant restera à la maison et parle d’un test vendredi. Demande s’il peut être rattrapé. Puis échangez les rôles.",
    it: "Chiama la scuola di buon’ora e annuncia che tuo figlio o tua figlia non sta bene. L’altra persona chiede quanto tempo resterà a casa e parla di una verifica venerdì. Chiedi se si può recuperare. Poi scambiatevi i ruoli.",
    rm: "Telefonescha baud a la scola ed annunzia che tes uffant è malsaun. L’autra persuna dumonda quant ditg ch’el resta a chasa e discurra d’in test venderdi. Dumonda sch’ins po far il test pli tard. Lura barattai las rollas.",
    ru: "Позвони рано утром в школу и сообщи, что ребёнок болеет. Собеседник спрашивает, сколько дней ребёнок пробудет дома, и упоминает контрольную в пятницу. Спроси, можно ли написать её позже. Потом поменяйтесь ролями.",
  },
  "parents-evening": {
    de: "Am Elternabend erzählt die Lehrerin von Hausaufgaben und vom Klassenlager. Frag, was das Lager kostet und wie du sie am besten erreichst. Tauscht danach die Rollen.",
    en: "At the parents' evening the teacher talks about homework and the class camp. Ask what the camp costs and how best to reach her. Then swap roles.",
    fr: "À la soirée de parents, l’enseignante parle des devoirs et du camp de classe. Demande combien coûte le camp et comment la joindre le plus facilement. Puis échangez les rôles.",
    it: "Alla serata dei genitori la docente parla dei compiti e del campo scuola. Chiedi quanto costa il campo e come contattarla al meglio. Poi scambiatevi i ruoli.",
    rm: "A la saira da geniturs discurra la scolasta da las lezchas e dal lager da classa. Dumonda quant che il lager custa e co contactar la scolasta. Lura barattai las rollas.",
    ru: "На родительском собрании учительница рассказывает о домашних заданиях и о классном лагере. Спроси, сколько стоит лагерь и как лучше с ней связаться. Потом поменяйтесь ролями.",
  },
  playground: {
    de: "Auf dem Spielplatz fragt dich jemand, ob du neu in der Gemeinde bist, und lädt euch für Mittwochnachmittag ein. Sag zu und frag, was du mitbringen darfst. Tauscht danach die Rollen.",
    en: "At the playground someone asks whether you are new here and invites you over for Wednesday afternoon. Accept and ask what you may bring. Then swap roles.",
    fr: "Au parc de jeux, quelqu’un te demande si tu viens d’arriver dans la commune et vous invite mercredi après-midi. Accepte et demande ce que tu peux apporter. Puis échangez les rôles.",
    it: "Al parco giochi qualcuno ti chiede se abiti da poco nel comune e vi invita per mercoledì pomeriggio. Accetta e chiedi che cosa puoi portare. Poi scambiatevi i ruoli.",
    rm: "Sin la plazza da giugar ta dumonda insatgi sche ti abiteschas dapi pauc en la vischnanca ed envida tai e tes uffant per mesemna suentermezdi. Accepta e dumonda tge che ti pos purtar. Lura barattai las rollas.",
    ru: "На детской площадке кто-то спрашивает, давно ли ты здесь живёшь, и приглашает вас в гости в среду после обеда. Согласись и спроси, что можно принести. Потом поменяйтесь ролями.",
  },
  "team-meeting": {
    de: "Schlage im Team eine Aufgabe vor. Dein Gegenüber fragt nach der Frist. Einigt euch und tauscht die Rollen.",
    en: "Suggest a task at a team meeting. Your partner asks about the deadline. Agree on a deadline and swap roles.",
    fr: "Propose une tâche en réunion d’équipe. L’autre personne demande le délai. Mettez-vous d’accord sur un délai et échangez les rôles.",
    it: "Proponi un compito alla riunione del team. L’altra persona chiede la scadenza. Accordatevi su una scadenza e scambiatevi i ruoli.",
    rm: "Propona ina incumbensa en la sesida dal team. L’autra persuna dumonda il termin. Fixai in termin e barattai las rollas.",
    ru: "Предложи задачу на совещании команды. Собеседник спрашивает о сроке. Договоритесь о сроке и поменяйтесь ролями.",
  },
};

/**
 * `after`: the lesson this one builds on, and `why`, one line a learner can
 * read on the path (L03). Authored from the two lessons' own aims above, no
 * further claim: a prerequisite orders the path and never locks a lesson
 * («Skip, I know this» marks it done).
 */
export const ZURICH_LESSONS: Record<string, { focus: LessonFocus; after?: string; why?: Texts } & Texts> = {
  neighbours: {
    focus: "understand",
    de: "Erkenne, wo jemand wohnt.",
    en: "Work out where someone lives.",
    fr: "Comprends où quelqu’un habite.",
    it: "Capisci dove abita qualcuno.",
    rm: "Chapescha nua ch’insatgi abitescha.",
    ru: "Пойми, где живёт человек.",
  },
  "small-talk": {
    focus: "respond",
    de: "Halte ein kurzes Gespräch mit einer Rückfrage in Gang.",
    en: "Keep a short conversation going with a follow-up question.",
    fr: "Fais durer une courte conversation avec une question en retour.",
    it: "Porta avanti una breve conversazione con una domanda a tua volta.",
    rm: "Cuntinuescha in curt discurs cun ina dumonda.",
    ru: "Поддержи короткий разговор встречным вопросом.",
    after: "neighbours",
    why: {
      de: "Erst verstehst du, wo jemand wohnt; dann hältst du das Gespräch mit einer Rückfrage selbst in Gang.",
      en: "First you understand where someone lives; then you keep the conversation going yourself with a follow-up question.",
      fr: "D’abord tu comprends où quelqu’un habite ; ensuite tu fais toi-même durer la conversation avec une question en retour.",
      it: "Prima capisci dove abita qualcuno; poi porti avanti tu la conversazione con una domanda a tua volta.",
      rm: "L’emprim chapeschas ti nua ch’insatgi abitescha; lura cuntinueschas ti il discurs cun ina dumonda.",
      ru: "Сначала ты понимаешь, где живёт человек; потом уже ты поддерживаешь разговор встречным вопросом.",
    },
  },
  apero: {
    focus: "transfer",
    de: "Vereinbare eine Uhrzeit für einen Apéro.",
    en: "Agree on a time for an apéro.",
    fr: "Fixe une heure pour un apéro.",
    it: "Fissa un orario per un aperitivo.",
    rm: "Fixescha ina ura per in apéro.",
    ru: "Договорись о времени аперитива.",
    after: "small-talk",
    why: {
      de: "Eine Einladung zum Apéro kommt in einem Gespräch, das schon läuft: Darum zuerst das kurze Gespräch.",
      en: "An invitation to an apéro comes up in a conversation that is already going: so the short conversation comes first.",
      fr: "Une invitation à l’apéro arrive dans une conversation déjà lancée : c’est pourquoi la courte conversation vient d’abord.",
      it: "Un invito all’aperitivo arriva in una conversazione già avviata: per questo prima viene la breve conversazione.",
      rm: "In’invitaziun ad in apéro vegn en in discurs ch’è gia en curs: perquai vegn l’emprim il curt discurs.",
      ru: "Приглашение на аперитив звучит в разговоре, который уже идёт: поэтому сначала короткий разговор.",
    },
  },
  "at-work": {
    focus: "understand",
    de: "Verstehe eine kurze Anweisung bei der Arbeit.",
    en: "Follow a short instruction at work.",
    fr: "Comprends une courte consigne au travail.",
    it: "Segui una breve istruzione al lavoro.",
    rm: "Chapescha ina curta instrucziun a la lavur.",
    ru: "Пойми короткое указание на работе.",
  },
  "coffee-break": {
    focus: "respond",
    de: "Schlage eine Pause vor und antworte auf einen Gegenvorschlag.",
    en: "Suggest a break and answer a counterproposal.",
    fr: "Propose une pause et réponds à une contre-proposition.",
    it: "Proponi una pausa e rispondi a una controproposta.",
    rm: "Propona ina pausa e respunda ad ina cuntraproposta.",
    ru: "Предложи перерыв и ответь на встречное предложение.",
    after: "at-work",
    why: {
      de: "Erst verstehst du eine kurze Anweisung; dann antwortest du selbst auf einen Gegenvorschlag.",
      en: "First you follow a short instruction; then you answer a counterproposal yourself.",
      fr: "D’abord tu comprends une courte consigne ; ensuite tu réponds toi-même à une contre-proposition.",
      it: "Prima segui una breve istruzione; poi rispondi tu a una controproposta.",
      rm: "L’emprim chapeschas ti ina curta instrucziun; lura respundas ti ad ina cuntraproposta.",
      ru: "Сначала ты понимаешь короткое указание; потом уже ты отвечаешь на встречное предложение.",
    },
  },
  handover: {
    focus: "understand",
    de: "Verstehe, was bei einer Übergabe weitergegeben wird.",
    en: "Follow what a colleague passes on at a handover.",
    fr: "Comprends ce qu’on te transmet lors d’une relève.",
    it: "Segui quello che ti passano a un passaggio di consegne.",
    rm: "Chapescha tge ch’ins dat vinavant tar ina surdada.",
    ru: "Пойми, что коллеги сообщают тебе при пересменке.",
  },
  "first-day": {
    focus: "respond",
    de: "Begrüsse eine neue Bewohnerin und antworte auf ihre ersten Fragen.",
    en: "Welcome a new resident and answer her first questions.",
    fr: "Accueille une nouvelle résidente et réponds à ses premières questions.",
    it: "Accogli una nuova ospite e rispondi alle sue prime domande.",
    rm: "Di bainvegni ad ina nova abitanta e respunda a sias emprimas dumondas.",
    ru: "Встреть новую жительницу и ответь на её первые вопросы.",
  },
  "morning-care": {
    focus: "understand",
    de: "Verstehe am Morgen, was jemand möchte: aufstehen, duschen oder liegen bleiben.",
    en: "Understand in the morning what someone wants: to get up, shower or stay in bed.",
    fr: "Comprends le matin ce que quelqu’un veut : se lever, se doucher ou rester au lit.",
    it: "Capisci al mattino che cosa vuole qualcuno: alzarsi, fare la doccia o restare a letto.",
    rm: "Chapescha la damaun tge ch’insatgi vul: star si, ir sut la duscha u restar en letg.",
    ru: "Пойми утром, чего хочет человек: встать, принять душ или полежать в постели.",
  },
  "washing-dressing": {
    focus: "respond",
    de: "Frag beim Waschen und Anziehen, bevor du etwas machst, und sag, was als Nächstes kommt.",
    en: "Ask before you help with washing and dressing, and say what comes next.",
    fr: "Demande avant d’aider à la toilette et à l’habillage, et dis ce qui vient ensuite.",
    it: "Chiedi prima di aiutare a lavarsi e vestirsi, e di’ che cosa viene dopo.",
    rm: "Dumonda l’emprim, e lura gida a sa lavar e sa vestgir; di tge che vegn sco proxim.",
    ru: "Спрашивай, прежде чем помочь умыться и одеться, и говори, что будет дальше.",
  },
  meals: {
    focus: "understand",
    de: "Verstehe, ob jemand Hunger hat, was er mag und was nicht.",
    en: "Understand whether someone is hungry, and what they like and do not.",
    fr: "Comprends si une personne a faim, ce qu’elle aime et ce qu’elle n’aime pas.",
    it: "Capisci se una persona ha fame, che cosa le piace e che cosa no.",
    rm: "Chapescha sch’ina persuna ha fom, tge ch’ella ha gugent e tge betg.",
    ru: "Пойми, хочет ли человек есть, что он любит, а что нет.",
  },
  "medication-round": {
    focus: "respond",
    de: "Antworte freundlich, wenn jemand bei den Tabletten nachfragt oder nicht mag.",
    en: "Answer kindly when someone asks about their tablets or does not want them.",
    fr: "Réponds avec gentillesse quand quelqu’un pose des questions sur ses comprimés ou n’en veut pas.",
    it: "Rispondi con gentilezza quando qualcuno chiede delle sue pastiglie o non le vuole.",
    rm: "Respunda amiaivlamain, cura ch’insatgi dumonda da sias pastiglias u na vul betg prender pastiglias.",
    ru: "Отвечай приветливо, когда человек спрашивает о своих таблетках или не хочет их принимать.",
  },
  pain: {
    focus: "understand",
    de: "Verstehe, wo und wie es jemandem weh tut.",
    en: "Understand where and how someone is in pain.",
    fr: "Comprends où et comment quelqu’un a mal.",
    it: "Capisci dove e come qualcuno ha dolore.",
    rm: "Chapescha nua e co ch’i fa mal ad insatgi.",
    ru: "Пойми, где и как у человека болит.",
  },
  "pain-detail": {
    focus: "transfer",
    de: "Frag Ort, Beginn und Stärke des Schmerzes ab und gib es weiter.",
    en: "Ask where, since when and how badly it hurts, and pass it on.",
    fr: "Demande où, depuis quand et à quel point ça fait mal, et transmets-le.",
    it: "Chiedi dove, da quando e quanto fa male, e riferiscilo.",
    rm: "Dumonda nua, dapi cura e quant fitg ch’i fa mal, e dà vinavant l’infurmaziun.",
    ru: "Спроси, где, с каких пор и насколько сильно болит, и передай это дальше.",
    after: "pain",
    why: {
      de: "Erst verstehst du, wo und wie es weh tut; dann fragst du selbst nach und gibst es weiter.",
      en: "First you understand where and how it hurts; then you ask yourself and pass it on.",
      fr: "D’abord tu comprends où et comment ça fait mal ; ensuite tu poses toi-même les questions et tu transmets.",
      it: "Prima capisci dove e come fa male; poi chiedi tu e riferisci.",
      rm: "L’emprim chapeschas ti nua e co ch’i fa mal; lura dumondas ti e das vinavant l’infurmaziun.",
      ru: "Сначала ты понимаешь, где и как болит; потом уже ты задаёшь вопросы и передаёшь ответ дальше.",
    },
  },
  "doctor-rounds": {
    focus: "transfer",
    de: "Berichte bei der Visite kurz, wie es jemandem geht.",
    en: "Report briefly on the doctor's round how someone is.",
    fr: "Lors de la visite médicale, dis brièvement comment va une personne.",
    it: "Durante il giro visite riferisci in breve come sta una persona.",
    rm: "Di curt tar la visita co ch’i va ad ina persuna.",
    ru: "Кратко расскажи на обходе, как себя чувствует человек.",
    after: "pain-detail",
    why: {
      de: "Was du über Schmerzen abfragst und weitergibst, berichtest du bei der Visite.",
      en: "What you ask about pain and pass on is what you report on the doctor's round.",
      fr: "Ce que tu demandes sur la douleur et transmets, c’est ce que tu rapportes lors de la visite médicale.",
      it: "Quello che chiedi sul dolore e riferisci è ciò che racconti durante il giro visite.",
      rm: "Quai che ti dumondas davart las dolurs e das vinavant, raquintas ti tar la visita.",
      ru: "То, что ты спрашиваешь о боли и передаёшь дальше, ты и рассказываешь на обходе.",
    },
  },
  visitors: {
    focus: "respond",
    de: "Empfange Besuch und zeig den Weg.",
    en: "Welcome visitors and show them the way.",
    fr: "Accueille les visites et montre-leur le chemin.",
    it: "Accogli chi viene in visita e mostra la strada.",
    rm: "Di bainvegni a visitas e mussa la via.",
    ru: "Встречай посетителей и показывай дорогу.",
  },
  "evening-unrest": {
    focus: "understand",
    de: "Verstehe, was hinter «Ich will nach Hause» steckt, wenn es abends unruhig wird.",
    en: "Understand what lies behind «I want to go home» when evenings get restless.",
    fr: "Comprends ce qui se cache derrière «Je veux rentrer chez moi» quand le soir devient agité.",
    it: "Capisci che cosa c’è dietro «Voglio andare a casa» quando la sera diventa agitata.",
    rm: "Chapescha tge che stat davos «Jau vi ir a chasa», cura che la saira daventa inquieta.",
    ru: "Пойми, что стоит за словами «Я хочу домой», когда вечером становится неспокойно.",
  },
  "at-the-door": {
    focus: "respond",
    de: "Antworte ruhig, wenn jemand an der Tür hinaus will.",
    en: "Answer calmly when someone at the door wants to go out.",
    fr: "Réponds calmement quand quelqu’un, à la porte, veut sortir.",
    it: "Rispondi con calma quando qualcuno alla porta vuole uscire.",
    rm: "Respunda cun pazienza, cura ch’insatgi vul ir ora tar l’isch.",
    ru: "Отвечай спокойно, когда кто-то у двери хочет выйти.",
  },
  "night-check": {
    focus: "understand",
    de: "Verstehe in der Nacht, was jemand braucht.",
    en: "Understand at night what someone needs.",
    fr: "Comprends la nuit ce dont quelqu’un a besoin.",
    it: "Capisci di notte di che cosa ha bisogno qualcuno.",
    rm: "Chapescha la notg tge ch’insatgi dovra.",
    ru: "Пойми ночью, что нужно человеку.",
  },
  "relative-phone": {
    focus: "transfer",
    de: "Kläre am Telefon, wann jemand zu Besuch kommen kann.",
    en: "Clarify over the phone when someone can visit.",
    fr: "Clarifie au téléphone quand quelqu’un peut venir en visite.",
    it: "Chiarisci al telefono quando qualcuno può venire in visita.",
    rm: "Sclerescha al telefon cura ch’insatgi po vegnir en visita.",
    ru: "Выясни по телефону, когда кто-то может прийти в гости.",
  },
  appointment: {
    focus: "understand",
    de: "Verstehe am Telefon, wann dein Termin ist und was die Praxis wissen will.",
    en: "Understand on the phone when your appointment is and what the practice needs to know.",
    fr: "Comprends au téléphone quand est ton rendez-vous et ce que le cabinet doit savoir.",
    it: "Capisci al telefono quando è il tuo appuntamento e che cosa vuole sapere lo studio.",
    rm: "Chapescha al telefon cura che tes termin è e tge che la pratica vul savair.",
    ru: "Пойми по телефону, когда у тебя приём и что хотят знать в кабинете врача.",
  },
  doctor: {
    focus: "respond",
    de: "Sag beim Arzt, was dir fehlt und seit wann, und antworte auf seine Fragen.",
    en: "Tell the doctor what is wrong and since when, and answer their questions.",
    fr: "Dis au médecin ce qui ne va pas et depuis quand, et réponds à ses questions.",
    it: "Di’ al medico che cosa non va e da quando, e rispondi alle sue domande.",
    rm: "Di al medi tge che na va betg e dapi cura, e respunda a sias dumondas.",
    ru: "Скажи врачу, что тебя беспокоит и с каких пор, и ответь на вопросы.",
    after: "appointment",
    why: {
      de: "Erst verstehst du am Telefon, wann dein Termin ist; dann sagst du beim Arzt selbst, was dir fehlt.",
      en: "First you understand on the phone when your appointment is; then you tell the doctor yourself what is wrong.",
      fr: "D’abord tu comprends au téléphone quand est ton rendez-vous ; ensuite tu dis toi-même au médecin ce qui ne va pas.",
      it: "Prima capisci al telefono quando è il tuo appuntamento; poi dici tu al medico che cosa non va.",
      rm: "L’emprim chapeschas ti al telefon cura che tes termin è; lura dis ti al medi tge che na va betg.",
      ru: "Сначала ты понимаешь по телефону, когда у тебя приём; потом уже ты говоришь врачу, что тебя беспокоит.",
    },
  },
  pharmacy: {
    focus: "understand",
    de: "Verstehe in der Apotheke, ob dein Mittel da ist und wann du es abholen kannst.",
    en: "Understand at the pharmacy whether your medicine is in stock and when to collect it.",
    fr: "Comprends à la pharmacie si ton médicament est en stock et quand venir le chercher.",
    it: "Capisci in farmacia se il tuo medicamento è disponibile e quando ritirarlo.",
    rm: "Chapescha en l’apoteca sche tes medicament è sin lager e cura ch’el è pront.",
    ru: "Пойми в аптеке, есть ли твоё лекарство в наличии и когда его можно забрать.",
  },
  emergency: {
    focus: "transfer",
    de: "Erkläre am Notfall, was passiert ist, wo es weh tut und seit wann.",
    en: "Explain at the emergency desk what happened, where it hurts and since when.",
    fr: "Explique aux urgences ce qui s’est passé, où ça fait mal et depuis quand.",
    it: "Spiega al pronto soccorso che cosa è successo, dove fa male e da quando.",
    rm: "Explitga a l’urgenza tge ch’è capità, nua ch’i fa mal e dapi cura.",
    ru: "Объясни в приёмном отделении, что случилось, где болит и с каких пор.",
    after: "doctor",
    why: {
      de: "Beim Arzt sagst du, was dir fehlt und seit wann; am Notfall sagst du dasselbe, ohne Termin.",
      en: "At the doctor's you say what is wrong and since when; at the emergency desk you say the same, without an appointment.",
      fr: "Chez le médecin, tu dis ce qui ne va pas et depuis quand ; aux urgences, tu dis la même chose, sans rendez-vous.",
      it: "Dal medico dici che cosa non va e da quando; al pronto soccorso dici la stessa cosa, senza appuntamento.",
      rm: "Tar il medi dis ti tge che na va betg e dapi cura; a l’urgenza dis ti il medem, senza termin.",
      ru: "У врача ты говоришь, что тебя беспокоит и с каких пор; в приёмном отделении ты говоришь то же самое, но без записи.",
    },
  },
  "new-doctor": {
    focus: "respond",
    de: "Frag am Telefon nach einem Termin, auch wenn die erste Praxis voll ist.",
    en: "Ask for an appointment on the phone, even when the first practice is full.",
    fr: "Demande un rendez-vous au téléphone, même quand le premier cabinet est complet.",
    it: "Chiedi un appuntamento al telefono, anche quando il primo studio è al completo.",
    rm: "Dumonda al telefon in termin, er sche l’emprima pratica è plaina.",
    ru: "Попроси по телефону о приёме, даже если в первом кабинете нет мест.",
    after: "appointment",
    why: {
      de: "Erst verstehst du am Telefon, wann dein Termin ist und was die Praxis wissen will; dann fragst du selbst nach einem Termin, auch wenn die erste Praxis voll ist.",
      en: "First you understand on the phone when your appointment is and what the practice needs to know; then you ask for an appointment yourself, even when the first practice is full.",
      fr: "D’abord tu comprends au téléphone quand est ton rendez-vous et ce que le cabinet doit savoir ; ensuite tu demandes toi-même un rendez-vous, même quand le premier cabinet est complet.",
      it: "Prima capisci al telefono quando è il tuo appuntamento e che cosa vuole sapere lo studio; poi chiedi tu un appuntamento, anche quando il primo studio è al completo.",
      rm: "L’emprim chapeschas ti al telefon cura che tes termin è e tge che la pratica vul savair; lura dumondas ti in termin, er sche l’emprima pratica è plaina.",
      ru: "Сначала ты понимаешь по телефону, когда у тебя приём и что хотят знать в кабинете; потом уже ты просишь о приёме, даже если в первом кабинете нет мест.",
    },
  },
  "health-insurance": {
    focus: "understand",
    de: "Verstehe am Telefon, was die Krankenkasse zu Franchise und Prämie sagt.",
    en: "Understand what the health insurer says about the deductible and the premium on the phone.",
    fr: "Comprends au téléphone ce que la caisse maladie dit de la franchise et de la prime.",
    it: "Capisci al telefono che cosa dice la cassa malati sulla franchigia e sul premio.",
    rm: "Chapescha al telefon tge che la cassa da malsauns di davart la franchisa e la premia.",
    ru: "Пойми по телефону, что больничная касса говорит о франшизе и страховом взносе.",
  },
  "school-parents": {
    focus: "understand",
    de: "Verstehe, was dir der Kindergarten beim Abholen mitteilt.",
    en: "Understand what the kindergarten tells you at pick-up.",
    fr: "Comprends ce que l’école enfantine te dit quand tu viens chercher ton enfant.",
    it: "Capisci che cosa ti dicono alla scuola dell’infanzia all’uscita.",
    rm: "Chapescha tge che la scolina ta di, cura che ti vas a prender tes uffant.",
    ru: "Пойми, что тебе говорят в детском саду, когда ты забираешь ребёнка.",
  },
  "kindergarten-pickup": {
    focus: "respond",
    de: "Frag beim Abholen nach dem Tag und was morgen mitkommen muss.",
    en: "Ask at pick-up how the day went and what to bring tomorrow.",
    fr: "Quand tu viens chercher ton enfant, demande comment s’est passée la journée et ce qu’il faut apporter demain.",
    it: "All’uscita chiedi com’è andata la giornata e che cosa portare domani.",
    rm: "Dumonda, cura che ti vas a prender tes uffant, co ch’è stà il di e tge ch’i dovra damaun.",
    ru: "Забирая ребёнка, спроси, как прошёл день и что взять с собой завтра.",
    after: "school-parents",
    why: {
      de: "Erst verstehst du, was dir der Kindergarten beim Abholen mitteilt; dann fragst du selbst nach dem Tag und was morgen mitkommen muss.",
      en: "First you understand what the kindergarten tells you at pick-up; then you ask yourself how the day went and what to bring tomorrow.",
      fr: "D’abord tu comprends ce que l’école enfantine te dit quand tu viens chercher ton enfant ; ensuite tu demandes toi-même comment s’est passée la journée et ce qu’il faut apporter demain.",
      it: "Prima capisci che cosa ti dicono alla scuola dell’infanzia all’uscita; poi chiedi tu com’è andata la giornata e che cosa portare domani.",
      rm: "L’emprim chapeschas ti tge che la scolina ta di; lura dumondas ti co ch’è stà il di e tge ch’i dovra damaun.",
      ru: "Сначала ты понимаешь, что тебе говорят в детском саду, когда ты забираешь ребёнка; потом уже ты спрашиваешь, как прошёл день и что взять с собой завтра.",
    },
  },
  "sick-call": {
    focus: "respond",
    de: "Melde dein Kind am Telefon krank und kläre, was es verpasst.",
    en: "Report your child sick on the phone and clarify what they will miss.",
    fr: "Annonce au téléphone que ton enfant est malade et clarifie ce qu’il va manquer.",
    it: "Annuncia al telefono che tuo figlio o tua figlia non sta bene e chiarisci che cosa perderà a scuola.",
    rm: "Annunzia al telefon che tes uffant è malsaun e sclerescha tge ch’el perda a scola.",
    ru: "Сообщи по телефону, что ребёнок болеет, и выясни, что он пропустит.",
  },
  "parents-evening": {
    focus: "understand",
    de: "Verstehe am Elternabend, was zu Hausaufgaben, Lager und Kontakt gesagt wird.",
    en: "Understand what is said at the parents' evening about homework, camp and how to get in touch.",
    fr: "Comprends ce qui est dit à la soirée de parents sur les devoirs, le camp et la façon de prendre contact.",
    it: "Capisci che cosa si dice alla serata dei genitori sui compiti, sul campo scuola e su come mettersi in contatto.",
    rm: "Chapescha tge ch’ins di a la saira da geniturs davart las lezchas, il lager e co prender contact.",
    ru: "Пойми, что говорят на родительском собрании о домашних заданиях, лагере и о том, как связаться с учительницей.",
  },
  playground: {
    focus: "transfer",
    de: "Nimm auf dem Spielplatz eine Einladung an und kläre, wann und was du mitbringst.",
    en: "Accept an invitation at the playground and clarify when and what to bring.",
    fr: "Accepte une invitation au parc de jeux et clarifie quand venir et quoi apporter.",
    it: "Accetta un invito al parco giochi e chiarisci quando andare e che cosa portare.",
    rm: "Accepta in’invitaziun sin la plazza da giugar e sclerescha cura che ti vegns e tge che ti portas.",
    ru: "Прими приглашение на детской площадке и уточни, когда прийти и что принести.",
    after: "kindergarten-pickup",
    why: {
      de: "Beim Abholen fragst du, was morgen mitkommen muss; auf dem Spielplatz klärst du selbst, wann du kommst und was du mitbringst.",
      en: "At pick-up you ask what to bring tomorrow; at the playground you clarify yourself when you come and what you bring.",
      fr: "Quand tu viens chercher ton enfant, tu demandes ce qu’il faut apporter demain ; au parc de jeux, tu clarifies toi-même quand tu viens et ce que tu apportes.",
      it: "All’uscita chiedi che cosa portare domani; al parco giochi chiarisci tu quando vieni e che cosa porti.",
      rm: "Cura che ti vas a prender tes uffant, dumondas ti tge ch’i dovra damaun; sin la plazza da giugar sclereschas ti cura che ti vegns e tge che ti portas.",
      ru: "Забирая ребёнка, ты спрашиваешь, что взять с собой завтра; на детской площадке уже ты уточняешь, когда придёшь и что принесёшь.",
    },
  },
  "team-meeting": {
    focus: "transfer",
    de: "Kläre im Team, was bis wann erledigt werden soll.",
    en: "Clarify what needs to be done by when at a team meeting.",
    fr: "Clarifie en réunion d’équipe ce qui doit être fait et pour quand.",
    it: "Chiarisci alla riunione del team che cosa va fatto ed entro quando.",
    rm: "Sclerescha en la sesida dal team tge che sto vegnir fatg e fin cura.",
    ru: "Выясни на совещании команды, что нужно сделать и к какому сроку.",
    after: "coffee-break",
    why: {
      de: "Bei der Pause einigst du dich auf eine Uhrzeit; im Team einigst du dich auf eine Frist.",
      en: "At the break you agree on a time; at the team meeting you agree on a deadline.",
      fr: "À la pause, tu te mets d’accord sur une heure ; en réunion d’équipe, tu te mets d’accord sur un délai.",
      it: "In pausa ti accordi su un orario; alla riunione del team ti accordi su una scadenza.",
      rm: "En la pausa fixeschas ti ina ura; en la sesida dal team fixeschas ti in termin.",
      ru: "На перерыве ты договариваешься о времени; на совещании команды — о сроке.",
    },
  },
};

export const ZURICH_CHECKPOINTS: Record<string, Texts> = {
  care: {
    de: "Eine Kollegin sagt dir bei einer fiktiven Übergabe, dass sich die Besuchszeit geändert hat. Frag nach der neuen Uhrzeit und sag ihr, was du der anrufenden Person mitteilst.",
    en: "At a fictional handover, a colleague says the visiting time has changed. Ask for the new time and repeat what you’ll tell the caller.",
    fr: "Lors d’une relève fictive, une collègue te dit que l’heure de visite a changé. Demande la nouvelle heure et répète ce que tu diras à la personne qui appelle.",
    it: "In un passaggio di consegne inventato, una collega ti dice che l’orario di visita è cambiato. Chiedi il nuovo orario e ripeti che cosa dirai alla persona che chiama.",
    rm: "Tar ina surdada fictiva ta di ina collega ch’i dat ina nova ura da visita. Dumonda la nova ura e repeta tge che ti dis a la persuna che telefonescha.",
    ru: "На вымышленной передаче смены коллега говорит, что время посещения изменилось. Спроси новое время и повтори, что ты скажешь человеку, который звонит.",
  },
  work: {
    de: "Eine Kollegin ändert kurz vor Feierabend zwei Aufgaben. Frag nach, welche zuerst kommt, und fasse die neue Reihenfolge zusammen.",
    en: "A colleague changes two tasks just before the end of the shift. Ask which comes first and repeat back the new order.",
    fr: "Juste avant la fin du service, une collègue modifie deux tâches. Demande laquelle passe en premier et répète le nouvel ordre.",
    it: "Poco prima della fine del turno una collega cambia due compiti. Chiedi quale viene prima e ripeti il nuovo ordine.",
    rm: "Curt avant la fin da la lavur mida ina collega duas incumbensas. Dumonda tgenina che vegn l’emprim e repeta la nova successiun.",
    ru: "Незадолго до конца смены коллега меняет две задачи. Спроси, какая идёт первой, и повтори новый порядок.",
  },
  health: {
    de: "Die Praxis ruft an und verschiebt deinen Termin. Sag, dass du seit gestern Fieber hast, frag nach dem neuen Tag und wiederhole, wann du kommst.",
    en: "The practice calls to move your appointment. Say you have had a fever since yesterday, ask for the new day and repeat back when you'll come.",
    fr: "Le cabinet appelle pour déplacer ton rendez-vous. Dis que tu as de la fièvre depuis hier, demande le nouveau jour et répète quand tu viendras.",
    it: "Lo studio chiama per spostare il tuo appuntamento. Di’ che hai la febbre da ieri, chiedi il nuovo giorno e ripeti quando vieni.",
    rm: "La pratica telefonescha per spustar tes termin. Di che ti has febra dapi ier, dumonda il nov di e repeta cura che ti vegns.",
    ru: "Из кабинета врача звонят, чтобы перенести твой приём. Скажи, что у тебя со вчерашнего дня температура, спроси о новом дне и повтори, когда ты придёшь.",
  },
  appointments: {
    de: "Die Praxis ruft an und verschiebt deinen Termin. Frag nach, wann genau, bitte darum, es zu wiederholen, und bestätige den neuen Tag.",
    en: "The practice calls to move your appointment. Ask exactly when, ask them to repeat it, and confirm the new day.",
    fr: "Le cabinet appelle pour déplacer ton rendez-vous. Demande quand exactement, fais-le répéter et confirme le nouveau jour.",
    it: "Lo studio chiama per spostare il tuo appuntamento. Chiedi quando esattamente, fatti ripetere la data e conferma il nuovo giorno.",
    rm: "La pratica telefonescha per spustar tes termin. Dumonda cura exactamain, dumonda da repeter e conferma il nov di.",
    ru: "Из кабинета врача звонят, чтобы перенести твой приём. Спроси, когда именно, попроси повторить и подтверди новый день.",
  },
  school: {
    de: "Die Lehrerin ruft an: Der Ausflug ist verschoben. Frag nach dem neuen Tag und was dein Kind mitbringen muss, und wiederhole es.",
    en: "The teacher calls: the outing has been moved. Ask for the new day and what your child needs to bring, and repeat it back.",
    fr: "L’enseignante appelle : la sortie est reportée. Demande le nouveau jour et ce que ton enfant doit apporter, puis répète-le.",
    it: "La docente chiama: la gita è stata spostata. Chiedi il nuovo giorno e che cosa deve portare tuo figlio o tua figlia, e ripetilo.",
    rm: "La scolasta telefonescha: l’excursiun è spustada. Dumonda il nov di e tge che tes uffant sto prender cun sai, e repeta quai.",
    ru: "Звонит учительница: экскурсию перенесли. Спроси о новом дне и о том, что ребёнку нужно взять с собой, и повтори.",
  },
  conversation: {
    de: "Eine Nachbarin lädt dich ein. Du kannst erst später kommen. Schlag eine andere Zeit vor und bestätige, worauf ihr euch geeinigt habt.",
    en: "A neighbour invites you over. You can only come later. Suggest another time and confirm what you agreed on.",
    fr: "Une voisine t’invite. Tu ne peux venir que plus tard. Propose une autre heure et confirme ce que vous avez décidé.",
    it: "Una vicina ti invita. Puoi venire soltanto più tardi. Proponi un altro orario e conferma che cosa avete deciso.",
    rm: "Ina vischina t’envida. Ti pos vegnir pir pli tard. Propona in’autra ura e conferma tge che vus avais fixà.",
    ru: "Соседка приглашает тебя в гости. Ты можешь прийти только позже. Предложи другое время и подтверди, о чём вы договорились.",
  },
};

export function zurichConversationPrompt(
  lesson: unknown, checkpoint: unknown, language: "de" | "en",
): string | undefined {
  if (typeof checkpoint === "string" && Object.hasOwn(ZURICH_CHECKPOINTS, checkpoint)) {
    const task = ZURICH_CHECKPOINTS[checkpoint]![language];
    return language === "de"
      ? `Spiele in Züridütsch die andere Rolle in dieser Situation: ${task} Beginne mit deinem ersten Satz. Warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
      : `Play the other role in Zürich German in this situation: ${task} Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
  }
  if (typeof lesson !== "string" || !Object.hasOwn(ZURICH_ROLE_PLAYS, lesson)) return undefined;
  const task = ZURICH_ROLE_PLAYS[lesson]![language];
  return language === "de"
    ? `Lass uns dieses Rollenspiel auf Züridütsch üben. Übernimm die andere Rolle und warte nach jedem kurzen Beitrag auf meine Antwort. ${task}`
    : `Let's practise this role-play in Zürich German. Take the other role and wait for my reply after each short turn. ${task}`;
}
