import type { LearningPath, LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * The English course's guided paths: work, the way, and people. A path only
 * orders the scenes (`lib/situations/packs/en-*.ts`). Written in every
 * language the course is explained in (`course/explained.ts`), and in English.
 */
const COURSE = "en";

export const EN_PATHS: readonly LearningPath[] = [
  {
    id: "english-at-work",
    goals: ["start"],
    title: { de: "Englisch im Team", en: "English in the team", fr: "L’anglais en équipe", it: "L’inglese nel team" },
    course: COURSE,
    reasons: ["work", "care"],
    interests: ["work"],
    immediate: ["meeting", "call"],
    lessons: ["at-work", "coffee-break", "team-meeting", "video-call", "office-phone", "review-talk"],
  },
  {
    id: "english-job",
    title: { de: "Bewerben auf Englisch", en: "Applying for a job in English", fr: "Postuler en anglais", it: "Candidarsi in inglese" },
    course: COURSE,
    reasons: ["work"],
    lessons: ["job-interview", "at-work"],
  },
  {
    id: "english-travel",
    title: { de: "Unterwegs auf Englisch", en: "Travelling in English", fr: "En voyage en anglais", it: "In viaggio in inglese" },
    course: COURSE,
    reasons: ["everyday", "moving"],
    interests: ["everyday", "food"],
    immediate: ["appointment"],
    lessons: ["airport", "hotel", "restaurant", "doctor"],
  },
  {
    id: "english-people",
    title: { de: "Mit Leuten reden", en: "Talking to people", fr: "Parler avec les gens", it: "Parlare con la gente" },
    course: COURSE,
    reasons: ["everyday", "family"],
    lessons: ["asking-the-way", "small-talk"],
  },
];

type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

export const EN_LESSONS: Record<string, Lesson> = {
  "at-work": { focus: "understand", de: "Verstehe am ersten Tag, was man dir zeigt, und frag nach, wenn ein Wort fehlt.", en: "Understand what you are shown on the first day, and ask when a word is missing.", fr: "Comprends ce qu’on te montre le premier jour, et demande quand un mot te manque.", it: "Capisci che cosa ti mostrano il primo giorno e chiedi quando ti manca una parola." },
  "coffee-break": { focus: "respond", de: "Erzähl in der Pause vom Wochenende und frag zurück.", en: "Talk about your weekend in the break and ask something back.", fr: "Raconte ton week-end à la pause et pose une question à ton tour.", it: "Racconta il tuo fine settimana in pausa e fai anche tu una domanda.", after: "at-work", why: { de: "Am ersten Tag hörst du vor allem zu; in der Pause redest du mit.", en: "On the first day you mostly listen; in the break you join in.", fr: "Le premier jour, tu écoutes surtout ; à la pause, tu participes.", it: "Il primo giorno soprattutto ascolti; in pausa partecipi." } },
  "team-meeting": { focus: "respond", de: "Sag in der Sitzung, wo du stehst, und bring einen eigenen Vorschlag ein.", en: "Say in the meeting where you stand, and make a suggestion of your own.", fr: "Dis en séance où tu en es, et fais ta propre proposition.", it: "Di’ in riunione a che punto sei e fai una tua proposta.", after: "coffee-break", why: { de: "In der Pause übst du kurze Antworten; in der Sitzung hören alle zu.", en: "The break is where you practise short answers; in the meeting everybody listens.", fr: "À la pause, tu t’exerces aux réponses courtes ; en séance, tout le monde écoute.", it: "In pausa ti eserciti con risposte brevi; in riunione ascoltano tutti." } },
  "video-call": { focus: "transfer", de: "Führ durch einen Videoanruf, auch wenn die Verbindung stockt.", en: "Lead a video call, even when the connection breaks up.", fr: "Mène un appel vidéo, même quand la connexion coupe.", it: "Conduci una videochiamata, anche quando la connessione va e viene.", after: "team-meeting", why: { de: "Die Sätze aus der Sitzung brauchst du wieder, dazu kommt die Technik.", en: "You need the sentences from the meeting again, plus the technology.", fr: "Tu as de nouveau besoin des phrases de la séance, et la technique s’y ajoute.", it: "Ti servono di nuovo le frasi della riunione, e in più c’è la tecnica." } },
  "office-phone": { focus: "respond", de: "Nimm am Telefon eine Nachricht auf: Name, Grund und Nummer.", en: "Take a message on the phone: the name, the reason and the number.", fr: "Prends un message au téléphone : le nom, le motif et le numéro.", it: "Prendi un messaggio al telefono: nome, motivo e numero." },
  "review-talk": { focus: "transfer", de: "Sag im Jahresgespräch, was dir schwerfällt, und frag nach Kurs und Lohn.", en: "Say in the yearly review what you find hard, and ask about a course and your pay.", fr: "Dis à l’entretien annuel ce qui est difficile pour toi, et renseigne-toi sur un cours et ton salaire.", it: "Di’ nel colloquio annuale che cosa ti riesce difficile e chiedi di un corso e dello stipendio.", after: "team-meeting", why: { de: "In der Sitzung sprichst du über die Arbeit; hier sprichst du über dich.", en: "In the meeting you talk about the work; here you talk about yourself.", fr: "En séance, tu parles du travail ; ici, tu parles de toi.", it: "In riunione parli del lavoro; qui parli di te." } },
  "job-interview": { focus: "respond", de: "Stell dich in einem Vorstellungsgespräch vor und stell selbst eine Frage.", en: "Introduce yourself at a job interview and ask a question of your own.", fr: "Présente-toi à un entretien d’embauche et pose toi-même une question.", it: "Presentati a un colloquio di lavoro e fai anche tu una domanda." },
  airport: { focus: "understand", de: "Verstehe am Flughafen Zeit, Flugsteig und Verspätung.", en: "Understand the time, the gate and a delay at the airport.", fr: "Comprends l’heure, la porte et un retard à l’aéroport.", it: "Capisci l’orario, l’uscita e un ritardo in aeroporto." },
  hotel: { focus: "respond", de: "Check im Hotel ein und melde, wenn im Zimmer etwas nicht geht.", en: "Check in at a hotel and say when something in the room doesn't work.", fr: "Prends ta chambre à l’hôtel et signale ce qui ne marche pas.", it: "Fai il check-in in albergo e segnala che cosa non funziona in camera.", after: "airport", why: { de: "Am Flughafen hörst du vor allem zu; im Hotel bittest du selbst um etwas.", en: "At the airport you mostly listen; at the hotel you ask for things yourself.", fr: "À l’aéroport, tu écoutes surtout ; à l’hôtel, c’est toi qui demandes.", it: "In aeroporto soprattutto ascolti; in albergo chiedi tu." } },
  restaurant: { focus: "respond", de: "Bestell im Restaurant, sag, was du nicht verträgst, und verlang die Rechnung.", en: "Order at a restaurant, say what you can't eat and ask for the bill.", fr: "Commande au restaurant, dis ce que tu ne supportes pas et demande l’addition.", it: "Ordina al ristorante, di’ che cosa non puoi mangiare e chiedi il conto." },
  doctor: { focus: "transfer", de: "Sag in einer Praxis, was dir fehlt, und versteh, wie du das Mittel nimmst.", en: "Tell a doctor what is wrong and understand how to take the medicine.", fr: "Dis au cabinet médical ce que tu as, et comprends comment prendre le médicament.", it: "Di’ in uno studio medico che cosa hai e capisci come prendere la medicina.", after: "restaurant", why: { de: "Im Restaurant hast du schon von einer Allergie gesprochen; hier zählt es wieder.", en: "You already mentioned an allergy at the restaurant; here it matters again.", fr: "Au restaurant, tu as déjà parlé d’une allergie ; ici, elle compte de nouveau.", it: "Al ristorante hai già parlato di un’allergia; qui conta di nuovo." } },
  "asking-the-way": { focus: "respond", de: "Erkläre Gästen auf Englisch den Weg.", en: "Give visitors directions in English.", fr: "Explique le chemin en anglais à des visiteurs.", it: "Spiega la strada in inglese a chi è in visita." },
  "small-talk": { focus: "transfer", de: "Lern jemanden kennen, halte das Gespräch in Gang und beende es freundlich.", en: "Meet somebody, keep the conversation going and end it kindly.", fr: "Fais connaissance, entretiens la conversation et termine-la gentiment.", it: "Conosci qualcuno, tieni viva la conversazione e chiudila con gentilezza.", after: "asking-the-way", why: { de: "Beim Weg sind es kurze Antworten; an einem Fest fragst du auch zurück.", en: "Directions are short answers; at a party you ask back as well.", fr: "Pour le chemin, les réponses sont courtes ; à une fête, tu poses aussi des questions.", it: "Per la strada bastano risposte brevi; a una festa fai anche tu domande." } },
};

const SWAP = { de: " Tauscht danach die Rollen.", en: " Then swap roles.", fr: " Échangez ensuite les rôles.", it: " Poi scambiatevi i ruoli." };
const play = (de: string, en: string, fr: string, it: string): Texts => ({ de: de + SWAP.de, en: en + SWAP.en, fr: fr + SWAP.fr, it: it + SWAP.it });

export const EN_ROLE_PLAYS: Record<string, Texts> = {
  "at-work": play("Es ist dein erster Arbeitstag. Dein Gegenüber zeigt dir Pult und Badge und lädt dich zum Mittagessen ein. Frag nach, wenn du ein Wort nicht kennst.", "It's your first day at work. Your partner shows you your desk and badge and invites you to lunch. Ask when you don't know a word.", "C’est ton premier jour de travail. L’autre personne te montre ton bureau et ton badge et t’invite à midi. Demande quand tu ne connais pas un mot.", "È il tuo primo giorno di lavoro. L’altra persona ti mostra la scrivania e il badge e ti invita a pranzo. Chiedi quando non conosci una parola."),
  "coffee-break": play("Ihr trinkt zusammen Kaffee. Dein Gegenüber fragt nach deinem Wochenende. Erzähl und frag zurück.", "You're having coffee together. Your partner asks about your weekend. Tell them and ask back.", "Vous buvez un café ensemble. L’autre personne te demande comment était ton week-end. Raconte et pose une question à ton tour.", "Bevete un caffè insieme. L’altra persona ti chiede del fine settimana. Racconta e fai anche tu una domanda."),
  "team-meeting": play("Dein Gegenüber leitet die Sitzung und fragt nach deinem Kunden. Sag, wo du stehst, und schlag eine Lösung vor, als der Start verschoben werden soll.", "Your partner runs the meeting and asks about your client. Say where you stand, and suggest a solution when the launch is about to be postponed.", "L’autre personne dirige la séance et te demande où en est ton client. Dis où tu en es, et propose une solution quand le lancement risque d’être repoussé.", "L’altra persona conduce la riunione e ti chiede del tuo cliente. Di’ a che punto sei e proponi una soluzione quando si vuole rinviare il lancio."),
  "video-call": play("Du leitest einen Videoanruf. Dein Gegenüber hört dich schlecht und sieht deinen Bildschirm nicht. Löst das Problem und beginnt.", "You lead a video call. Your partner can't hear you well and can't see your screen. Solve the problem and begin.", "Tu mènes un appel vidéo. L’autre personne t’entend mal et ne voit pas ton écran. Réglez le problème et commencez.", "Conduci una videochiamata. L’altra persona ti sente male e non vede il tuo schermo. Risolvete il problema e cominciate."),
  "office-phone": play("Dein Gegenüber ruft an und will jemanden sprechen, der nicht da ist. Nimm Namen, Grund und Nummer auf. Verwendet erfundene Angaben.", "Your partner calls and wants to speak to somebody who isn't there. Take the name, the reason and the number. Use made-up details.", "L’autre personne appelle et veut parler à quelqu’un qui n’est pas là. Note le nom, le motif et le numéro. Utilisez des données inventées.", "L’altra persona chiama e vuole parlare con qualcuno che non c’è. Prendi nome, motivo e numero. Usate dati inventati."),
  "review-talk": play("Es ist dein Jahresgespräch. Sag, was gut läuft und was dir schwerfällt, und frag nach einem Kurs.", "It's your yearly review. Say what goes well and what you find hard, and ask about a course.", "C’est ton entretien annuel. Dis ce qui va bien et ce qui est difficile pour toi, et renseigne-toi sur un cours.", "È il tuo colloquio annuale. Di’ che cosa va bene e che cosa ti riesce difficile, e chiedi di un corso."),
  "job-interview": play("Du hast ein Vorstellungsgespräch. Dein Gegenüber fragt nach dir, nach dem Grund und nach dem Starttermin. Stell am Schluss eine eigene Frage.", "You're at a job interview. Your partner asks about you, your reasons and your starting date. Ask a question of your own at the end.", "Tu passes un entretien d’embauche. L’autre personne t’interroge sur toi, tes raisons et la date où tu peux commencer. À la fin, pose toi-même une question.", "Sei a un colloquio di lavoro. L’altra persona chiede di te, dei tuoi motivi e di quando puoi cominciare. Alla fine fai anche tu una domanda."),
  airport: play("Du gibst am Flughafen dein Gepäck auf. Der Koffer ist zu schwer, und der Flug hat Verspätung. Frag, ob du den Anschluss schaffst.", "You check in your bag at the airport. It's too heavy, and the flight is late. Ask whether you'll make your connection.", "Tu enregistres ta valise à l’aéroport. Elle est trop lourde, et le vol a du retard. Demande si tu auras ta correspondance.", "Consegni la valigia in aeroporto. È troppo pesante e il volo è in ritardo. Chiedi se farai in tempo per la coincidenza."),
  hotel: play("Check in einem Hotel ein und bitte um ein ruhiges Zimmer. Danach geht die Heizung nicht. Melde es an der Rezeption.", "Check in at a hotel and ask for a quiet room. Then the heating doesn't work. Tell reception.", "Prends ta chambre dans un hôtel et demande une chambre calme. Ensuite, le chauffage ne marche pas. Signale-le à la réception.", "Fai il check-in in un albergo e chiedi una camera tranquilla. Poi il riscaldamento non funziona. Dillo alla reception."),
  restaurant: play("Bestell in einem Restaurant. Sag, wogegen du allergisch bist, und verlang am Schluss die Rechnung.", "Order at a restaurant. Say what you're allergic to, and ask for the bill at the end.", "Commande dans un restaurant. Dis à quoi tu es allergique, et demande l’addition à la fin.", "Ordina in un ristorante. Di’ a che cosa hai un’allergia e alla fine chiedi il conto."),
  doctor: play("Du bist im Ausland in einer Praxis. Sag, was dir fehlt und seit wann. Dein Gegenüber fragt nach Allergien und erklärt, wie du das Mittel nimmst.", "You're at a doctor's abroad. Say what is wrong and since when. Your partner asks about allergies and explains how to take the medicine.", "Tu es chez un médecin à l’étranger. Dis ce que tu as et depuis quand. L’autre personne demande si tu as des allergies et explique comment prendre le médicament.", "Sei da un medico all’estero. Di’ che cosa hai e da quando. L’altra persona chiede delle allergie e spiega come prendere la medicina."),
  "asking-the-way": play("Dein Gegenüber ist zu Besuch in deiner Stadt und sucht das Schloss. Erkläre den Weg und empfiehl etwas zu essen.", "Your partner is visiting your town and is looking for the castle. Explain the way and recommend somewhere to eat.", "L’autre personne visite ta ville et cherche le château. Explique le chemin et conseille un endroit où manger.", "L’altra persona è in visita nella tua città e cerca il castello. Spiega la strada e consiglia un posto dove mangiare."),
  "small-talk": play("Ihr trefft euch an einem Fest und kennt euch nicht. Findet heraus, was ihr gemeinsam habt, und beendet das Gespräch freundlich.", "You meet at a party and don't know each other. Find out what you have in common and end the conversation kindly.", "Vous vous rencontrez à une fête et ne vous connaissez pas. Trouvez ce que vous avez en commun et terminez la conversation gentiment.", "Vi incontrate a una festa e non vi conoscete. Scoprite che cosa avete in comune e chiudete la conversazione con gentilezza."),
};

export const EN_CHECKPOINTS: Record<string, Texts> = {
  "english-at-work": { de: "Eine Kollegin verschiebt die Sitzung. Frag nach dem neuen Tag und der Uhrzeit, bestätige sie und sag, was du bis dann erledigst.", en: "A colleague moves the meeting. Ask for the new day and time, confirm them and say what you'll get done by then.", fr: "Une collègue déplace la séance. Demande le nouveau jour et l’heure, confirme-les et dis ce que tu auras fait d’ici là.", it: "Una collega sposta la riunione. Chiedi il nuovo giorno e l’ora, confermali e di’ che cosa avrai fatto per allora." },
  "english-job": { de: "Eine Firma ruft wegen deiner Bewerbung an. Erzähl kurz, was du machst, und vereinbart einen Termin.", en: "A company calls about your application. Say briefly what you do and agree on a time to meet.", fr: "Une entreprise appelle au sujet de ta candidature. Dis brièvement ce que tu fais et fixez un rendez-vous.", it: "Un’azienda chiama per la tua candidatura. Di’ in breve che cosa fai e fissate un appuntamento." },
  "english-travel": { de: "Dein Flug fällt aus. Frag, wie es weitergeht, und bitte das Hotel am Telefon um eine zusätzliche Nacht.", en: "Your flight is cancelled. Ask what happens next, and phone the hotel to ask for an extra night.", fr: "Ton vol est annulé. Demande quelle est la suite, et appelle l’hôtel pour une nuit de plus.", it: "Il tuo volo è cancellato. Chiedi come si va avanti e telefona all’albergo per una notte in più." },
  "english-people": { de: "Neue Nachbarn sprechen nur Englisch. Stell dich vor, erklär ihnen den Weg zum Laden und lad sie zu einem Kaffee ein.", en: "New neighbours only speak English. Introduce yourself, tell them the way to the shop and invite them for a coffee.", fr: "De nouveaux voisins ne parlent qu’anglais. Présente-toi, explique-leur le chemin du magasin et invite-les à un café.", it: "Dei nuovi vicini parlano solo inglese. Presentati, spiega loro la strada per il negozio e invitali a un caffè." },
};

/** The chat's opening draft for a lesson or a checkpoint, in the explanation language. */
export function enConversationPrompt(lesson: unknown, checkpoint: unknown, language: "de" | "en"): string | undefined {
  if (typeof checkpoint === "string" && Object.hasOwn(EN_CHECKPOINTS, checkpoint)) {
    const task = EN_CHECKPOINTS[checkpoint]![language];
    return language === "de"
      ? `Spiele auf Englisch die andere Rolle in dieser Situation: ${task} Beginne mit deinem ersten Satz. Warte nach jedem Beitrag auf mich. Gib mir während des Gesprächs keine Hinweise und erst am Schluss Rückmeldung dazu, was ich selbstständig geschafft habe.`
      : `Play the other role in English in this situation: ${task} Start in character and wait for me after each turn. Give me no hints during the conversation. Give feedback at the end on what I managed independently.`;
  }
  if (typeof lesson !== "string" || !Object.hasOwn(EN_ROLE_PLAYS, lesson)) return undefined;
  const task = EN_ROLE_PLAYS[lesson]![language];
  return language === "de"
    ? `Lass uns dieses Rollenspiel auf Englisch üben. Übernimm die andere Rolle, sprich langsam und einfach, und warte nach jedem kurzen Beitrag auf meine Antwort. ${task}`
    : `Let's practise this role-play in English. Take the other role, speak slowly and simply, and wait for my reply after each short turn. ${task}`;
}
