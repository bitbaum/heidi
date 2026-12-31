import type { GistTemplate } from "../../../../domain/practice/templates/template.ts";

/**
 * «What is meant?» for the English course, on the office scenes
 * (`en-work.ts`), with its answers in German, the course's bridge. Each line
 * turns on an expression a German speaker reads word for word («wrap up»,
 * «push it back», «sensible»), and the wrong answers are those readings. Each set
 * was tried against the question standard before it was written here (2026-12-24).
 * They are what a team's check before and after is made of (`employers`).
 */
const row = (scene: string, line: number, id: string, word: string, means: string, right: string, wrong: readonly [string, string, string]): GistTemplate => ({
  id: `employers-${id}`,
  heard: { scene, line },
  right,
  wrong,
  lesson: "small-word",
  listen: { word, means },
});

export const EMPLOYERS_GIST_EN: readonly GistTemplate[] = [
  row("at-work", 5, "badge-lift", "elevator", "Lift", "Ohne Badge fährt der Lift nicht", ["Der Badge liegt im Lift", "Der Lift ist heute kaputt", "Sie müssen die Treppe nehmen"]),
  row("at-work", 9, "ring-help", "a call", "anrufen", "Du sollst dort anrufen", ["Jemand ruft dich bald an", "Du sollst dort klingeln", "Du sollst eine Mail schreiben"]),
  row("at-work", 12, "first-names", "on a first-name basis", "per Du", "Alle sagen Du zueinander", ["Alle kennen deinen Namen", "Der Vorname kommt zuerst", "Alle sagen Sie zueinander"]),
  row("at-work", 10, "grab-lunch", "join us", "mitkommen", "Sie lädt dich zum Mitkommen ein", ["Du sollst das Essen holen", "Du musst um zwölf fertig sein", "Sie isst lieber allein"]),
  row("coffee-break", 4, "laundry", "laundry", "Wäsche", "Ihr Wochenende war weniger schön", ["Sie war auch in den Bergen", "Sie hat im Lotto gewonnen", "Sie hatte ein schönes Wochenende"]),
  row("coffee-break", 6, "on-the-mend", "on the mend", "auf dem Weg der Besserung", "Den Kindern geht es besser", ["Die Kinder haben kalt", "Die Kinder reparieren etwas", "Den Kindern geht es schlechter"]),
  row("coffee-break", 8, "mark-leaving", "leaving", "weggehen, kündigen", "Mark hört hier auf", ["Mark kommt heute später", "Mark geht in die Ferien", "Mark ist schon weg"]),
  row("coffee-break", 10, "drinks-thursday", "having drinks", "anstossen", "Sie feiern seinen Abschied", ["Sie kaufen ihm Getränke", "Er feiert Geburtstag", "Er trinkt zu viel Kaffee"]),
  row("coffee-break", 12, "back-to-it", "get back to it", "weiterarbeiten", "Ihre Pause ist vorbei", ["Es geht ihr heute besser", "Sie will noch einen Kaffee", "Ihre Arbeit ist fertig"]),
  row("team-meeting", 0, "lot-on-agenda", "agenda", "Traktandenliste", "Es gibt viel zu besprechen", ["Ihre Agenda ist weg", "Die Sitzung ist verschoben", "Alle kommen heute zu spät"]),
  row("team-meeting", 1, "up-to-speed", "up to speed", "auf dem neusten Stand", "Du sollst vom Kunden erzählen", ["Du sollst schneller arbeiten", "Du sollst nach Genf fahren", "Du sollst den Kunden anrufen"]),
  row("team-meeting", 3, "chase-friday", "follow up", "nachhaken", "Du sollst am Freitag nachfragen", ["Du sollst am Freitag aufhören", "Du sollst einen neuen Kunden suchen", "Der Kunde meldet sich am Freitag"]),
  row("team-meeting", 5, "push-back", "push it back", "verschieben", "Der Start kommt später", ["Der Start kommt früher", "Der Start fällt aus", "Er hat Angst vor dem Start"]),
  row("team-meeting", 7, "fair-enough", "Fair enough", "da hast du recht", "Er nimmt deinen Einwand ernst", ["Er findet dich unfair", "Er hat genug von dir", "Er hat sich schon entschieden"]),
  row("team-meeting", 9, "sensible", "sensible", "vernünftig", "Er findet den Vorschlag gut", ["Er findet dich zu empfindlich", "Er findet die Idee heikel", "Er ist damit nicht einverstanden"]),
  row("team-meeting", 13, "wrap-up", "wrap up", "zum Schluss kommen", "Die Sitzung ist zu Ende", ["Sie packen Geschenke ein", "Sie machen eine Pause", "Sie fangen von vorne an"]),
  row("video-call", 0, "on-mute", "on mute", "stumm geschaltet", "Man hört dich nicht", ["Man sieht dich nicht", "Du bist zu laut", "Du bist zu spät"]),
  row("video-call", 2, "two-more", "two more minutes", "noch zwei Minuten", "Es fehlen noch Leute", ["Der Anruf dauert zwei Minuten", "Die anderen sind schon weg", "Sie hört dich schlecht"]),
  row("video-call", 5, "kick-off", "kick things off", "anfangen", "Du sollst beginnen", ["Du sollst jemanden rauswerfen", "Du sollst dich ausschalten", "Du sollst noch warten"]),
  row("video-call", 7, "our-end", "on our end", "bei uns", "Man sieht bei ihnen noch nichts", ["Sie sind bald am Ende", "Sie sehen alles sehr gut", "Sie haben dich nicht verstanden"]),
  row("video-call", 9, "breaking-up", "breaking up", "abgehackt klingen", "Man versteht dich schlecht", ["Du brauchst eine Pause", "Deine Kamera ist kaputt", "Du sprichst zu schnell"]),
  row("video-call", 12, "drop-off", "drop off", "den Anruf verlassen", "Sie geht vor dem Schluss", ["Sie schläft um zehn ein", "Sie bringt etwas um zehn vorbei", "Sie kommt erst um zehn dazu"]),
  row("office-phone", 1, "put-through", "put me through", "verbinden", "Sie will mit jemand anderem sprechen", ["Sie will mit dir sprechen", "Sie hat Herrn Keller schon erreicht", "Sie sucht den Weg nach Leeds"]),
  row("office-phone", 10, "get-back", "get back to", "sich melden bei", "Er soll sie heute anrufen", ["Er soll um fünf zurück sein", "Er soll nach England reisen", "Sie ruft um fünf wieder an"]),
  row("job-interview", 6, "cope-hectic", "cope", "damit umgehen", "Sie fragt, wie du mit Stress umgehst", ["Sie fragt, ob du oft krank bist", "Sie fragt, wie schnell du kommst", "Sie fragt, warum du hektisch bist"]),
  row("job-interview", 10, "mind-dublin", "mind", "etwas dagegen haben", "Du müsstest manchmal reisen", ["Du müsstest nach Dublin ziehen", "Du solltest an Dublin denken", "Du müsstest jede Woche reisen"]),
  row("job-interview", 14, "let-you-know", "let you know", "Bescheid geben", "Die Antwort kommt nächste Woche", ["Du hast die Stelle bekommen", "Du musst nächste Woche anrufen", "Du sollst nächste Woche anfangen"]),
  row("review-talk", 2, "spot-on", "spot on", "genau richtig", "Sie ist mit deinen Berichten zufrieden", ["Deine Berichte haben Flecken", "Deine Berichte kommen zu spät", "Sie hat deine Berichte nicht gelesen"]),
  row("review-talk", 6, "jump-in", "jump in", "sich einmischen", "Du darfst andere unterbrechen", ["Du sollst zuerst gut überlegen", "Du sollst lieber zuhören", "Niemand denkt an dich"]),
  row("review-talk", 8, "why-not", "I don't see why not", "warum nicht", "Sie erlaubt dir den Kurs", ["Sie sieht keinen Sinn darin", "Sie findet den Kurs zu teuer", "Sie sucht dir einen Kurs aus"]),
  row("review-talk", 11, "run-by-priya", "run that by", "absprechen mit", "Priya muss auch zustimmen", ["Du bekommst sofort mehr Lohn", "Sie hat es schon entschieden", "Priya hört Ende Monat auf"]),
];
