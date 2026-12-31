import type { GistTemplate } from "../../../../domain/practice/templates/template.ts";

/**
 * «What is meant?» for the English course on the care scenes: the colleague who
 * takes over, a daughter, a patient or the person who interviews says
 * something, and the learner chooses what it means for the shift. The answers
 * are in German, the course's bridge. They are what a care team's check
 * before and after is made of (`care`).
 *
 * THE WRONG READINGS ARE MISTAKES THAT WOULD COST SOMETHING on a shift: the
 * expression read word for word («move up», «still open»), evening for
 * morning, four nights a week for four a month. Never a joke, never another
 * topic, and all four of one length and shape, or the question is answered
 * without the language.
 */
const row = (scene: string, line: number, id: string, word: string, means: string, right: string, wrong: readonly [string, string, string]): GistTemplate => ({
  id: `care-${id}`,
  heard: { scene, line },
  right,
  wrong,
  lesson: "word",
  listen: { word, means },
});

export const CARE_GIST_EN: readonly GistTemplate[] = [
  row("shift-handover", 1, "keep-an-eye-on", "keep an eye on", "achten auf", "Sie fragt, wer mehr Hilfe braucht", ["Sie fragt, wer schlecht sieht", "Sie fragt, wer heute Dienst hat", "Sie fragt, wer noch im Bett ist"]),
  row("shift-handover", 3, "did-he-fall", "fall", "stürzen", "Sie fragt, ob er gestürzt ist", ["Sie fragt, ob er eingeschlafen ist", "Sie fragt, ob er allein aufstand", "Sie fragt, ob er gegessen hat"]),
  row("shift-handover", 5, "not-much", "not much", "wenig", "Sie findet, er trinkt zu wenig", ["Sie findet, er trinkt zu viel", "Sie findet, er isst zu wenig", "Sie findet, er isst zu viel"]),
  row("shift-handover", 7, "hows-ms-roth", "how's", "wie geht es", "Sie fragt, wie es Frau Roth geht", ["Sie fragt, wo Frau Roth jetzt ist", "Sie fragt, wer Frau Roth hilft", "Sie fragt, wann Frau Roth geht"]),
  row("shift-handover", 9, "should-i-call", "Should I", "soll ich", "Sie würde den Sohn anrufen", ["Sie hat den Sohn angerufen", "Sie wartet auf den Sohn", "Sie kennt den Sohn nicht"]),
  row("shift-handover", 11, "still-open", "still open", "noch offen, noch zu tun", "Sie fragt, ob noch Arbeit übrig ist", ["Sie fragt, ob noch eine Tür offen ist", "Sie fragt, ob noch jemand wach ist", "Sie fragt, ob noch Besuch da ist"]),
  row("relatives-call", 0, "had-a-fall", "had a fall", "ist gestürzt", "Ihre Mutter ist gestern gestürzt", ["Ihre Mutter ist gestern erkrankt", "Ihre Mutter ist gestern weggelaufen", "Ihre Mutter ist gestern erschrocken"]),
  row("relatives-call", 2, "slipped", "slipped", "ausgerutscht", "Ihre Mutter ist im Bad ausgerutscht", ["Ihre Mutter ist im Bad eingeschlafen", "Ihre Mutter war im Bad eingesperrt", "Ihre Mutter war lange im Bad allein"]),
  row("relatives-call", 4, "in-pain", "in pain", "Schmerzen haben", "Sie fragt, ob ihre Mutter leidet", ["Sie fragt, ob ihre Mutter schläft", "Sie fragt, ob ihre Mutter lügt", "Sie fragt, ob ihre Mutter isst"]),
  row("relatives-call", 6, "so-tired", "tired", "müde", "Von den Tabletten wird sie schläfrig", ["Von den Tabletten wird ihr übel", "Von den Tabletten wird sie unruhig", "Von den Tabletten wird sie durstig"]),
  row("relatives-call", 8, "nobody-tells-me", "Nobody ever tells me", "mir sagt nie jemand etwas", "Sie ärgert sich über das Schweigen", ["Sie ärgert sich über den späten Anruf", "Sie ärgert sich über die Nachtschicht", "Sie freut sich über die Nachricht"]),
  row("relatives-call", 10, "when-can-i", "when", "wann", "Sie fragt nach einem Zeitpunkt", ["Sie fragt nach einem Namen", "Sie fragt nach einer Nummer", "Sie fragt nach einem Zimmer"]),
  row("relatives-call", 12, "visit-on-saturday", "I'm coming", "ich komme", "Du sollst einen Besuch ankündigen", ["Du sollst einen Besuch absagen", "Du sollst einen Besuch verschieben", "Du sollst einen Besuch erlauben"]),
  row("relatives-call", 14, "thanks-for-telling", "telling me", "mir erzählen", "Sie schätzt, was du erzählt hast", ["Sie bezweifelt, was du erzählt hast", "Sie wusste, was du erzählt hast", "Sie vergisst, was du erzählt hast"]),
  row("interview-care", 0, "what-was-it-like", "What was … like", "wie war", "Du sollst einen Morgen beschreiben", ["Du sollst am Morgen vorbeikommen", "Du sollst sagen, was du gern machst", "Du sollst einen Dienst auswählen"]),
  row("interview-care", 2, "wont-eat", "won't", "will nicht", "Eine Bewohnerin will nicht essen", ["Eine Bewohnerin will allein essen", "Eine Bewohnerin will mehr essen", "Eine Bewohnerin will später essen"]),
  row("interview-care", 4, "in-a-row", "in a row", "hintereinander", "Sie isst zwei Tage lang nichts", ["Sie isst nur jeden zweiten Tag", "Sie isst nur zweimal am Tag", "Sie isst nur mit den anderen"]),
  row("interview-care", 6, "recognized-yet", "recognized", "anerkannt", "Man fragt, ob dein Diplom schon gilt", ["Man fragt, ob dein Diplom echt ist", "Man fragt, ob dein Diplom übersetzt ist", "Man fragt, ob dein Diplom hier liegt"]),
  row("interview-care", 8, "move-up", "move up", "aufsteigen", "Du könntest später aufsteigen", ["Du könntest später umziehen", "Du könntest später anfangen", "Du könntest später wechseln"]),
  row("interview-care", 10, "night-shifts", "night shifts", "Nachtdienste", "Du hättest vier Nachtdienste im Monat", ["Du hättest vier Nachtdienste pro Woche", "Du hättest vier freie Nächte im Monat", "Du hättest vier freie Tage pro Woche"]),
  row("interview-care", 12, "before-you-decide", "before you decide", "bevor Sie sich entscheiden", "Du sollst dir zuerst alles ansehen", ["Du sollst dich sofort entscheiden", "Du sollst zuerst alles aufschreiben", "Du sollst dich später noch melden"]),
  row("interview-care", 14, "a-week-from-friday", "a week from Friday", "Freitag in einer Woche", "Du kommst nicht diesen Freitag", ["Du kommst schon diesen Freitag", "Du kommst ab Freitag eine Woche", "Du kommst nun jeden Freitag"]),
  row("patient-arrival", 1, "ears-used-to-be", "used to be", "früher waren", "Er hört nicht mehr so gut", ["Er hört jetzt wieder gut", "Er sieht nicht mehr so gut", "Er hat heute Ohrenschmerzen"]),
  row("patient-arrival", 5, "cant-get-warm", "can't get warm", "bekomme nicht warm", "Er friert die ganze Zeit", ["Er schwitzt die ganze Zeit", "Er hustet die ganze Zeit", "Er schläft die ganze Zeit"]),
  row("patient-arrival", 7, "half-at-night", "at night", "am Abend", "Am Abend nimmt er eine halbe", ["Am Morgen nimmt er eine halbe", "Am Abend nimmt er zwei ganze", "Am Morgen nimmt er zwei ganze"]),
  row("patient-arrival", 9, "why-know-that", "why", "warum", "Er will den Grund für die Frage wissen", ["Er will die Frage nicht beantworten", "Er will die Frage noch einmal hören", "Er will die Frage zuerst aufschreiben"]),
  row("patient-arrival", 11, "sneeze", "sneeze", "niesen", "Wegen Katzen muss er niesen", ["Wegen Katzen muss er husten", "Wegen Katzen muss er lachen", "Wegen Katzen muss er weinen"]),
  row("patient-arrival", 13, "how-long", "How long", "wie lange", "Er fragt nach der Wartezeit", ["Er fragt nach dem Heimweg", "Er fragt nach den Kosten", "Er fragt nach dem Zimmer"]),
  row("patient-pain", 0, "dont-worry", "Don't worry", "machen Sie sich keine Sorgen", "Sie möchte dich nicht belasten", ["Sie möchte gleich Hilfe haben", "Sie möchte dir etwas erzählen", "Sie möchte lieber allein sein"]),
  row("patient-pain", 2, "wake-anybody", "wake", "wecken", "Sie hat nachts niemanden gerufen", ["Sie hat nachts lange gerufen", "Sie hat nachts gut geschlafen", "Sie hat nachts jemanden geweckt"]),
  row("patient-pain", 4, "low-down", "low down", "weit unten", "Die Stelle liegt weit unten", ["Die Stelle liegt weit oben", "Die Stelle liegt weit hinten", "Die Stelle liegt in der Mitte"]),
  row("patient-pain", 6, "when-i-cough", "cough", "husten", "Beim Husten wird es schlimmer", ["Beim Husten wird es besser", "Beim Essen wird es schlimmer", "Beim Essen wird es besser"]),
  row("patient-pain", 8, "pull-up-knees", "pull up", "anziehen", "Mit gebeugten Beinen geht es besser", ["Mit gebeugten Beinen tut es mehr weh", "Mit gestreckten Beinen geht es besser", "Mit gestreckten Beinen spürt sie nichts"]),
  row("patient-pain", 10, "annoyed", "annoyed", "verärgert", "Sie hat Angst, jemanden zu verärgern", ["Sie hat Angst, allein zu bleiben", "Sie hat Angst, etwas zu vergessen", "Sie hat Angst, operiert zu werden"]),
  row("patient-pain", 12, "some-tea", "while I wait", "während ich warte", "Sie möchte beim Warten etwas trinken", ["Sie möchte nach dem Warten etwas essen", "Sie möchte beim Warten etwas lesen", "Sie möchte nicht mehr lange warten"]),
  row("patient-pain", 14, "glad-you-asked", "glad", "froh", "Sie ist froh um deine zweite Frage", ["Sie ist müde von deinen Fragen", "Sie ist verwirrt von deiner Frage", "Sie ist verärgert über deine Frage"]),
];
