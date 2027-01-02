import type { ChangelogEntry } from "@bitbaum/bip-kit";
import type { SectorLocale } from "./sectors.ts";

// `CHANGELOG.md` at the repo root is the copy the fleet map
// (loki.orangecat.ch/api/fleet/map) reads: one `## YYYY-MM-DD` heading per
// day, bullets under it. An entry added here is added there in the same PR;
// `records.test.ts` fails when a date here has no heading there.

/**
 * What changed, dated, in the words of somebody using it.
 *
 * `ChangelogEntry` comes from `bip-kit`, whose own comment on the type says
 * what this page had to get right: "user-facing product changelog entry (NOT a
 * git log)". Ninety-three merges in twelve days is a git log; anybody who
 * wants that can read it, and the repository is public. A changelog is the
 * curation — which of those ninety-three a person would have noticed, said in
 * terms of what they can now do.
 *
 * THE RULES THAT KEEP IT FROM BECOMING MARKETING:
 *
 *   1. EVERY ENTRY POINTS AT SOMETHING A READER CAN OPEN. A line saying
 *      "improved the exercises" is a press release. "The practice pool went
 *      from 221 questions to 553, and typing is now its own mode" is a claim
 *      somebody can go and check in ninety seconds, which is the only kind
 *      worth publishing.
 *   2. FIXES ARE LISTED WITH THE SAME WEIGHT AS FEATURES, and they say what
 *      was wrong rather than that something was "improved". `/about` already
 *      promises we publish the parts that did not work; a changelog with no
 *      embarrassing rows in it is evidence that promise is decorative.
 *   3. NOTHING HERE IS ROUNDED UP. The numbers are the ones in the commits.
 *
 * GERMAN AND ENGLISH, not seven — the same call `sectors.ts`, `investors.ts`
 * and `roadmap.ts` make, for the same reason: this is writing about the
 * project rather than interface copy, and seven machine-checked translations
 * of it would be six liabilities.
 *
 * NEWEST FIRST, and a test asserts it: a changelog in the wrong order is read
 * as the wrong order rather than as an error, so nothing about it looks broken
 * while it tells everybody the opposite of the truth.
 */
export const CHANGELOG: Record<SectorLocale, readonly ChangelogEntry[]> = {
  de: [
    {
      date: "2027-01-02",
      tag: "improvement",
      title: "Mehr Platz für das Gespräch im Chat",
      summary: "Oben eine schmale Zeile, unten eine. Dazwischen stehen deine Nachrichten.",
      items: [
        "Übersetzen, Bilder und Einfügen sind hinter dem Plus. Das Modell steht im Menü oben rechts, der Kurs unter dem Titel.",
        "Unter einer Antwort steht nur noch ein Knopf «Kopieren». Er nimmt genau das mit, was du schicken willst.",
        "Eine Antwort bleibt an ihrem Anfang stehen. Wörter und andere Varianten öffnest du mit einem Tipp.",
        "«Zuerst auf Englisch», direkt nach einer Nachricht gesagt, ergibt jetzt Englisch.",
      ],
    },
    {
      date: "2027-01-02",
      tag: "feature",
      title: "Deine Nachricht ist fertig zum Kopieren, und das Gespräch geht weiter",
      summary: "Die fertige Nachricht steht in einem Rahmen, mit einem Knopf zum Kopieren. Eine kurze Frage dazu steht darunter.",
      items: [
        "Antworte einfach: «Er heisst Tom» kommt in dieselbe E-Mail. Bisher fing danach etwas Neues an.",
        "Die Karte zum Feiertag fragt jetzt auch im Modus «Übersetzen», für wen die Nachricht ist. Bisher wurde die Bitte selbst übersetzt.",
        "Ein Text ohne Anweisung wird im Modus «Auto» in seiner Sprache zum Schicken fertig gemacht, mit der Frage, ob du ihn im Dialekt möchtest.",
        "Auf Wunsch auch auf Walliserdeutsch, nach Formen aus dem Sprachatlas. Dabei steht, dass es niemand aus dem Wallis geprüft hat.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Rätoromanisch ist offen",
      summary: "Damit kannst du hier alle vier Landessprachen lernen, dazu Zürichdeutsch und Englisch.",
      items: [
        "Rumantsch Grischun von Anfang an: 59 Situationen für Alltag, Arbeit, Vorstellungsgespräch, Prüfung und Einbürgerung, dazu acht Grammatikthemen.",
        "Erklärt auf Deutsch, Französisch, Italienisch, Russisch und Englisch.",
        "Was noch fehlt: Niemand, der Rätoromanisch spricht, hat die Gespräche gegengelesen, und die Sätze haben noch keine Stimme. Dass sie niemand gegengelesen hat, steht auch im Kurs.",
        "Knöpfe, die auf dem Handy nebeneinander oder untereinander stehen, passen zusammen. Das wird jetzt auf jeder Seite nachgemessen.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Ein Lernweg aus deiner eigenen Arbeit",
      summary: "Füg eine Stellenbeschreibung ein, die Adresse einer Website oder ein paar Sätze. Du bekommst Gespräche, wie sie bei deiner Arbeit vorkommen, auf deinem Niveau.",
      items: [
        "Auf der Startseite, im Chat und auf der Seite mit deinem Weg: Stelle einfügen, Weg bekommen. Was passt, kommt aus dem Kurs, und was nur du brauchst, wird für dich geschrieben.",
        "Jedes geschriebene Gespräch hat seine Fragen, seine Sprechaufgaben und die Wörter deiner Arbeit. Dabei steht, welche KI es geschrieben hat und dass es niemand geprüft hat.",
        "Ohne Konto: dein ganzer Weg und ein Gespräch. Mit Gratis-Konto: drei Gespräche in 30 Tagen. Mit Plus und Max: alle, von einer stärkeren KI.",
        "Ändern kannst du weiterhin alles: die Reihenfolge, was bleibt und was geht.",
        "Jede Seite ist leichter: Bisher lud dein Handy jedes Mal alle Texte der ganzen Seite mit.",
        "Auf den Seiten für Betriebe heissen alle Situationen auch auf Französisch, Italienisch und Russisch so, wie sie heissen.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Prüfungen und Einbürgerung, elf Branchen, und Italienisch ist offen",
      summary: "Wofür brauchst du die Sprache? Für den Beruf, eine Prüfung oder den Pass gibt es jetzt je einen Weg.",
      items: [
        "Prüfungen: Goethe, telc, ÖSD, fide, DELF, CELI, Cambridge, IELTS und andere. Was darin vorkommt, was es zum Bestehen braucht und ob das Zertifikat für eine Bewilligung oder den Pass zählt.",
        "Einbürgerung: 60 Fragen zur Schweiz mit Quelle unter jeder Antwort, was acht Kantone verlangen, und das Gespräch bei der Gemeinde zum Üben.",
        "Gespräche und ein eigener Lernweg für Bank und Versicherung, Informatik, Pharma, Detailhandel, Logistik, Verwaltung, Gastgewerbe, Bau, Pflege, Spital und Schule.",
        "Der Kurs in Schweizer Italienisch ist offen, von Anfang an, erklärt auf Englisch, Deutsch, Französisch und Russisch.",
        "Englisch ist jetzt amerikanisch, in Stimme, Schreibweise und Wortwahl. Britische Antworten zählen weiterhin als richtig.",
        "Die Startseite zeigt allen, die noch keinen Kurs gewählt haben, was man hier lernen kann, in jeder Sprache.",
        "Wortvorschläge beginnen auf deinem Niveau.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Dein eigener Lernweg, und Situationen, die du wirklich brauchst",
      summary: "Sag, was du können willst, zum Beispiel «ein Vorstellungsgespräch im Spital im März». Du bekommst einen Weg vorgeschlagen und änderst ihn, wie du willst.",
      items: [
        "Eigene Wege: Reihenfolge ändern, Situationen entfernen oder hinzufügen, jederzeit.",
        "Neue Situationen: Vorstellungsgespräche in Büro, Pflege, Hotel, Informatik und Bau, Lohn, Verhandlungen, Zahlen zeigen, schwierige Rückmeldungen.",
        "Und neben der Arbeit: im Verein anfangen, Gäste zum Essen, Lärm im Haus, einen Vertrag kündigen.",
        "«Einen Moment vorbereiten» zeigt nur noch Situationen aus dem Kurs, den du lernst.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Übungen auf deinem Niveau, und kein Bildschirm ohne Aufgabe",
      summary: "Sag mit einem Tipp, wie viel du schon verstehst. Danach richten sich Runden, Lektionen, Lernweg und Vorschläge, in jedem Kurs.",
      items: [
        "Was du schon kannst, wird nicht mehr gefragt: Wer eine Sprache weitgehend versteht, beginnt nicht mehr bei «sein» und «haben».",
        "In Situationen gibt es keine Seiten ohne Aufgabe mehr. Was gesagt wird, steht als Gespräch über der nächsten Frage, mit Bedeutung und Ton.",
        "Neu in Situationen: «Was passt als Antwort?»",
        "Die Frage steht jetzt gross über jeder Übung.",
      ],
    },
    {
      date: "2026-12-29",
      tag: "feature",
      title: "Informationen für Organisationen in sechs Sprachen",
      summary:
        "Die Seiten für Organisationen, das druckbare Kurzporträt und die E-Mails zum Pilotprojekt gibt es auf Deutsch, Englisch, Französisch, Italienisch, Rätoromanisch und Russisch.",
      items: ["Die Abo-Seite hat eine kürzere Schaltfläche für Benachrichtigungen. Die Mundartenkarte erklärt ihren Zweck. Die Modellseite zeigt verfügbare Modelle und abgeschlossene Tests.", "Oberflächensprache und Kurs stehen im selben Menü. Die Hilfe ist in allen sechs Schriftsprachen verfügbar."],
    },
    {
      date: "2026-12-24",
      tag: "feature",
      title: "Hochdeutsch und Französisch sind da: drei Kurse statt einem",
      summary: "Schweizer Hochdeutsch und Französisch der Romandie, beide von Anfang an. Der Kurs lässt sich oben wechseln; der Fortschritt bleibt in jedem Kurs erhalten.",
      items: [
        "Behoben: «Anhören» braucht keine Stimme mehr auf deinem Gerät. Jede Zeile jedes Kurses ist bei uns aufgenommen, auch im Englischkurs (britische Stimme Cori).",
        "Der Englischkurs ist jetzt auch auf Russisch: Wörter, Sätze, Antworten, Lernwege, Rollenspiele und Grammatik (maschinell geschrieben, noch nicht gegengelesen).",
        "Die Vorschauen für Schweizer Italienisch und Rumantsch Grischun enthalten erste Grammatikthemen und Übungen.",
        "Der Kurs in Schweizer Französisch hat russische Lernziele, Lernwege, Grammatik und Aufgabenbedeutungen. Teile sind maschinell übersetzt und noch nicht gegengelesen.",
        "Behoben: Kurse, die nicht vom Deutschen ausgehen, reden nicht mehr von «deinem Deutsch» oder von einer Hochdeutsch-Stimme.",
        "Behoben: In geführten Situationen stand die richtige Antwort manchmal in einer anderen Sprache als die falschen und verriet sich so. Jetzt stehen alle Antworten in deiner Sprache.",
        "Deine allererste Frage zeigt immer, was sie bedeutet.",
        "Falsche Antworten im Englischkurs sind jetzt Sätze, die jemand sagen könnte, und derbe Wörter kommen erst, wenn du die üblichen kennst.",
        "Lernwege, Lektionen und Rollenspiele des Englischkurses gibt es auch auf Französisch und Italienisch, alle Rollenspiele auf Hochdeutsch auch auf Russisch.",
        "Neuer Kurs: Schweizer Hochdeutsch, für Leute, die bei null anfangen. Sieben Lernwege, darunter Arbeit, Gesundheit, Amt und Wohnen, Schreiben und die Vorbereitung auf den fide-Test.",
        "Neuer Kurs: Französisch der Romandie, ebenfalls von null: 21 Situationen aus Alltag, Umzug, Schule und Arbeit, fünf Lernwege, zu jeder Lektion ein Rollenspiel.",
        "Der Kurs lässt sich im Kopf der Seite und in den Einstellungen wechseln. Jeder Kurs behält seinen eigenen Fortschritt.",
        "Auf der Seite «Sprachen» starten «Hochdeutsch» und «Français» jetzt direkt ihren Kurs.",
        "Grammatik in beiden neuen Kursen: je zehn Themen von «sein und haben» bis zur Vergangenheit, jedes mit Regel, Beispielen und zwölf Übungssätzen zum Auswählen, Bauen und Schreiben.",
        "Arbeiten in der Pflege, jetzt auch auf Hochdeutsch und Französisch: der Morgen, Schmerzen, die Übergabe und Angehörige am Telefon, als eigener Lernweg mit Rollenspielen.",
        "Für Organisationen: Eine Organisation kann einen oder mehrere Kurse haben, und wer beitritt, beginnt gleich im richtigen. Der Test vorher und nachher wird für jeden Kurs einzeln ausgewertet.",
        "«Welche Antwort passt?», jetzt auch auf Hochdeutsch und Französisch: einen Satz hören und wählen, was man darauf sagt.",
        "Für Pflegeheime: Der Test vorher und nachher ist jetzt auch auf Hochdeutsch und Französisch da.",
        "Für Organisationen: Jede Seite zeigt jetzt, in welchen Sprachen Ihr Team üben kann und was jede enthält.",
        "Nach einem Rollenspiel bekommst du deine Sätze verbessert zurück, ohne Grammatikregeln, die nicht stimmen.",
        "Vier Situationen aus dem Spital auf Hochdeutsch und Französisch, mit eigenem Lernweg und einem Test vorher und nachher.",
        "Schule für Eltern, auf Hochdeutsch und Französisch: das Abholen, der Elternabend, der Spielplatz und ein krankes Kind abmelden. Mit Test vorher und nachher.",
        "Neu hier, auf Hochdeutsch und Französisch: die Wohnungsübergabe, die Krankenkasse, etwas ist kaputt und eine Hausarztpraxis finden. Mit Test vorher und nachher.",
        "Bei der Arbeit, auf Hochdeutsch und Französisch: Kaffeepause, Bürotelefon, Teamsitzung und Jahresgespräch. Mit Test vorher und nachher.",
        "Neuer Kurs: Englisch, auf Deutsch erklärt. Sitzung, Videoanruf, Bürotelefon, Vorstellungsgespräch, Flughafen, Hotel und mehr: dreizehn Situationen, zehn Grammatikthemen und vier Lernwege mit Rollenspielen.",
        "Für Arbeitgeber: Der Test vorher und nachher ist jetzt auch auf Englisch da.",
        "Auf dem Handy steht das Sprechen zuoberst, und das Mikrofon ist gleich auf dem ersten Bildschirm.",
        "Am Ende eines Rollenspiels bekommst du jeden Satz verbessert, der es braucht, nicht nur zwei.",
        "Für Teams gibt es jetzt auch auf Hochdeutsch, Französisch und Englisch einen Hörcheck: kurze Sätze hören und wählen, was gemeint war. Eine Maschinenstimme liest sie vor.",
        "Ohne Konto kannst du jetzt ein ganzes Rollenspiel spielen, bis zur Rückmeldung am Schluss.",
        "Französisch, jetzt auf Deutsch erklärt: Wörter, Sätze, Antworten und Grammatikbeispiele, auf der deutschen und der schweizerdeutschen Seite.",
        "Hochdeutsch, jetzt auch auf Französisch, Italienisch und Russisch erklärt, und Englisch auf Französisch und Italienisch: jedes Wort, jeder Satz und jede Antwort der Übungen.",
        "«Stimmt das?» gibt es jetzt auch auf Französisch, Italienisch und Russisch. Es fehlte dort, weil die falschen Bedeutungen nur auf Deutsch und Englisch gebildet werden konnten.",
        "Zürichdeutsch auf Englisch, Französisch, Italienisch und Russisch: 133 Übungstexte standen noch auf Deutsch oder fehlten. Und bei «Stimmt das?» verriet die Sprache die falsche Antwort; das ist behoben.",
        "Du wählst zwei Dinge und kein drittes: was du lernst und in welcher Sprache du die Seite liest. In dieser Sprache wird auch erklärt. Die Profilzeile «Bedeutungen auf» ist weg: Sie versprach eine dritte Sprache und schob stattdessen die Übungen auf eine andere Seitensprache.",
        "Auf dem Handy steht zuoberst, welchen Kurs du lernst, mit dem Weg zu einem anderen. Bisher stand das dort nur in den Einstellungen.",
        "Gibt es einen Kurs noch nicht in deiner Sprache, steht das dort, wo du ihn wählst, beim Üben, in der Grammatik und am Anfang einer Lektion: mit der einen Sprache, in der er erklärt wird, und den Sprachen, in denen es ihn ganz gibt. Vorher standen im Englischkurs auf der russischen Seite englische Regeln neben deutschen Übersetzungen.",
        "Die Startseite von Englisch, Französisch und Hochdeutsch spricht nicht mehr von Zürichdeutsch, und der Titel im Browser nennt deinen Kurs.",
        "Grammatikregeln: Hochdeutsch jetzt auch auf Italienisch und Russisch, Englisch auf Französisch und Italienisch.",
        "Im Chat steht unter einer Antwort keine Zeile mehr in einer Sprache, die du nicht gewählt hast: nur die Sprache, die du lernst, und deine eigene.",
        "Im Gespräch zum Üben hört das Mikrofon auf die Sprache, die du lernst, und sagt dir, welche das ist.",
        "Am Handy hat die Leiste über der Seite die Farbe der Seite, hell oder dunkel, und kein Feld vergrössert mehr die ganze Seite, wenn du hineintippst.",
        "Am Handy zeigt die Leiste unten sofort, welchen Knopf du gedrückt hast, auch wenn die Seite noch einen Moment braucht.",
        "Die Kursauswahl sagt, warum ein Kurs in einer anderen Sprache erklärt wird: «Von Anfang an», wenn du die Seite in der Sprache liest, die der Kurs lehrt.",
        "Die Seite für Organisationen nennt für einen Piloten dieselbe Zahl wie alle anderen Seiten: bis zu 12 Mitarbeitende.",
        "Wer Französisch, Englisch oder Hochdeutsch lernt, liest beim Lernen nichts mehr über Schweizerdeutsch: nicht beim Fortschritt, nicht beim Gespräch, und die Leseliste zeigt keine Nachrichten auf Zürichdeutsch mehr, die sich nicht öffnen liessen.",
      ],
    },
    {
      date: "2026-12-23",
      tag: "feature",
      title: "Eine Hilfeseite, Sätze prüfen mit einem Tipp, und Pläne ohne «bald»",
      summary:
        "Was die Pläne aufzählen, gibt es heute auch. Wer mit Zürichdeutsch aufgewachsen ist, kommt jetzt direkt zu den Sätzen, die jemand prüfen muss.",
      items: [
        "Auf dem Telefon ist die Seite jetzt wie eine App: fünf Knöpfe unten (Heute, Üben, Chat, Zusammen, Ich) und oben ein Weg zurück. «Heute» zeigt einen nächsten Schritt. Einstellungen, Pläne und Rechtliches stehen unter «Ich». Am Computer bleibt alles, wie es war.",
        "Situationen, Übungen und Chat gehören jetzt zusammen: Am Ende steht immer dein nächster Schritt, und du kannst dieselbe Situation üben oder im Chat durchspielen. Dort führt oben ein Weg zurück zur Situation.",
        "Dein Lernweg ist jetzt sichtbar: ein Punkt pro Lektion, mit einem Haken, sobald der Test bestanden ist. Eine bestandene Lektion endet mit einem eigenen Moment, der nächsten Lektion als Knopf und dem Rollenspiel dazu. Ein noch nicht bestandener Test sagt «Noch nicht» und zeigt den Weg zurück, statt nur die Punktzahl.",
        "Neu: /help beantwortet die Fragen, die am häufigsten kommen, und nennt die Adresse für alle anderen. Der Link steht unten auf jeder Seite, auf dem Telefon unter «Ich».",
        "/contribute führte unter «Zeilen gegenlesen» zur Liste der Situationen, wo man nichts prüfen konnte. Jetzt führt es zur Prüfseite: ein Tipp pro Satz, ohne Konto.",
        "/plans nannte bei Plus und Max Dinge, die es noch nicht gibt, mit «bald» dahinter. Sie stehen dort erst wieder, wenn es sie gibt.",
        "Wer einen Link teilt, sieht im Vorschaubild den Titel in der Sprache der Seite. Bisher war er überall Englisch.",
        "Sind die kostenlosen Modelle alle besetzt, sagt der Chat das und führt zu den Übungen, die ohne sie laufen. Die Beispielfragen im leeren Chat werden wiederverwendet, damit mehr für deine eigenen Fragen bleibt.",
        "Für Investoren gibt es eine neue Präsentation: kurz, aktuell und auf dem Telefon lesbar. Sie nennt zu jeder Zahl, wo man sie nachprüft. Eine zweite Seite enthält die Zahlen, mit 24 Monaten zum Durchrechnen.",
        "Wer abgemeldet einem Link auf eine eigene Seite folgte, las nur, dass es sie nicht gibt. Jetzt steht dort auch der Weg zum Anmelden, und danach geht es auf dieser Seite weiter.",
      ],
    },
    {
      date: "2026-12-17",
      tag: "feature",
      title: "Vier weitere Kurse geschrieben; ein klarerer erster Besuch",
      summary:
        "Kurse in Schweizer Hochdeutsch, Westschweizer Französisch, Schweizer Italienisch und Rätoromanisch sind auf derselben Maschine geschrieben wie Zürichdeutsch. Sie bleiben zu, bis Menschen, die sie sprechen, die Sätze geprüft haben. Zürichdeutsch läuft genau wie vorher.",
      items: [
        "Schweizer Hochdeutsch: 16 Situationen und 7 Lernwege, einer davon für den fide-Test. Westschweizer Französisch: 21 Situationen und 5 Lernwege. Schweizer Italienisch: 17 Situationen und 4 Lernwege. Rätoromanisch (Rumantsch Grischun): 5 Situationen und 160 Wörter aus dem Pledari Grond. Noch hat keine Muttersprachlerin und kein Muttersprachler eine Zeile gelesen, und jeder Kurs sagt das.",
        "Die Startseite zeigt einen nächsten Schritt statt drei, und unten auf jeder Seite steht eine Leiste mit Üben, Spielen und Frag Heidi.",
        "Übungsrunden richten sich nach deinen Interessen, deiner Arbeit und einem Ziel mit Datum, und jede Runde sagt, warum sie so gewählt ist. Wiederholungen werden nie verdrängt. Neu im Profil: ein Ziel mit Datum und wo du arbeitest.",
        "Spielen beginnt mit «Jetzt spielen»: einmal antippen, nichts schreiben. Herausforderungen nach Thema, Debattenkarten, die nie Partei ergreifen, und Stammtisch-Tische nach Thema.",
        "Ohne Konto gibt der Chat zwei Antworten und bietet dann ein Gratis-Konto an, das das Gespräch behält.",
        "Organisationen: /organisations sagt auf dem ersten Bildschirm, was ein Pilot ist, und hat ein Formular dafür; /plans hat einen Abschnitt für Teams; /organisations/brief ist eine druckbare Seite für die Geschäftsleitung.",
        "Die Lernwege gibt es jetzt auch auf Französisch, Italienisch, Rätoromanisch und Russisch.",
      ],
    },
    {
      date: "2026-12-16",
      tag: "feature",
      title: "Geführte Lektionen, Schreiben wie in der Schweiz und Herausforderungen als Kreislauf",
      summary:
        "Eine Lektion hat jetzt vier Schritte: Aufwärmen, die Wörter lesen, üben und ein Test mit sechs neuen Fragen, fünf richtige bestehen. Wer besteht, kommt auf dem Lernweg weiter.",
      items: [
        "Eine Lektion, die du schon kannst, kannst du direkt testen; nichts ist gesperrt. Nach einem nicht bestandenen Test gibt es die Situation noch einmal und einen neuen Test mit anderen Fragen.",
        "Üben → «Schreiben wie in der Schweiz»: vier Lektionen dazu, wie die Schweiz schreibt (ss, Zahlen, Zeiten, Daten, Briefe und Schweizer Wörter bei der Arbeit, unterwegs und zu Hause), jede mit ihrer Quelle bei der Bundeskanzlei.",
        "Herausforderungen: «Ich bin nicht einverstanden» unter jeder falschen Antwort schickt eine Begründung an die Leute, die Heidi schreiben; wer eine Herausforderung gemacht hat, erfährt, wer gespielt hat; «Zurückfordern» startet eine Revanche zum selben Thema.",
        "Fragen, die jemand ohne Zürichdeutsch durch Zählen gemeinsamer Wörter oder durch die auffällige Antwort lösen konnte, sind entfernt oder neu gebaut, vorher und nachher mit blinden Lösern gemessen. Das Aufwärmen ist aus den Fragen neu gebaut, die bestehen.",
        "Der Hörcheck mit echten Stimmen ist gebaut und bleibt zu, bis 18 Pflegesätze freigegebene Aufnahmen haben. Heute gibt es keine, und die Seite sagt das.",
        "Schweizer Hochdeutsch: 50 weitere Alltagswörter (Billett, Perron, Glace, Poulet, Abwart …) mit Quelle.",
      ],
    },
    {
      date: "2026-12-08",
      tag: "improvement",
      title: "Frag Heidi behält eine Nachricht und ihre Antwort im Blick",
      summary:
        "Wenn du eine Nachricht oder eine E-Mail einfügst und um eine Antwort bittest, behält Heidi die ursprüngliche Nachricht und deine früheren Wünsche und vertauscht Absender und Empfänger nicht mehr.",
      items: [
        "Erklären, Übersetzen oder Entwerfen wird aus deiner aktuellen Bitte gewählt.",
        "Braucht eine Antwort deine Entscheidung, fragt Heidi, was du sagen willst, statt etwas zu erfinden.",
      ],
    },
    {
      date: "2026-12-05",
      tag: "fix",
      title: "Heidi antwortet immer auf Züridütsch",
      summary:
        "Du schreibst Heidi in irgendeiner Sprache, sie antwortet auf Züridütsch, in kurzen Sätzen auf deiner Stufe, als Gespräch. Deine eigene Sprache gibt es auf Wunsch: «Übersetzen».",
      items: [
        "Das ersetzt die Regel vom 4. Dezember («Heidi erklärt in der Sprache, in der du schreibst»): die war falsch, denn der Chat soll Züridütsch üben.",
        "Wie lang und schwer die Sätze sind, folgt der Einstellung «Schwierigkeit» beim Üben; ohne Einstellung: Anfänger.",
        "Fragen zur Schweiz (Abstimmungen, Ständemehr, Kantone) bekommen eine kurze, geprüfte Antwort; weiss Heidi etwas nicht sicher, sagt sie es. Am 5. Dezember hatte sie ein Vetorecht der Kantone bei einem Austritt erfunden, das es nicht gibt.",
        "Unter einer Antwort steht keine Selbstbeschreibung des Modells mehr («neutral — Provides factual information without bias.»).",
        "Die vorgeschlagenen Antworten zum Antippen sind Züridütsch.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "fix",
      title: "Deutsche Fragen werden deutsch beantwortet; Stammtisch: gefilterte Zeilen, Aufstehen, Layout",
      summary:
        "Wer Heidi auf Deutsch etwas fragt, bekommt die Erklärung auf Deutsch, auch auf der englischen Seite. Am Stammtisch zeigt eine gefilterte Zeile den anderen keine fremden Worte mehr.",
      items: [
        "Eine deutsche Frage oder Bitte («Wie sage ich das höflicher?») wird auf Deutsch erklärt. Nur eine eingefügte Zeile zum Entschlüsseln folgt weiter dem bisherigen Gespräch.",
        "Die Zeile unter dem Chat nennt die Sprache der letzten Antwort, nicht die der Seite.",
        "Wenn alle kostenlosen Modelle gerade «beschäftigt» melden, versucht Heidi es nach drei Sekunden noch einmal, statt gleich aufzugeben.",
        "Stammtisch: Eine gefilterte Zeile erscheint für die anderen als «Heidi hat hier etwas gefiltert.», nie als andere Worte im Namen der Person. Wer sie schrieb, sieht sie markiert: «Heidi hat das nicht weitergegeben.»",
        "Stammtisch: Wer aufsteht oder lange nichts mehr von sich hören lässt, ist beim nächsten Abruf der anderen weg oder «abwesend».",
        "Stammtisch auf dem Handy und am Laptop: Das Schreibfeld liegt über der Leiste unten, die Filter darüber, und die letzte Zeile bleibt lesbar.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "fix",
      title: "Heidi erklärt in der Sprache, in der du schreibst",
      summary:
        "Wer im Chat Englisch schrieb, bekam die Erklärung oft auf Deutsch zurück, weil nur die Sprache der Seite zählte. Jetzt zählt deine letzte Nachricht.",
      items: [
        "Die Erklärung kommt in der Sprache deiner letzten Nachricht. Schreibst du nur «ok», einen Namen oder ein einzelnes Wort, bleibt die Sprache des Gesprächs, sonst die der Seite.",
        "Zürichdeutsch bleibt Zürichdeutsch: Heidis Sätze und Vorschläge im Dialekt ändern sich nicht.",
        "Der Chat schickt weniger alten Verlauf mit, das spart Antwortzeit.",
        "Der Stammtisch ist durchgesehen: Zwei Personen, die gleichzeitig Platz nehmen, bekommen sicher zwei Plätze, und wer jemanden gesperrt hat, trifft ihn auch über einen Link nicht mehr.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "feature",
      title: "Der Stammtisch: mit anderen Lernenden reden",
      summary:
        "Bisher hast du mit Heidi allein geübt. Am Stammtisch redest du mit anderen, die Zürichdeutsch lernen, zu zweit oder in der Gruppe. Je mehr Situationen du gelernt hast, desto mehr kannst du dort.",
      items: [
        "Unter «Zusammen üben» führt «Setz dich an den Stammtisch» zu einem Tisch: über eine Situation, die du gelernt hast, oder ein eigenes Thema.",
        "Schreibst du noch nicht Zürichdeutsch, zeigt dir Heidi deinen Satz im Dialekt, bevor du ihn sendest. Eigene Sätze geben am meisten Punkte, und der Tisch füllt zusammen ein Ziel.",
        "Heidi liest mit und filtert Beleidigungen, Anzügliches, Drohungen und Hass. Was sie filtert, ist für die anderen als gefiltert markiert.",
        "Du kannst Heidis Hilfe und den Filter ausschalten. Ungefiltert liest du nur, wer das auch so gewählt hat.",
        "Wartet gerade niemand, setzt sich Heidi zu dir, bis jemand kommt.",
        "Der Stammtisch braucht ein Konto und ist für Erwachsene. Ein stiller Tisch wird mit allen Nachrichten gelöscht.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "fix",
      title: "Der Vorschlag «Zu deinen Situationen hinzufügen?» kommt jetzt wirklich",
      summary:
        "Seit gestern sollte Heidi im Chat eine Situation vorschlagen, wenn eine eingefügte Nachricht klar dazu gehört. Mit einer echten Antwort kam der Vorschlag nie. Das ist behoben.",
      items: [
        "Die Ursache: Das Feld für die Situation stand nur in einem Zusatz am Ende der Anweisung, nicht im Antwortformat, das das Sprachmodell ausfüllt. Jetzt steht es im Format.",
        "Dafür gibt es weiterhin keinen zweiten Aufruf eines Sprachmodells, und der Vorschlag kann nur eine Situation aus dem Kurs nennen, die du noch nicht gewählt hast.",
        "Die Zeile der Nebensprache erschien einmal direkt nach einer falschen Antwort. Sie kommt jetzt nur noch, wenn die eben gegebene Antwort nicht falsch war.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "improvement",
      title: "Auch die übrigen Seiten zeigen, was sie sagen",
      summary:
        "Nach Whitepaper, Methode und Startseite haben jetzt auch die Seiten für Organisationen, der Blog, «Über Heidi», Datenschutz, Impressum und die Modellseite Bilder und Zahlen, wo vorher nur Text stand.",
      items: [
        "Jede Seite für einen Bereich (Pflegeheime, Spitäler, Schulen und die anderen) beginnt mit einem Foto, und der Weg zu einem Pilot ist als Weg in drei Schritten gezeichnet.",
        "«Über Heidi» zeigt den Kurs in vier gezählten Zahlen, jede führt zu dem, was sie zählt.",
        "Datenschutz: drei Zahlen vor der Liste sagen, wie viele Zeilen nur auf deinem Gerät liegen, wie viele auf unserem Server und wie viele bei einem Anbieter.",
        "Impressum: Neben jedem Bildnachweis steht das Bild, zu dem er gehört.",
        "Modelle: Der Anteil sauberer Antworten steht auch als Balken da, mit und ohne Heidis Prüfung untereinander.",
        "Der Blog beginnt mit einem Foto. Im Menü «Lernen» war «Gepflogenheiten» auf schmalen Bildschirmen abgeschnitten; das ist behoben.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "fix",
      title: "Anmelden über fragheidi.ch",
      summary:
        "Wer Heidi über fragheidi.ch öffnete, konnte sich nicht anmelden: Es stand nur «Das hat nicht geklappt», und nach zehn Versuchen war die Anmeldung für eine Viertelstunde gesperrt.",
      items: [
        "Die Anmeldung gehörte noch zur alten Adresse heidi.orangecat.ch. Seiten auf fragheidi.ch führen jetzt dorthin weiter, bis der Umzug fertig ist; danach läuft es umgekehrt.",
        "«Weiter mit OrangeCat» kommt damit wieder dort an, wo man angefangen hat.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Eine Seite für das, was hier üblich ist",
      summary:
        "Was mit einem Satz gemeint ist, wie man etwas sagt, ohne anzuecken, und welche Wörter verraten, woher jemand kommt: Das stand verstreut. Jetzt hat es eine Seite im Menü, gleich nach den Situationen.",
      items: [
        "«Gepflogenheiten» im Menü unter dem Lernstoff führt auf die Seite «Was hier üblich ist».",
        "Jede Gepflogenheit steht mit ihrer Quelle da und mit den Sätzen, an denen du sie übst.",
        "Sechs Situationen, in denen nicht die Wörter schwer sind: das höfliche Nein, der Bünzli, die Waschküche, die Nachbarn, der Apéro, der Small Talk.",
        "Drei Wörter, die nicht überall gleich heissen, abgelesen im Sprachatlas für sieben Mundarten.",
        "Die Seite ist absichtlich klein: Über Gepflogenheiten steht dort nur, was sich belegen lässt.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Heidi Max neben Heidi Plus",
      summary:
        "Auf «Pläne» steht jetzt ein zweites Abo, Heidi Max, mit monatlich und jährlich wie bei Plus. Wechseln zwischen Plus und Max geht über «Abo verwalten».",
      items: [
        "Die Karten von Plus und Max nennen jetzt ihre Mengen: Fragen pro Tag, Minuten mit Heidis eigener Stimme, Diktate und wie oft der Rückblick kommt. Max gibt rund dreimal so viel wie Plus.",
        "Ein Fehler ist behoben: Plus hatte 60 Fragen am Tag, weniger als gratis (100). Wer mehr bezahlt, bekommt jetzt nie weniger; Plus hat 300.",
        "Der Rückblick kommt mit Max jede Woche, sonst alle 30 Tage.",
        "Ein stärkeres Modell und Aufnahmen von Leuten, die mit Züridütsch aufgewachsen sind, stehen als «bald» da: Es gibt sie noch nicht, und die Seite sagt das.",
        "Ist die Zahlung noch nicht eingeschaltet, sagt der Knopf das, statt zu Stripe zu führen; mit einem Testschlüssel steht «Testmodus» auf der Seite.",
        "Preise stehen weiter nicht im Code: Sie werden unter «Verwalten» → «Geld» → «Zahlungen» gesetzt, zusammen mit dem Stripe-Schlüssel.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "Die Knöpfe sprechen dich an: «Frag Heidi»",
      summary:
        "Knöpfe, mit denen du etwas anfängst, sagen es jetzt als Aufforderung an dich: «Frag Heidi» statt «Heidi fragen», «Entdecke die Situationen», «Fang an», «Probier es aus», «Erstell dein Gratis-Konto». Dasselbe in allen sieben Sprachen.",
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "Die Seiten über Heidi zeigen, was sie sagen",
      summary:
        "Das Whitepaper, die Methode und die Startseite haben Abbildungen bekommen, und zwei Stellen im Whitepaper, die nicht mehr stimmten, sind berichtigt. Heidi ist neu auch unter fragheidi.ch erreichbar.",
      items: [
        "Heidi antwortet auch unter fragheidi.ch; heidi.orangecat.ch funktioniert weiter.",
        "Whitepaper: der Kurs in vier gezählten Zahlen und sechs Abbildungen, etwa der Weg einer Zeile durch das Gate und was auf dem Gerät bleibt.",
        "Whitepaper berichtigt: Mit Konto wird dein Lernstand mit dem Konto gespeichert, und eine Aufnahme auf Zürichdeutsch wird gesendet, wenn du antippst, ob dich eine Maschine verstanden hat. Vorher stand dort, nichts davon verlasse das Gerät.",
        "Startseite: die Schleife als Weg in fünf Schritten, und die Aufnahme der echten App bei den Pflege-Situationen.",
        "Methode: die Regelliste in Spalten statt als ein langer Streifen, und am Ende führt die Seite in den Chat.",
        "Technik: die Fehlerraten auch als Balken. Fahrplan: Heidi Plus und Zusammen üben gibt es inzwischen, sie stehen nicht mehr als Zukunft da.",
        "Ein Foto aus Zürich über Whitepaper, Methode, Fahrplan, Änderungen, Mitmachen und der Seite für Organisationen.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "Jede Frage muss etwas lehren, und «fast» ist nicht «falsch»",
      summary:
        "Fragen, die man ohne Züridütsch richtig hatte, oder deren falsche Antwort nichts testete, werden nicht mehr gestellt. Eine Form, die man in Zürich auch hört, gilt nicht mehr als falsch.",
      items: [
        "Gestellt wird eine Frage nur, wenn ihre richtige Antwort etwas über Züridütsch zeigt; übrig bleiben 4472 Fragen.",
        "Eine Form aus einer anderen Gegend, etwa «goht» statt «gaht», heisst jetzt «Fast»: Du siehst, woher sie kommt, und welche Form man in Zürich sagt. Sie zählt als schwer, nicht als Fehler.",
        "Ist eine Antwort falsch, steht dabei, warum, mit der Regel, gegen die sie verstösst.",
        "Bei «mir» und «si», die zwei Bedeutungen haben, zeigt eine Zeile, woran man die gemeinte erkennt.",
        "Ein Fehler ist behoben: «Was heisst «wo» hier?» las das «wo» in «Ah, wo dänn?» in der falschen Bedeutung.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Pläne: Gratis, Heidi Plus, eigener KI-Schlüssel, Organisationen",
      summary:
        "Die Seite «Pläne» sah nicht nach einem Abo aus, und wer einen eigenen KI-Schlüssel hat, fand ihn nicht. Jetzt stehen vier Pläne nebeneinander.",
      items: [
        "Heidi Plus monatlich oder jährlich, jederzeit kündbar; vor dem Bezahlen fasst ein Schritt zusammen, was du abschliesst, und du bestätigst die Verlängerung.",
        "«Eigener KI-Schlüssel»: Heidi läuft mit deinem eigenen Schlüssel eines Anbieters, ohne Tageslimit; der Link führt direkt zur Eingabe in den Einstellungen.",
        "Organisationen: Kontakt statt Preis.",
        "In den Einstellungen zeigt «Abo», wann es sich verlängert oder endet, mit «Abo verwalten».",
        "Der Heidi Pass bleibt als einmalige Zahlung ohne Verlängerung.",
        "Preise stehen nicht im Code: solange keine gesetzt sind, steht bei Plus «Bald verfügbar».",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Üben, neu gedacht: schwerere Fragen, Zeit zum Lesen, Wörter antippen, selbst wählen, zusammen spielen",
      summary:
        "Die Übungen waren zu leicht, wiederholten sich und gingen weiter, bevor man lesen konnte. Jetzt testen die falschen Antworten etwas, du wählst, was du übst, und kannst andere herausfordern.",
      items: [
        "Falsche Antworten sehen aus wie die richtige: dieselbe Zeile mit einem hochdeutschen Wort, einer Form aus einer anderen Gegend oder einem Artikel, den das Nomen nie hat. Unter jeder steht, warum sie falsch ist. Formen, die Zürcher wirklich sagen («hesch», «Wann»), gelten nie als falsch.",
        "Neue Übung «Welches Wort ist nicht Züridütsch?»: tippe das Wort an, das in der Zürcher Zeile nicht hingehört.",
        "Nach einer richtigen Antwort läuft ein Balken in «Weiter», so lang wie der Text; eine Berührung oder «Anhalten» hält ihn an. Nach einer falschen Antwort geht es nie von selbst weiter. In den Einstellungen: «Von selbst weiter» an oder aus.",
        "Statt zu tippen kannst du Wörter antippen: jede Schreibfrage gibt es auch mit Wortkacheln. Deine Gewohnheit: Wählen, Antippen oder Tippen.",
        "«Was willst du üben?» auf /practice und auf deiner Seite: nur Wörter, Formen, ein Grammatikthema, eine Situation, einen ganzen Bereich wie die Pflege, oder deine Lücken.",
        "«Bis es sitzt»: ein Thema üben, bis jede Frage zweimal richtig war, mit Abstand und in schwererer Form; Fehler kommen nach zwei bis vier Fragen zurück.",
        "«Schwerste zuerst», gemischte Reihenfolge, und was du heute richtig hattest, kommt heute nicht wieder, auch nicht in den Situationen.",
        "«Was du kannst» (/progress): eine Karte deiner Themen, was sitzt, was fehlt, und was du noch nicht angefangen hast, mit «Üben» und «Bis es sitzt» direkt daneben.",
        "Zusammen spielen: einen Freund mit einem Link herausfordern, oder eine Live-Runde mit Code, Zeit und Rangliste.",
        "Die Situationen fragen jetzt in derselben Form wie das Üben.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Drei Situationen für den Ernstfall, und derbe Wörter nur auf Wunsch",
      summary:
        "Neu: von der Polizei angehalten werden, 144 anrufen, und die Notfallstation als Patientin oder Patient. Derbe Wörter zeigt und fragt Heidi nur noch, wenn du das im Profil einschaltest.",
      items: [
        "Die drei Situationen sagen oben und deutlich, dass sie noch niemand gelesen hat, der Zürichdeutsch als Muttersprache spricht, und dass du im Ernstfall anrufst und in der Sprache redest, die du am besten kannst.",
        "Die Notfallstation aus Patientensicht ist dasselbe Gespräch wie in der Spital-Situation, mit vertauschten Rollen: kein Satz ist neu.",
        "In den beiden anderen sind sechs Wörter neu im Kurs. Fünf sind im Schweizerischen Idiotikon nachgeschlagen (Polizī, Nōtfall, Antwort, ātmeⁿ, Telefōn); «Ambulanz» steht dort nicht und ist geschrieben wie im Schweizer Hochdeutschen.",
        "Sechs derbe Wörter («Tubel», «huere» …) sind aus der Wortliste und den Übungen ausgeblendet, bis du sie mit der Zeile «Derbe Wörter» einblendest. Bei Slang steht jetzt, wo er passt.",
        "Nicht gebaut: Pakete für Berufe (Polizei, Sanität, Feuerwehr). Dafür braucht es eine Partnerorganisation.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Nebenbei: eine weitere Landessprache mitnehmen",
      summary:
        "Im Profil kannst du Französisch oder Italienisch als Nebensprache einschalten. Nach einer Antwort zeigt Heidi dann ihr Wort als zusätzliche Zeile, aber nur bei Wörtern, die bei dir schon sitzen.",
      items: [
        "«Sitzen» heisst: Die Frage ist nach einer Pause wiedergekommen und du hast sie wieder richtig beantwortet, oder du hast das Wort selbst getippt. Vorher kommt die Zeile nicht.",
        "Dass zwei ähnliche neue Dinge zugleich einander stören, ist unsere Annahme, kein Befund, den wir belegen. Deshalb wartet die Zeile.",
        "Die Wörter stammen aus den Glossaren, die es für diese Sprachen schon gibt: Entwürfe, die noch niemand gegengelesen hat.",
        "Rätoromanisch folgt, sobald es ein geprüftes Glossar hat.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "32 Wörter mehr, aus den Sätzen der Situationen",
      summary:
        "Die Wortliste hat jetzt 301 statt 269 Wörter. Neu sind die meistgebrauchten Wörter aus den Situationen, die bisher nicht nachzuschlagen waren, etwa «debii», «Dokter», «sälber» und «gömmer».",
      items: [
        "Jedes neue Wort steht mit der Bedeutung da, die die Sätze selbst ihm geben: mindestens drei Sätze sagen es und übersetzen es so. Ein Test hält das fest.",
        "Nicht aufgenommen: Wörter, die das Deutsche schon verrät («guet», «vo»), und Wörter, die die Sätze verschieden übersetzen.",
        "Zwei dünne Grammatikthemen haben mehr Fragen: Konjunktiv 48 statt 9, unbetonte Pronomen 36 statt 11. Dafür wurden 25 vorhandene Sätze dem Thema zugeordnet, um das sie sich drehen.",
        "Partizipien, Hilfsverb im Perfekt und Verbstellung bleiben, wie sie sind: Ihre Sätze gehören schon zum Thema «kein Präteritum», und ein Satz nennt ein Thema.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Wer Zürichdeutsch spricht, kann die Sätze jetzt auch sagen",
      summary:
        "Bisher konnte man einen Satz gegenlesen: stimmt, stimmt nicht. Jetzt kann man ihn auf derselben Seite auch aufnehmen, vom Handy aus, ohne Konto und ohne Termin. So bekommen die Sätze echte Stimmen.",
      items: [
        "Nach «So sagt man das» erscheint beim Satz «Magst du den Satz einmal sagen?»: aufnehmen, anhören, senden.",
        "Vor dem Senden verlässt nichts das Gerät. Neben dem Knopf steht, was das Senden erlaubt: dass Heidi die Aufnahme Lernenden vorspielt.",
        "Jede Aufnahme hört zuerst ein Mensch bei Heidi an. Erst nach der Freigabe hören Lernende sie.",
        "Wer eine Aufnahme gesendet hat, nimmt sie auf derselben Seite wieder zurück; dann ist sie gelöscht.",
        "Freigegebene Stimmen stehen in der Satzliste der Situation als «Anhören», ein Knopf pro Person.",
        "Eine Computerstimme gibt es für Zürichdeutsch weiterhin nicht: Wo niemand den Satz gesagt hat, steht kein Knopf.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Was ein Satz hier bedeutet, über die Wörter hinaus",
      summary:
        "«Chasch das bis morn aaluege?» heisst wörtlich nur: Kannst du das bis morgen anschauen? Von der Person, die die Arbeit verteilt, ist es der Auftrag. Solche Gepflogenheiten stehen jetzt beim Satz, jede mit ihrer Quelle.",
      items: [
        "In einer Situation erscheint der Hinweis «Was hier üblich ist», nachdem du die Frage zum Satz beantwortet hast, nicht davor.",
        "Beim Bestellen in der Bäckerei und im Restaurant steht er über dem Satz, den du selbst baust: «Ich hett gärn …», nicht «Ich krieg …».",
        "In der Satzliste jeder Situation steht er unter dem Satz, mit Link zu den Quellen.",
        "Zum Start sind es zwei Gepflogenheiten auf vier Sätzen. Mehr kommt nur mit einer Quelle oder mit einer Person aus Zürich, die dafür einsteht.",
        "Dass «mer luegt dänn» meist ein Nein ist, bleibt in der Situation «Wenn Nein nicht Nein heisst» und hat hier noch keinen Eintrag: Wir haben dafür keine Quelle gefunden, die es für Absagen sagt.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Eine Sache am Stück üben: Verbformen, Artikel, Lautregeln",
      summary:
        "Gang, gaasch, gaht, gönd: Solche Formen sitzen erst, wenn sie hintereinander kommen. Eine Runde kann jetzt nur eine Art Frage stellen, quer durch alle Verben und Situationen.",
      items: [
        "Auf der Übungsseite stehen drei solche Runden mit der Zahl ihrer Fragen: nur Verbformen, nur Artikel, nur die Lautregeln.",
        "Geht dir eine dieser Arten immer wieder daneben, steht sie in «Daran hängst du gerade» an erster Stelle.",
        "Heidis Rückblick schlägt die Runde vor, sobald du mindestens acht solche Fragen beantwortet und drei von zehn verfehlt hast, vor den einzelnen Themen.",
        "Alle Formen eines einzelnen Verbs übst du wie bisher von seiner Wortseite aus: «Nur dieses Wort üben».",
        "Heidis Rückblick schreibt kein ß mehr.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Der Chat kann dein Profil kennen, wenn du das einschaltest",
      summary:
        "Mit der Profilzeile «Im Chat» gehen mit einer Nachricht ein paar Zeilen aus deinem Profil mit, damit die Antworten zu dir passen. Ausgeschaltet, wie am Anfang, weiss der Chat nichts über dich.",
      items: [
        "Mitgeschickt wird: wofür du lernst, deine gewählten Situationen und wie gut dein Deutsch ist. Nichts aus deinem Übungsverlauf, und gespeichert wird davon bei uns nichts.",
        "Gehört eine eingefügte Nachricht klar zu einer Situation, die du nicht gewählt hast, fragt Heidi unter der Antwort: «Das klingt nach «Schule». Zu deinen Situationen hinzufügen?» Hinzugefügt wird nur mit deinem Tipp.",
        "Dafür gibt es keinen zweiten Aufruf eines Sprachmodells: Der Vorschlag kommt in derselben Antwort, und er kann nur eine Situation aus dem Kurs nennen.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "Jeder deiner Gründe kommt dran, und zwei Fragen kommen erst, wenn sie zählen",
      summary:
        "Wer mehrere Gründe angegeben hat, bekommt neue Fragen aus allen: Ein Grund mit vielen Situationen verdrängt keinen mit wenigen mehr. Und nach einer Runde fragt Heidi einmal nach deinem Wochenziel und einmal nach der Erinnerung.",
      items: [
        "Gemessen über zwölf Runden mit «Arbeit» und «Neu hier»: vorher 33 neue Fragen aus der Arbeit und 73 aus «Neu hier», jetzt 54 und 53.",
        "Am Ende einer Runde steht einmal die Frage, an wie vielen Tagen pro Woche du üben möchtest. Mit «Jetzt nicht» ist sie weg; im Profil bleibt sie als Zeile.",
        "Die Erinnerung per E-Mail wird nur noch einmal angeboten statt nach jeder Runde, und nur mit einem Konto, das eine E-Mail bekommen kann.",
        "Das sind feste Regeln. Kein Sprachmodell wertet dafür etwas aus.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "platform",
      title: "Der Kurs ist gezählt: 4472 Fragen, 269 Wörter, 53 Situationen",
      summary:
        "Was im Kurs steckt, wird jetzt aus dem Material selbst gezählt, an einer Stelle. Bisher zählten drei Seiten je für sich, und niemand sah das Ganze.",
      items: [
        "4472 Übungsfragen, davon 254 zu Verbformen und 13 zu Artikeln; 53 Situationen mit 1113 Sätzen; 269 Wörter in der Wortliste, 87 davon mit ihren Formen; 21 Grammatikthemen.",
        "Auf ein Wort der Wortliste kommen 17 Fragen: Die meisten Fragen stammen aus den Sätzen der Situationen. Die Wortliste ist die dünnste Stelle.",
        "Wer Heidi verwaltet, sieht die Zahlen unter «Inhalt», mit den dünnen Stellen zuerst. «pnpm run inventory» gibt dieselben Zahlen aus.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Bedeutungen in einer anderen Sprache als die Seite",
      summary:
        "Im Profil wählst du mit der Zeile «Bedeutungen auf», in welcher Sprache Heidi dir Bedeutungen zeigt: unabhängig davon, in welcher Sprache du die Seite liest.",
      items: [
        "Wer Heidi auf Schweizerdeutsch liest, kann die Bedeutungen jetzt auf Russisch, Englisch, Französisch oder Italienisch haben. Vorher gab es dort nur Deutsch.",
        "Wählst du eine Sprache und dein Deutsch stand auf «gut», stellt Heidi es auf «etwas»: Deutsch bleibt stehen, die gewählte Sprache kommt dazu. Mit der Zeile «Dein Deutsch» änderst du das.",
        "Auf Rätoromanisch gibt es noch keine Bedeutungen: dafür fehlt ein geprüftes Glossar.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Weitere Sprachen: Was du aus Französisch, Italienisch oder Englisch kennst, zählt",
      summary:
        "Im Profil kannst du angeben, welche Sprachen du sonst noch kannst. Ein Wort, das du aus einer davon hast, gilt für dich als leicht, und Heidi nennt dir das bekannte Wort.",
      items: [
        "«Velo», «Trottoir», «Poulet», «Coiffeur», «Glace», «Billett», «merci», «Salü» und «Tram» mit Französisch; «Tram», «Tschau» und «Peperoni» mit Italienisch; «Tram» mit Englisch.",
        "Wo eine Sprache in die Irre führt, steht eine Warnung: französisch «perron» ist die Treppe vor der Haustür, nicht der Bahnsteig; englisch «pepperoni» ist eine Wurst.",
        "Es sind fünfzehn Einträge, jeder im Wörterbuch der jeweiligen Sprache nachgeschlagen. Kein Modell rät hier etwas, und es ist bewusst eine kurze Liste.",
        "Die Frage ist freiwillig und steht als Zeile «Weitere Sprachen» im Profil. Ohne Auswahl bleibt alles genau wie bisher.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Heidis Rückblick: auf Wunsch, höchstens einmal pro Woche",
      summary:
        "Auf deiner Seite kannst du Heidi bitten, sich anzusehen, wie es läuft. Sie sagt, was dir am öftesten danebengeht, und schlägt bis zu drei Dinge vor, die du mit einem Tipp startest.",
      items: [
        "Der Rückblick läuft nur, wenn du ihn startest, und frühestens nach sieben Tagen wieder. Nichts wird von selbst ausgewertet.",
        "Ein Sprachmodell bekommt dafür nur Zahlen: wie oft welches Grammatikthema und welche Situation gefragt und verfehlt wurde. Keine Sätze, nichts, was du geschrieben hast.",
        "Vorschlagen kann Heidi nur, was auf einer festen Liste steht: ein Thema gezielt üben, eine Situation nochmals üben, zuerst die Wiederholungen, eine Stufe leichter oder schwieriger.",
        "Antwortet kein Modell, bekommst du dieselben Vorschläge mit einem Satz von uns.",
        "Ab etwa dreissig Antworten gibt es etwas zu lesen. Vorher steht das dort.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "Das Profil fragt weniger, und du kannst mehrere Gründe nennen",
      summary:
        "Die Einrichtung waren sieben Fragen hintereinander, und «Wofür lernst du?» liess nur eine Antwort zu. Jetzt sind es höchstens vier, und die Situationen folgen aus deinen Gründen.",
      items: [
        "«Wofür lernst du?» nimmt mehrere Antworten: Wer in der Pflege arbeitet und ein Kind in der Schule hat, wählt beides.",
        "Die nächste Frage zeigt nur die Situationen zu deinen Gründen. Alle anderen stehen unter «Weitere Situationen».",
        "Nimmst du einen Grund zurück, gehen seine Situationen mit. Was du selbst oder über einen anderen Grund gewählt hast, bleibt.",
        "Wochenziel, Erinnerungen und Interessen fragt die Einrichtung nicht mehr. Sie stehen als Zeilen im Profil und lassen sich dort beantworten.",
        "Auf der letzten Seite der Einrichtung öffnet ein Tipp auf eine Zeile ihre Frage. Vorher führte nur «Zurück» durch alle Fragen.",
      ],
    },
    {
      date: "2026-12-02",
      tag: "fix",
      title: "Chat, Sprechen, Aufwärmrunde und Anmeldung: neun Fehler behoben",
      summary:
        "Eine zweite Runde durch die englische Seite: Der Chat übersetzte «Chunnsch au no verbi?» ohne «auch», nannte einen ungeprüften Satz «geprüft», und mehrere Knöpfe und Hinweise stimmten nicht.",
      items: [
        "«Was heisst Chunnsch au no verbi?» bedeutet «Kommst du auch noch vorbei?» auf jedem Modell: «au» ist «auch», «no» ist «noch», nie «wieder».",
        "Unter einer Antwort steht «Keine fremden Dialektformen gefunden» nur noch, wenn die Prüfung wirklich Dialekt gelesen hat.",
        "Beim Sprechen steht unter der Aufgabe, in welcher Sprache du sie sagst.",
        "Die Aufwärmrunde fragt in «du», wo die Zeile «du» sagt, und der Schalter «Antworten auch in meiner Sprache zeigen» lässt sich wieder ausschalten.",
        "Die Anmeldung ruft ohne Konto nicht mehr /api/progress auf, «Konto erstellen» ist 44 Pixel hoch, und der Knopf der gemeinsamen Anmeldung sagt, dass danach noch die Auswahl kommt.",
        "Auf «Hören» steht die erste Überschrift nicht mehr doppelt.",
      ],
    },
    {
      date: "2026-12-02",
      tag: "fix",
      title: "Fünf Fehler aus einem Gang durch die englische Seite",
      summary:
        "Wer die Seite auf Englisch liest, fand eine deutsche Fehlerseite, eine Aufwärmrunde ohne ein Wort Englisch, einen falsch übersetzten Beispielsatz, einen Knopf, der beim Laden wanderte, und einen «Zuhören»-Schritt ohne Ton.",
      items: [
        "Eine Seite, die es nicht gibt, sagt das jetzt in der Sprache der Seite, in allen sieben, und «Zurück zum Start» führt auf deren Startseite. Vorher stand unter /en/… immer Deutsch.",
        "In der Aufwärmrunde zeigt ein leiser Link unter den Antworten diese auf Tipp auch auf Englisch, Französisch, Italienisch oder Russisch. Das ist dieselbe Wahl wie «Wie gut ist dein Deutsch? Etwas» im Profil. Der Zürcher Satz selbst bleibt unübersetzt: Er ist die Frage.",
        "Der Chat kennt jetzt den Beispielsatz der Startseite samt Bedeutung und seinen Wörtern: «Chunnsch au no verbi?» hiess dort «Do you also still verb?». «verbi» ist «vorbei».",
        "Der «Los»-Knopf einer Situation bewegt sich nicht mehr: Die Wörter der Szene blenden ein statt aufzusteigen, und die Zeile für «Von vorn beginnen» hat immer ihren Platz.",
        "Der Schritt hiess «Zuhören», spielte aber nichts ab. Er heisst jetzt «Verstehen»: Aufnahmen dieser Sätze gibt es nicht, und eine Gerätestimme spricht kein Züridütsch.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "Falsche Antworten, die zum Nachdenken zwingen",
      summary: "Bei «Was heisst dieses Wort?» war die richtige Antwort oft die, die dem Wort am ähnlichsten sieht. Wer kein Zürichdeutsch kann und einfach das Ähnlichste antippt, lag in 71 von 100 Fragen richtig. Jetzt sehen auch die falschen Antworten dem Wort ähnlich, und dieses Raten trifft nur noch so oft wie Zufall.",
      items: [
        "Ein Wort, das genau wie sein deutsches Wort aussieht («dört», dort), wird hier nicht mehr abgefragt, weil die Frage nichts prüft. Es bleibt in den Karten und im Raster.",
        "Nach dem Aufwärmen sagt Heidi Gästen, dass ihr Fortschritt nur in diesem Browser liegt, und wie ein Konto ihn auf jedes Gerät mitnimmt.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "Fragen kommen zurück, kurz bevor du sie vergisst",
      summary: "Jede Frage hat jetzt ihr eigenes Gedächtnis: was sicher sitzt, kommt seltener, was wackelt, öfter. Heidi zeigt nur noch, was heute dran ist, höchstens 24 Fragen, statt eines Bergs, der immer wächst.",
      items: [
        "Wenn viel offen ist, kommen weniger neue Fragen dazu, bis du aufgeholt hast.",
        "Die Schwierigkeit stellt sich so ein, dass du etwa vier von fünf Fragen richtig hast.",
        "Was du schon geübt hast, behält seinen Termin.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "feature",
      title: "Deine Interessen führen zum Üben und zu Texten",
      summary:
        "Im Profil stehen jetzt auch Essen und Kochen, Familie, Arbeit, Natur und Wetter, Games und Anime. Auf der Leseseite zeigt «Zu deinen Themen» die Wörter des Kurses zu jedem Thema, übt sie, und schreibt auf Knopfdruck einen kurzen Text dazu oder erzählt die Nachricht des Tages von SRF nach.",
      items: [
        "Jeder Text geht durch dieselbe Prüfung wie die Sätze im Chat; besteht er sie auch im zweiten Versuch nicht, wird er nicht gezeigt.",
        "Jeder Text trägt den Hinweis «Von Heidi geschrieben, nicht von Menschen gelesen». Bei der Nachricht stehen Schlagzeile und Link zur Meldung; der Artikel wird nicht kopiert.",
        "Ein Text zählt wie eine Frage im Chat gegen das Tageskontingent.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "feature",
      title: "Jede Antwort zählt, pro Wort und Satz",
      summary:
        "Heidi merkt sich jetzt pro Wort und Satz, wie oft es gefragt wurde, wie oft du richtig lagst, wie oft du getippt statt gewählt hast und was du zuletzt falsch geantwortet hast. Auf der Seite eines Wortes steht das, sobald es einmal gefragt wurde.",
      items: [
        "Im Browser gespeichert und mit Konto auf jedes Gerät mitgenommen; die Datenschutzseite nennt es, und es lässt sich mit allem anderen löschen.",
        "Der erste Schritt des neuen Übens: Der Fragenplan und dein Bereich bauen darauf auf.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "Die Seiten für Organisationen beantworten, was eine Leitung fragt",
      summary: "Die Seiten für Organisationen sprechen Leitungen jetzt mit «Sie» an. Jede beantwortet sechs Fragen: was es kostet, wie viel Zeit es braucht, was eine Leitung sieht, wo die Daten liegen, wer dahintersteht, und was passiert, wenn es nichts bringt. Die Pflegeseite zeigt eine Minute aus der echten App.",
      items: [
        "Statt «0 von Muttersprachlern gelesen» als grosse Zahl steht in Worten, dass das Gegenlesen der erste Schritt eines Piloten ist.",
        "Die Anmeldung sagt, was ein Konto bringt: gespeicherte Gespräche, Fortschritt auf jedem Gerät, Erinnerungen, wenn du willst, und Nachweise.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "feature",
      title: "Eigene Situationen für Spital, Büro, Schule und Umzug",
      summary: "Sechzehn neue Situationen mit 320 Sätzen. Spital: Notaufnahme, Eintritt, Austritt, unter Kolleginnen. Büro: Teamsitzung, Kaffeepause, Telefon, Mitarbeitergespräch. Schule: Abholen im Kindergarten, Elternabend, Kind krank melden, Spielplatz. Umzug: Wohnungsbesichtigung, Wohnungsübergabe, Krankenkasse, Hausärztin finden. Noch nicht von Muttersprachlern gelesen, und die Seiten sagen das.",
      items: [
        "Jedes Wort, das der Kurs noch nicht hatte, ist im Schweizerischen Idiotikon nachgeschlagen.",
        "«Für die Arbeit in der Pflege» heisst jetzt «in Pflege und Spital» und öffnet beide.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "Heidi für Organisationen hat einen eigenen Weg",
      summary:
        "«Für Organisationen» steht jetzt oben in der Leiste und im Menü, mit jedem Bereich einzeln. Jeder Bereich zeigt sein Modul: die Situationen, die Sätze, die die Leute hören, die Wörter darin, und wie weit es ist.",
      items: [
        "Pflegeheime haben 14 eigene Situationen; die anderen Bereiche üben vorerst mit Alltagssituationen, und die Seite sagt das.",
        "Aufnahmen echter Stimmen kommen, sobald die Sätze von Muttersprachlern gelesen sind.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "fix",
      title: "Die Sprache deines Browsers wird richtig gelesen",
      summary:
        "Heidi wählt beim ersten Besuch die Sprache, die dein Browser zuerst nennt. Schrieb der Browser «it; q=0.9» mit Leerzeichen, wie es erlaubt ist, fand Heidi keine Sprache und zeigte Deutsch. Eine Sprache, die der Browser ausdrücklich nicht will («q=0»), konnte gewählt werden. Beides ist behoben.",
      items: [
        "Die Sprachen, ihre Namen und diese Wahl kommen jetzt aus dem gemeinsamen Sprachpaket der bitbaum-Produkte.",
        "Sonst ändert sich nichts: dieselben sieben Sprachen, dieselben Namen, dieselbe Reihenfolge, und eine einmal gewählte Sprache bleibt gewählt.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "fix",
      title: "Was Heidi nicht prüfen kann, sagt sie",
      summary:
        "Ein Satz auf Züridütsch wird jetzt so streng geprüft wie die Sätze des Kurses. Was sich sicher korrigieren lässt, wird korrigiert; ein zweifelhafter Satz wird noch einmal verlangt; Wörter, die der Kurs nicht kennt, stehen unter dem Satz.",
      items: [
        "Gesehen am 1. Dezember: «vage» wurde zu «räumlich», und die Prüfung meldete nichts.",
        "Bei einer zweifelhaften Übersetzung fragt Heidi einmal nach der Bedeutung und nennt ein Wort, das etwas anderes heisst.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "fix",
      title: "Heidi versteht «auf Hochdeutsch, bitte»",
      summary:
        "Nach einer Übersetzung wurde «shd bitte» selbst übersetzt («Bitte schauen»). Jetzt ist eine kurze Anweisung eine Anweisung: Der vorherige Text kommt noch einmal, auf Schweizer Hochdeutsch, in einer anderen Sprache, kürzer oder förmlicher.",
      items: [
        "Gilt für getippte Anweisungen und für die Knöpfe unter einer Antwort.",
        "Ein übersetzter Text wird nicht mehr als Frage an Heidi gelesen, auch nicht später im Gespräch.",
        "Wo du zwischen «Übersetzen» und «Gespräch» wechselst, steht es im Verlauf: «Ab hier: Gespräch».",
      ],
    },
    {
      date: "2026-11-30",
      tag: "fix",
      title: "«Ich chunnsch» wird jetzt erkannt",
      summary:
        "Eine Antwort des Chats schrieb nach «ich» die Form für «du», und die Prüfung meldete nichts. Jetzt erkennt sie das aus den Verbtabellen des Kurses und setzt die richtige Form ein.",
      items: [
        "Gesehen am 30. November: «Ich chunnsch leider nöd» statt «Ich chume leider nöd».",
        "Nur nach «ich» die Formen für «du», die nichts anderes sein können. Eine breitere Regel hat Sätze auf Heidis eigenen Seiten fälschlich markiert und wurde verworfen.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "Auch andersherum: vom Deutschen zum Züridütsch",
      summary:
        "In den Situationen fragt Heidi jetzt auch in die andere Richtung: Du siehst den deutschen Satz und wählst, wie man das auf Züridütsch sagt. Und nach dem Sprechen kannst du prüfen, ob dich eine Maschine verstanden hat.",
      items: [
        "«Wie sagt man das auf Züridütsch?» ersetzt die meisten «Stimmt das?»-Fragen. Alle drei Antworten sind Sätze aus derselben Situation.",
        "Beim lauten Sagen steht jetzt klar da, dass du Züridütsch sprechen sollst.",
        "«Hat mich eine Maschine verstanden?»: Auf Tipp wird diese eine Aufnahme mitgeschrieben und nicht aufbewahrt. Die Maschine schreibt Hochdeutsch; Züridütsch schreiben kann keine. Eine Note gibt es weiterhin nicht.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "Sagt man das so? Muttersprachler lesen die Sätze gegen",
      summary:
        "Wer Zürichdeutsch spricht, kann jede Situation Satz für Satz prüfen: ein Tipp pro Satz, ohne Konto. Was nicht stimmt, korrigieren wir von Hand.",
      items: [
        "Drei Antworten pro Satz: so sagt man es, so nicht, bin nicht sicher. Wer mag, schreibt oder spricht, wie es richtig heisst.",
        "Gespeichert wird die Antwort mit einer zufälligen Kennung aus dem Browser, ohne Namen. Steht so auf der Datenschutz-Seite.",
        "Organisationen können ihre eigenen Leute gegenlesen lassen; der Link steht auf der Seite für Organisationen.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "Welcher Satz ist Züridütsch?",
      summary:
        "Eine neue Aufgabe in den Situationen: Du siehst den deutschen Satz und drei fast gleiche Sätze. Einer ist Züridütsch, einer enthält ein hochdeutsches Wort, einer eine Form aus einem anderen Dialekt. Danach steht da, warum die beiden anderen nicht stimmen.",
      items: [
        "Die falschen Sätze kommen aus Heidis eigenen Dialektregeln, nichts ist erfunden.",
        "In den Pflege-Situationen sind die falschen Antworten jetzt knapp daneben («schon aufgeschrieben» gegen «noch nicht»).",
        "Heidi zählt anonym, wie oft eine Situation begonnen und beendet wird und welche Fragen oft falsch beantwortet werden: ein Tag, was gezählt wurde, eine Zahl. Kein Konto, keine Kennung. Steht so auf der Datenschutz-Seite.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "Übungen, die etwas fragen – und dein eigener Satz zum Üben",
      summary:
        "Die Übungen wiederholen nicht mehr dieselbe Frage, sondern bringen ein Wort in einer anderen Form zurück. In den Situationen fragt Heidi nach dem Wort, das du aus dem Deutschen nicht erraten kannst. Und im Chat kannst du den Satz, den Heidi dir geschrieben hat, gleich selber zusammenbauen.",
      items: [
        "Übungen: Eine Wiederholung kommt als andere Aufgabe zurück, nicht als dieselbe Frage.",
        'Situationen: «Was heisst "nöd" hier?» statt ganzer Sätze, die man am Deutschen abliest. Falsche Antworten sind knapp daneben, nicht ein anderer Satz.',
        "Situationen: Nach einer richtigen Antwort geht es von selbst weiter, wie in den Übungen.",
        "Chat: «Selber bauen» unter deinem Satz. Der Satz wird versteckt, du tippst die Wörter in die richtige Reihenfolge.",
        "Chat: Fragst du, wie du üben kannst oder was Heidi kostet, führt ein Knopf direkt zur Seite.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "fix",
      title: "Sauberer Dialekt beim Übersetzen",
      summary:
        "Die Dialektprüfung erkennt jetzt weitere hochdeutsche Wörter in einer Zürcher Zeile, etwa «welche» statt «weli». Heidi fragt dann ein zweites Mal, statt die Zeile als sauber zu zeigen.",
      items: [
        "Beim Übersetzen bleibt die Bedeutung genau: kein Dialektwort, das nur ähnlich klingt.",
        "Ein Vorschlag, der die Übersetzung bloss wiederholt, erscheint nicht mehr.",
        "Bleibt nach dem zweiten Versuch ein einzelnes hochdeutsches Wort stehen und kennt Heidi das Zürcher Wort dafür, setzt sie es selbst ein, und prüft die Zeile noch einmal.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "feature",
      title:
        "Übersetzen oder Gespräch, mit einem Tipp – und das Modell selbst wählen",
      summary:
        "Im Chat gibt es jetzt zwei Knöpfe direkt im Eingabefeld: «Übersetzen» und «Gespräch». Beim Übersetzen gibt Heidi genau deinen Text auf Züridütsch wieder und beantwortet ihn nicht. Das Modell ist jetzt auch im kleinen Chatfenster zu sehen und zu wählen.",
      items: [
        "Übersetzen: Heidi übersetzt den ganzen Text, egal worum es geht, und lehnt ihn nicht wegen des Themas ab.",
        "Unter einer Antwort, wo du eigentlich nur eine Übersetzung wolltest: «Nur übersetzen» schickt dieselbe Zeile noch einmal als Übersetzung.",
        "Der Modell-Knopf zeigt den Namen des Modells, das antwortet. Im Modell-Fenster wählst du eines der kostenlosen Modelle; es wird zuerst gefragt.",
        "Neue Seite «Modelle»: was jedes Modell hier tatsächlich geleistet hat – Antworten, sauberer Dialekt beim ersten Versuch, Tempo.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "feature",
      title:
        "In Franken bezahlen, Modelle sichtbar, eine Tagesgrenze mit Ausweg",
      summary:
        "Ein Pass kann jetzt auch in Schweizer Franken bezahlt werden, per Karte oder TWINT auf einer Zahlungsseite von Stripe. Eingeschaltet wird das, sobald Heidi ein Stripe-Konto hat. Im Chat ist das Modell jetzt für alle zu sehen und zu wechseln.",
      items: [
        "Pass-Seite: eine Karte pro Pass, mit Preis und Knopf für jede eingeschaltete Zahlungsart, Franken zuerst. Nur noch Kaufen ist ein gefüllter Knopf.",
        "Behoben: Konnte eine Rechnung nicht erstellt werden, stand unter dem Knopf eine technische Meldung («fetch failed»). Jetzt steht dort nur, dass es nicht geklappt hat.",
        "Chat: oben ein Knopf «Modell» für alle, nicht erst mit eigenem Schlüssel. Das Fenster zeigt, welche kostenlosen Modelle ohne Schlüssel antworten.",
        "Ohne Pass und ohne eigenen Schlüssel gibt es 100 Fragen am Tag. Sind sie aufgebraucht, sagt der Chat das und verlinkt den Pass; mit eigenem Schlüssel gibt es keine Tagesgrenze.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "feature",
      title:
        "Pass-Codes: ein Pass ohne Bitcoin, auch für Teams und Organisationen",
      summary:
        "Ein Pass kann jetzt mit einem Code beginnen. Wer Heidi betreibt, stellt pro Person einen Code aus, etwa für eine Organisation, die für ihre Leute bezahlt hat, und jede Person löst ihren Code auf der Pass-Seite ein. Die Seite nimmt einen Code an, ob Pässe für Bitcoin verkauft werden oder nicht.",
      items: [
        "Pass-Seite: ein Feld für einen Pass-Code. Ein Code lässt sich einmal einlösen und hängt seine Tage hinten an einen laufenden Pass an.",
        "Für Organisationen: eine Karte, die sagt, wie ein Team zu Pässen kommt, mit einem Knopf, der uns schreibt. Ein Preis steht nicht da; für Organisationen ist keiner festgelegt.",
        "Behoben: Ein Pass verdreifachte nur im Chat ohne gespeicherte Gespräche, wie viel man fragen kann. In gespeicherten Gesprächen, wo jemand mit Pass schreibt, galt die offene Grenze. Jetzt gilt das Dreifache an beiden Orten.",
        "Heidi kann Leuten mit Pass mit einem stärkeren Sprachmodell antworten. Eingeschaltet ist noch keines; die Pass-Seite sagt es erst, wenn eines eingeschaltet ist.",
      ],
    },
    {
      date: "2026-11-25",
      tag: "feature",
      title:
        "Ruhigeres Design, Übungen, die frisch bleiben, Sprechaufgaben und Bedeutungen in deiner Sprache",
      summary:
        "Ein Tag, mehrere Veröffentlichungen. Kopfzeile, Menü, Fusszeile und «Mein Bereich» sind neu gezeichnet; eine Übungsrunde bringt Neues, solange es Neues gibt, und du stellst ein, wie schwer sie ist; eine Sprechaufnahme kann eine Aufgabe beantworten und lässt sich wieder anhören; und eine Bedeutung kann in der Sprache stehen, in der du die Seite liest.",
      items: [
        "Design: Die Startseite beginnt mit einem Bild, einem Knopf und dem Chat als Karte; wer zurückkommt, sieht eine Begrüssungskarte. Der dunkle Modus ist weicher. Auf dem Telefon besteht die Kopfzeile aus dem Namen, dem Konto und einem Menü; Sprache und Hell/Dunkel stehen im Menü.",
        "Navigation: Das Menü führt auf, was man zum Lernen braucht, mit einer Zeile dazu, was hinter jeder Seite steht. Alles über das Projekt ist ein Eintrag. Die Fusszeile hat dieselben Gruppen.",
        "Hören: Eine Lektion ist ein Ausschnitt, in einer festen Reihenfolge gefragt, mit Fragen, die sich nicht durch Wortvergleich beantworten lassen. Wo der Text einer Mundartaufnahme von einer Maschine stammt, gibt es nur eine Frage zum Ganzen.",
        "Sprechen: Aufgaben aus den Sätzen der Situationen, die du selbst sagen würdest. Die eigene Aufnahme lässt sich wieder anhören, mit den Pausen auf dem Balken. Heidi sagt, ob die Bedeutung angekommen ist (ja, teilweise, nein) und nennt einen nächsten Schritt; «Nochmal, kürzer» gibt weniger Zeit für dasselbe. Eine Aufnahme hört nach zwei Minuten von selbst auf. Eine Note für die Aussprache gibt es weiterhin nicht.",
        "Behoben beim Sprechen: Ein hochdeutscher Satz im Hochdeutsch-Modus wurde als Mundart korrigiert («nicht» sollte «nöd» werden).",
        "Üben: Die Hälfte jeder Runde ist neu, solange es im gewählten Bereich Neues gibt. Was beantwortet und noch nicht fällig ist, wird nicht nochmals gefragt. Die Schwierigkeit neuer Fragen stellst du selbst ein (leichter, passend, schwerer); sie verschiebt sich auch von selbst, nach einer Reihe richtiger Antworten oder nach wiederholten Fehlern, und sagt es in einer Zeile. Fünf benannte Übungsarten. Am Ende einer Runde steht, was neu war, eine Sache zum Mitnehmen und was morgen wiederkommt.",
        "Bedeutungen: Unter «Wie gut ist dein Deutsch?» wählst du, ob eine Bedeutung auf Deutsch, auf Deutsch und in deiner Sprache oder nur in deiner Sprache steht. Auf Englisch, Russisch, Französisch und Italienisch gibt es sie für alle 253 Wörter, alle 411 Sätze der Situationen und die 459 Texte der Fragen. Es sind Maschinenentwürfe, die noch kein Mensch geprüft hat; die Daten sagen das. Auf Rätoromanisch gibt es keine: Niemand hier kann für sie geradestehen.",
        "Neu ist die Seite «Sprachen der Schweiz»: eine Sprache ist verfügbar, die anderen sind geplant, ohne Datum. Wer benachrichtigt werden will, hinterlässt Adresse, Sprache und auf Wunsch die Region; eine Bestätigungsmail wird nicht verschickt.",
        "Anrede: Heidi sagt in jeder Sprache der Oberfläche du, jetzt auch auf Französisch, Italienisch, Rätoromanisch und Russisch. Was die Höflichkeitsform lehrt («Händ Sie …?»), bleibt, wie es ist.",
        "Behoben: Unter einer Chat-Antwort stand der Name des Sprachmodells. Die Aufwärmrunde meldete bei jedem Besuch einen Fehler im Browser. Eine Wortkarte erklärte «isch gsi» mit «ich bin gewesen». Auf der Seite «Heidi bezahlen» stand ein Bezahlknopf, obwohl kein Pass verkauft wird.",
      ],
    },
    {
      date: "2026-11-15",
      tag: "improvement",
      title:
        "Ein Mikrofon auch beim Gruppennamen, beim Thema und bei der Runde",
      summary:
        "Wer eine Gruppe benennt, ein Thema vorschlägt (Titel und eine Zeile) oder eine Sprechrunde eröffnet, kann jetzt sprechen statt tippen: Das Mikrofon steht neben dem Text, und Heidis Transkription schreibt das Gesagte ins Feld. Enter schickt das Formular weiterhin ab, aber nie mitten in einer Aufnahme.",
    },
    {
      date: "2026-11-10",
      tag: "fix",
      title:
        "Geteilte Links zeigen ein Bild, und jede Seite nennt ihre eigene Adresse",
      summary:
        "Wer einen Heidi-Link in einen Chat einfügte, bekam eine Vorschau ohne Bild. Jede Seite trägt jetzt das Vorschaubild mit vollständiger Adresse, auch die Seite «nicht gefunden», die es bisher gegen «localhost» ausgab.",
      items: [
        "«/en/practice» gab «/en» als seine kanonische Adresse an, und die Sprachverweise (hreflang) zeigten bei jeder Seite auf die Startseiten. Jede Seite nennt jetzt sich selbst, in allen sieben Sprachen.",
        "«/favicon.ico» und «/apple-touch-icon.png» antworteten mit 404; beide gibt es jetzt, aus demselben Zeichen wie das bisherige Icon.",
        "Neu ist die Seite «Heidi bezahlen»: ein Knopf, der Heidis öffentliche Seite bei OrangeCat öffnet, wo man in Bitcoin direkt an Heidi zahlt. Die Seite sagt auch, was noch nicht geht: Ein Pass wird nach der Zahlung noch nicht automatisch freigeschaltet.",
      ],
    },
    {
      date: "2026-11-10",
      tag: "improvement",
      title:
        "E-Mails, neu gebaut — Konto löschen löscht wirklich — und eine Erinnerung, die du selbst einschaltest",
      summary:
        "Die Mails von Heidi — Adresse bestätigen, Anmeldelink, Passwort — sind gestaltet, mit Dunkelmodus und in deiner Sprache. Dazu gibt es eine Erinnerung, die aus ist, bis du sie einschaltest: eine Mail am Abend, höchstens alle zwei Tage, erst ab fünf fälligen Fragen, und nach drei unbeantworteten keine mehr. Abmelden geht mit einem Tipp.",
      items: [
        "Nach der Anmeldung fragt Heidi einmal, ob dein Fortschritt auf jedes Gerät mitkommen soll.",
        "Wer sein Konto löscht, löscht auch Fortschritt, Gespräche, Gruppen-Mitgliedschaften und Einstellungen — nicht nur den Zugang.",
        "Ein falscher oder alter Link führt nicht mehr in eine leere «404», sondern in deiner Sprache zurück zum Start.",
        "Deine Situationen kommen mit: ein zweites Gerät fragt nicht nochmals.",
        "Die Bestätigungs-E-Mail sagt, dass das Konto schon funktioniert und wozu die Bestätigung dient.",
        "Im Chat steht der Name des Modells, nicht seine technische Kennung.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "improvement",
      title: "Üben, selbst durchgespielt — und wo es hakte, verbessert",
      summary:
        "Wir haben jede Übungsart von Anfang bis Ende selbst gemacht. «Welches Wort fehlt?» sagt jetzt, dass man die Antwort laut oder im Kopf gibt; «Warum?» erklärt jedes Wort danach, wie man von Deutsch hinkommt — fast gleich, über eine Lautregel, oder gar nicht.",
      items: [
        "Wortpaare lassen sich nicht mehr allein an der Form lösen, und keine Bedeutung kommt zweimal vor.",
        "Ein falsch gebauter Satz steht als ein Satz da, die Wörter am falschen Platz markiert.",
        "Wer «nid» schreibt, erfährt: verstanden wird es, hier sagt man «nöd».",
        "Am Ende stehen die verpassten Wörter auf Züridütsch und auf Deutsch.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title: "Mundart-Podcasts haben jetzt Fragen",
      summary:
        "Eine Folge auf Züridütsch ohne Transkript des Senders lief bisher ohne Fragen. Jetzt gibt es die ersten Minuten auf Hochdeutsch, automatisch und sinngemäss — ausdrücklich nicht der Dialekt, wie er klingt — und dazu Verständnisfragen zum Inhalt.",
      items: [
        "Eine Sendung, der du über den Feed oder eine Podcast-App folgst, wird am Namen beim selben Sender erkannt.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title: "Jede Übung kennt ihr Niveau — und du siehst, was sitzt",
      summary:
        "Jede Frage weiss, wie weit ihr Züridütsch vom Deutschen weg ist: wie im Deutschen, mit einer Lautregel (Chind, chaufe) oder ganz anders (nöd, öppis, und falsche Freunde wie Estrich). Am Anfang übst du vor allem die erste Stufe; sitzt sie, geht es weiter.",
      items: [
        "«Was sitzt» auf deiner Seite zählt deine Antworten nach dem, was geprüft wurde — Verstehen, Wörter, Lautregeln, Verbformen, Artikel, selber sagen — und nach der Stufe. Zahlen, keine Note.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title: "Üben, neu gebaut: sofort sehen, ob es stimmt",
      summary:
        "Die angetippte Antwort füllt sich schwarz mit Häkchen oder bekommt einen roten Rahmen mit Kreuz, die richtige wird dann umrandet — in Heidis eigenen zwei Farben. Richtig geht es nach einem Moment von selbst weiter; falsch bleibt die Erklärung stehen.",
      items: [
        "Nie zweimal dieselbe Übung: Fragen, die gleich dringend sind, kommen in zufälliger Reihenfolge, und Antworten, Wortbanken und Zuordnungen stehen jedes Mal anders. Fälliges und Schwaches kommen weiterhin zuerst.",
        "Neu: «Satz bauen» — die Wörter eines Satzes, den du sagst, gemischt und mit einem, das nicht dazugehört — und «Stimmt das?», ein gehörter Satz mit einer Bedeutung daneben, mit einem Tippen beantwortet.",
        "Erst erkennen, dann selber sagen: Ein Satz kommt zuerst zum Erkennen; sitzt er, kommt er zum Bauen oder Übersetzen zurück.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title:
        "Heidi fragt, wofür du Schweizerdeutsch brauchst — und übt genau das",
      summary:
        "Neue Lernende wählen die Situationen, in denen sie wirklich stehen: in der Arztpraxis, im Kindsgi, am Mittagstisch bei der Arbeit. Jeder «Üben»-Knopf übt danach zuerst aus diesen.",
      items: [
        "Das Ende einer Übung ist ein Moment: Das Häkchen zeichnet sich, und der verdiente Tag landet im Wochenziel. Weiterhin keine Punktzahl.",
        "Die Startseite ist auf dem Telefon ein Drittel kürzer. Wer schon geübt hat, wird mit dem nächsten Schritt begrüsst.",
        "Vorlesen geht auch auf Geräten ohne deutsche Stimme: Der Server liest den Satz mit einer deutschen Stimme vor, als solche bezeichnet.",
        "«Anmelden, um es zu behalten» behält das Gespräch, ohne ein zweites Mal zu fragen. Und die Schrift ist auf jedem Gerät dieselbe.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "fix",
      title: "Deine E-Mail-Adresse steht nirgends mehr, wo andere sie sehen",
      summary:
        "Wer sich ohne Anzeigenamen angemeldet hatte — also fast alle, denn danach wird nicht gefragt —, erschien mit der E-Mail-Adresse: bei einem vorgeschlagenen Gesprächsthema, einer Runde, in einer Lerngruppe. Die Themenliste ist ohne Anmeldung lesbar. Jetzt steht dort dein Anzeigename oder ein kurzes Kürzel wie «#4F2A»; gespeicherte Adressen wurden ersetzt.",
      items: [
        "Einen Anzeigenamen wählst du unter «Konto».",
        "Die E-Mails zum Konto (Adresse bestätigen, Anmeldelink, Passwort zurücksetzen) kommen in der Sprache der Seite, auf der du warst, statt immer auf Englisch.",
        "Die Anmeldung steht jetzt in jeder Kopfzeile, auch auf Seiten, die zuvor ohne sie ausgeliefert werden konnten; auf dem Telefon liegt das schwebende «Üben | Heidi fragen» nicht mehr über den Knöpfen des Anmeldeformulars.",
        "Kanäle und Podcasts: Ein Feed kann nur noch öffentliche Adressen abrufen lassen, ein einzelner fehlerhafter Feed hält die stündliche Aktualisierung der anderen nicht mehr auf, und ein Abschrift-Einfügen ersetzt nie die Abschrift des Herausgebers.",
      ],
    },
    {
      date: "2026-10-27",
      tag: "improvement",
      title: "Der Chat ist die Chat-App der ganzen Flotte",
      summary:
        "«/chat» ist jetzt dieselbe Chat-App wie bei Loki und OrangeCat (chatkits `ChatApp`): Deine Gespräche liegen auf dem Telefon in einer Schublade und auf dem breiten Bildschirm neben dem Chat, mit Suche und «Heute / Gestern / Früher».",
      items: [
        "Neu: ein vorübergehendes Gespräch, das nirgends gespeichert wird; eine Nachricht, die du schreibst, während Heidi antwortet, wartet über dem Eingabefeld und geht, wenn sie fertig ist; und das Gespräch, das offen war, ist nach dem Neuladen wieder da.",
        "Ohne Anmeldung bleibt die Liste in diesem Browser, und nichts erreicht die Datenbank. Ein Gespräch aus der Heidi-Box oder dem schwebenden Fenster kommt mit; ein älteres wird angeboten, nicht zurückgelegt. «Alles löschen» in den Einstellungen erreicht jedes Gespräch der Liste.",
        "Anhalten wirft die halbe Antwort weiterhin weg — sie war noch nicht auf Zürcher Formen geprüft —, und ein Fehler sagt weiterhin, warum. Die Knöpfe unter einer Antwort («Kürzer», «Wort für Wort») und «Was heisst das?» auf einem markierten Wort schreiben ihren Satz jetzt ins Eingabefeld, statt ihn sofort zu senden.",
        "Später am selben Tag, mit chatkit 0.19: Die Knöpfe unter einer Antwort und «Was heisst das?» senden wieder mit einem Tippen. Jeder Fehler behält seinen eigenen Satz, auch wenn zwei in einem Gespräch stehen; «Erneut versuchen» schickt die Bilder mit; der Satz, dass die Gespräche nur in diesem Browser liegen, steht ohne Anmeldung über der Liste der Gespräche, mit dem Anmelden daneben.",
      ],
    },
    {
      date: "2026-10-23",
      tag: "improvement",
      title:
        "Heidi öffnet auf einem leeren Gespräch — das letzte ist eine Zeile entfernt",
      summary:
        "Wer Heidi öffnet, will fast immer etwas Neues fragen: eine Nachricht, die eben eingetroffen ist, ein Wort vom Mittagstisch. Bisher landete man im Gespräch von letzter Woche und musste erst den Weg hinaus suchen. Jetzt öffnet sich ein leeres Gespräch mit bereitem Eingabefeld; das letzte steht darüber als eine Zeile, ein Tippen entfernt.",
      items: [
        "Was vor weniger als einer halben Stunde noch lief, bleibt, wie es war: Du fragst etwas, liest auf einer Grammatikseite weiter und kommst zurück — dasselbe Gespräch. Was älter ist, wird angeboten, nicht zurückgelegt; es wird auch nicht gelöscht. Angemeldet ist es dein zuletzt gespeichertes Gespräch.",
        "Das gilt für die Heidi-Box auf der Startseite, das schwebende «Heidi fragen» und «/chat» gleichermassen — alle drei folgen jetzt derselben Regel, und das schwebende Fenster zeigt dieselben Beispiele wie der Chat statt eigener Fragen.",
        "Die Überschrift des leeren Gesprächs fragt jetzt, was du verstehst oder sagen möchtest, statt unter dem Knopf «Heidi fragen» noch einmal «Fragen Sie Heidi» zu sagen. Die Symbole oben im schwebenden Fenster (neues Gespräch, Vollbild, Schliessen) sind jetzt 44 Pixel gross.",
        "Das Gespräch mit Heidi hat jetzt einen Namen: Kopfzeile, Startseite und schwebender Knopf sagen alle «Heidi fragen» (Kopfzeile und Startseite sagten bisher «Schnell chatten» für dasselbe). Auf dem Telefon schiebt sich der schwebende Knopf beim Abwärtsscrollen weg und kommt beim Hinaufscrollen, oben und am Seitenende zurück — er deckt nicht mehr die Zeilen zu, die du gerade liest.",
        "Ein leeres Eingabefeld hat einen Knopf «Einfügen»: Die meisten ersten Nachrichten sind eine Zeile, die jemand anders geschrieben hat und die du gerade kopiert hast. Ein Tippen füllt das Feld (gesendet wird nichts); die Zwischenablage wird nur beim Tippen gelesen, und wo der Browser das nicht erlaubt, erscheint der Knopf gar nicht.",
        "Die ersten Bildschirme für wen zurückkehrt: In «Mein Bereich» bekommt, wer schon geübt hat, das Aufwärmen nicht mehr als zweiten dunklen Knopf über «Jetzt üben» (es ist eine ruhige Zeile; Neue sehen weiter die Karte), und die leere Überschrift «Weitermachen» über «Noch keine Gespräche» ist weg. Bei «Übungen» steht der Hinweis, wo deine Antworten bleiben, jetzt unter dem Startknopf — «Losgehen» ist auf dem Telefon im ersten Bildschirm statt darunter.",
        "Ungleich breite Auswahlknöpfe sind jetzt gleich grosse Felder: In den Einstellungen waren Sprache und Darstellung Knöpfe so breit wie ihr Wort, drei pro Zeile und einer übrig; jetzt ein gleichmässiges Raster. Die Sprachliste im Seitenfuss bekam auf dem Telefon nur eine halbe Spalte und trennte «Schwiizerdütsch» und «Rumantsch» mitten im Wort; sie hat jetzt die ganze Breite.",
        "Bei «Die wichtigsten Wörter» steht der Knopf, der die nächsten zehn Wörter lernen lässt, auf dem Telefon im ersten Bildschirm — über den zehn Wörtern statt zehn Zeilen darunter (auf einem breiten Bildschirm bleibt er unter der Liste).",
      ],
    },
    {
      date: "2026-10-22",
      tag: "feature",
      title: "Deine Kanäle: YouTube schauen, verstehen, gefragt werden",
      summary:
        "Unter «Deine Kanäle» folgst du YouTube-Kanälen, die du ohnehin schaust — per Link, Video-Link oder @Name, oder aus dem Verzeichnis unter «Hören». Heidi liest die Kanäle stündlich, zeigt, was seit deinem letzten Besuch neu ist, und sagt deinem Telefon Bescheid, wenn du Benachrichtigungen einschaltest. Zu jedem Video gibt es dann Fragen: eine vor dem ersten Hören, drei bis fünf danach, jede falsche Antwort mit der Stelle, an der es gesagt wurde.",
      items: [
        "Das Transkript sind die Untertitel der Plattform — und es steht jedes Mal dabei, ob vom Sender, automatisch («bei Mundart oft falsch») oder von Hand eingefügt. Gibt YouTube einem Server das Transkript nicht heraus, zeigt der Bildschirm die drei Schritte zum Kopieren aus YouTubes eigenem Transkript-Fenster.",
        "Die Fragen schreibt das Modell einmal pro Video aus dem Transkript; jede wird gegen das Transkript geprüft, bevor jemand sie sieht, und alle, die dem Kanal folgen, bekommen dieselben. Keine Note: eine Zahl mit Nenner und die Stellen zum Nachhören.",
        "Podcasts gehören dazu: Der Feed eines Podcasts wird gelesen wie der eines Kanals, die Seite des Senders oder ein Apple-Podcasts-Link führt dorthin, und unter «Hören» hat jeder Podcast und jeder YouTube-Kanal einen Knopf «Folgen». Eine Folge läuft im Player des Browsers, mit fünf Sekunden zurück und 0,75×. Gibt der Sender kein Transkript mit, hört Heidi die ersten Minuten selbst mit — gekennzeichnet als automatisch, und nie bei Mundart, wo die Erkennung übersetzen statt mitschreiben würde.",
        "Behoben, gefunden beim angemeldeten Durchgang: Jede angemeldete Seite zeigte den abgemeldeten Zustand — das Konto-Paket gab Seiten den Nutzer ohne die Kennung, an der sie hängen, den API-Routen aber mit. Deshalb baten «Mein Bereich» und «Ihre Kanäle» ums Anmelden, während das Folgen selbst funktionierte. Ein Leser für beide (accountkit 0.5.2).",
        "Folgen läutet beim nächsten Video, nie bei den letzten fünfzehn, und nichts hier mahnt ans Üben. Was du geantwortet hast, bleibt in deinem Browser; auf dem Server liegt nur, welchen Kanälen du folgst — nachlesbar unter «Datenschutz».",
      ],
    },
    {
      date: "2026-10-15",
      tag: "feature",
      title: "Ein Konto bei Heidi, ohne OrangeCat",
      summary:
        "Wer Gespräche speichern oder in einer Gruppe mitmachen will, braucht kein OrangeCat-Konto mehr: E-Mail-Adresse und Passwort genügen, ein Passkey und die Anmeldung in zwei Schritten lassen sich dazunehmen. «Weiter mit OrangeCat» bleibt als ein Knopf unter mehreren.",
      items: [
        "Wer bisher mit OrangeCat angemeldet war, meldet sich gleich an wie vorher und findet Gruppen, Gespräche und Fortschritt unverändert. Einmal neu anmelden muss man sich trotzdem.",
        "Die Anmelde-, Registrier- und Kontoseiten sind dieselben wie bei den anderen Produkten der Flotte, in Heidis Sprachen.",
      ],
    },
    {
      date: "2026-10-12",
      tag: "improvement",
      title: "Die Wortsuche verzeiht einen Tippfehler",
      summary:
        "Im Wortschatz findet «schwöchter» jetzt «Schwöschter», «gipfleli» «Gipfeli» und «kartofel» «Härdöpfel»: ein falscher, fehlender, doppelter oder vertauschter Buchstabe kostet das Wort nicht mehr. Das beste Wort steht zuoberst, und was gepasst hat, ist markiert.",
      items: [
        "Wie Züridütsch geschrieben wird, zählt nicht als Fehler: «schribe» findet «schriibe», «Hus» «Huus», «spiele» «spile» — auch mit einem Tippfehler dazu. Vorher fand das in einem Viertel der Fälle das Wort, jetzt in neun von zehn.",
        "Gemessen an jedem einzelnen Tippfehler jedes Worts der Liste, rund 9700: in neun von zehn Fällen steht das gemeinte Wort zuoberst, in 97 von hundert unter den ersten drei. Kurze Wörter wie «gäll» sind die Ausnahme — mit drei Buchstaben ist ein Tippfehler schon ein anderes Wort.",
      ],
    },
    {
      date: "2026-10-09",
      tag: "feature",
      title: "Antworten mit einem Tipp",
      summary:
        "Fragt Heidi etwas zurück oder liegt der nächste Schritt auf der Hand, stehen unter der letzten Antwort zwei bis vier Antworten zum Antippen — in deiner Sprache, ein Tipp schickt sie ab wie getippt.",
      items: [
        "Sie erscheinen nur unter der neuesten Antwort und nie, während Heidi noch schreibt; auf Züridütsch prüft sie dieselbe Prüfung wie Heidis Erklärung.",
        "Eine Reihe statt drei: Antwortvorschläge zuerst, dann «Und jetzt?» und «Daraus lernen», ohne Doppeltes und höchstens fünf Knöpfe. Der Link zur Grammatik behält seinen Platz, auch wenn die Vorschläge die Reihe füllen.",
      ],
    },
    {
      date: "2026-10-09",
      tag: "feature",
      title: "Eine Situation für ein Wort: der Bünzli",
      summary:
        "Unter «Alltag i Züri» gibt es neu «Mit einem Bünzli»: fünfzehn Sätze, die man zu hören bekommt — die Regel, das «hät mer scho immer so gmacht», die Warnung, und was man über einen Bünzli sagt — und sieben, die den Streit beenden, statt ihn zu beginnen.",
      items: [
        "Jede Zeile besteht die Zürcher Prüfung; gelesen hat sie noch niemand, der Züridütsch spricht, und die Seite sagt das.",
        "«Bünzli» steht im Wortschatz als Umgangssprache mit Register: über Dritte herzlich, ins Gesicht eine Beleidigung.",
      ],
    },
    {
      date: "2026-10-08",
      tag: "feature",
      title: "Die Investorenseite führt in Heidis Investorenraum auf OrangeCat",
      summary:
        "Das Passwort öffnet jetzt den Investorenraum auf OrangeCat, wo jede Investorin und jeder Investor auch einen eigenen Link bekommen kann.",
      items: [
        "Text und Zahlen stehen weiterhin in investors.ts, wo Tests sie prüfen; der Raum wird daraus gefüllt.",
      ],
    },
    {
      date: "2026-10-07",
      tag: "feature",
      title: "Die Startseite sagt, wofür Heidi da ist",
      summary:
        "Unter dem Chat steht neu «Was Heidi löst»: konkrete Momente, zuerst die einer Person, dann die einer Stadt — jeder mit dem, was Heidi heute dagegen tut, und einem Link auf die Seite, die es tut.",
      items: [
        "Für dich: der Gruppenchat in Mundart, der Mittagstisch, der Kindsgi, die Arztpraxis, die Gemeinde und das Nein, das nicht Nein heisst.",
        "Für alle: das Gespräch, das ins Hochdeutsche wechselt, Pflegeheime, Arbeitsplätze, Medien, die niemand als Mundart oder Hochdeutsch bezeichnet, und Lernende, die nicht prüfen können, was man ihnen beibringt.",
        "Jeder Link führt auf eine Seite, die es gibt; ein Test hält das fest, in allen sieben Sprachen.",
      ],
    },
    {
      date: "2026-10-06",
      tag: "fix",
      title:
        "Heidis Zürichdeutsch wird jetzt ganz geprüft — und nochmals geschrieben, wenn es nicht stimmt",
      summary:
        "In echten Gesprächen schrieb Heidi auf der Züridütsch-Seite Erklärungen auf Hochdeutsch, bot «jetzt weiß mir» als sendbaren Satz an und liess «wo mir grad stöh» durch. Das ist behoben.",
      items: [
        "Auf der Züridütsch-Seite wird jetzt auch die Erklärung geprüft, nicht nur der Satz zum Schicken.",
        "Fällt eine Antwort durch, fragt Heidi einmal nach — mit den beanstandeten Formen beim Namen — und nimmt die sauberere Antwort.",
        "Ein beanstandeter Satz steht nicht mehr unter «Das kannst du schicken» und hat keinen Kopieren-Knopf.",
        "Die Prüfung erkennt neu «stöh» und «göh» (Berner Mehrzahl; Zürich sagt stönd, gönd) und doppelte Artikel wie «d'Le Bilan».",
        "Unter der Antwort steht das Modell, das wirklich geantwortet hat — nicht das erste in der Liste.",
        "Wörter aus deiner eigenen Frage werden nicht mehr als Vokabeln zurückgegeben.",
        "Heidi fragt für Zürichdeutsch zuerst Gemini: Im Vergleich auf Heidis eigenen Fragen schrieb das bisher erste Modell den Namen der Mundart falsch und verwechselte, wer wen fragt.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "Diktieren geht wieder auf Züridütsch und Rumantsch",
      summary:
        "Auf den Seiten in Züridütsch und Rumantsch meldete das Mikrofon «Diktiere funktioniert i dem Browser nöd». Die Spracherkennung kennt für diese Sprachen keinen Code und lehnte jede Aufnahme ab. Jetzt hört sie Züridütsch als Deutsch und erkennt alles andere selbst.",
      items: [],
    },
    {
      date: "2026-10-01",
      tag: "improvement",
      title:
        "Heidi gleich auf der Startseite — und ein Mikrofon, das sofort hört",
      summary:
        "Die Startseite hat Heidi jetzt in der zweiten Spalte: ein Beispiel antippen oder etwas schreiben, und mit einem Druck geht es auf den ganzen Bildschirm — dasselbe Gespräch.",
      items: [
        "Das Mikrofon schickt die Aufnahme direkt an die Spracherkennung, statt zuerst die des Browsers zu probieren. Die stummen Sekunden, in denen ein Druck nichts tat, sind weg.",
        "Behoben: Ein Screenshot blieb unbeantwortet, wenn das eine Gratismodell für Bilder gerade ausgelastet war. Jetzt liest ein zweites Gratismodell mit.",
        "Screenshots werden im Browser auf 1024 Pixel verkleinert, bevor sie hochgeladen werden — das ganze Handybild verlässt das Gerät nie.",
        "«Nochmals» nach einem Fehler schickt das Bild wieder mit, nicht nur den Text.",
        "Auf dem Handy steht Heidi direkt unter der Überschrift.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "feature",
      title: "Üben fragt: «isch» oder «hät»?",
      summary:
        "Eine neue Frageart: vier Verben, und zu jedem das richtige Hilfsverb der Vergangenheit, «er [isch | hät] gange». Dazu ein Grammatikthema «isch gange, hät gmacht».",
      items: [
        "Die Falle: Sitzen und Stehen nehmen «si» («Ich bi ghocket»), wo man in Deutschland «hat gesessen» sagt.",
        "Jede Runde mischt beide Hilfsverben, und nach dem Prüfen steht bei jedem Verb das richtige.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "feature",
      title: "Jedes Verb mit seinen Formen, und ein Thema für die Modalverben",
      summary:
        "Nur 4 von 48 Verben hatten Formen. Jetzt zeigen 87 Verben eine Tabelle: ich, du, er, eine Pluralform für mir, ihr und si, und die Vergangenheit mit Hilfsverb («isch gange», «hät gmacht»), jeweils neben der deutschen Form.",
      items: [
        "35 neue Verben, darunter fahre, wohne, wele, wärde, iistiige und chündige.",
        "Neues Grammatikthema «cha, mues, wott» zu den Modalverben, mit eigenem Test.",
        "Formfragen: 348 statt 13. Jede Form ist auf Zürcher Formen geprüft.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "Seiten, die sagen, was heute stimmt",
      summary:
        "Mehrere Seiten beschrieben Heidi von vor einer Woche. Sie sind nachgezählt und korrigiert.",
      items: [
        "Investoren: neu gezählt am 1. Oktober (156 statt 119 Pull Requests, 1047 Tests in 130 Dateien statt 842 in 103, 2482 statt 1876 Übungsfragen, 261 statt 226 Wörter). Serien, Wochenziel, Teams, Nachweise und Abgleich stehen jetzt unter «gebaut», nicht unter «als Nächstes».",
        "Whitepaper: 2482 Übungsfragen in beiden Sprachen (Englisch sagte 1761, Deutsch 1876), 261 Wörter, 20 Grammatikthemen. Das Register der Aussagen, die wir nicht machen, steht in den Tests, nicht auf dem Fahrplan.",
        "Für Organisationen: Die Pflegeszenen haben 120 Sätze, nicht «rund sechzig». Mitmachen: alle 390 Sätze statt «hundertvierzig».",
        "Einstellungen, Mein Bereich und Über uns sagen, was ein Konto heute bringt, und dass gemerkte Wörter mit dem Abgleich auf andere Geräte gehen. «Nur auf diesem Gerät» stand auch dann da, wenn das nicht stimmte.",
        "Das Fenster für den eigenen Schlüssel sagte, Bilderlesen sei nicht inklusive. Es ist gratis.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "Die Dialektprüfung erkennt jetzt Hochdeutsch",
      summary:
        "Die Prüfung kannte nur Formen anderer Dialekte und liess reines Hochdeutsch durch: «Ich habe heute keine Zeit» bestand. Jetzt erkennt sie rund 100 hochdeutsche Wörter, die im Zürichdeutschen nie vorkommen, und die Endung «-ung».",
      items: [
        "Beispiele: «hören» statt «ghöre», «nicht» statt «nöd», «Übung» statt «Üebig», «wenn» statt «wänn». Zu jedem Fund nennt sie die Zürcher Form.",
        "Sie hat Fehler auf der Seite selbst gefunden, die jetzt korrigiert sind: «Sit wänn händ Sie das?», «Bis morn dänn», «drüü», «vill», «nöi».",
        "Wörter, die auch zürichdeutsch sind, bleiben erlaubt: «will» (weil), «gern», «Achtung», «Entschuldigung».",
      ],
    },
    {
      date: "2026-10-01",
      tag: "improvement",
      title: "Jedes Wort hat einen Beispielsatz",
      summary:
        "121 der 226 Wörter im Wortschatz öffneten sich ohne einen einzigen Satz. Jetzt hat jedes einen kurzen, für Heidi geschriebenen Satz mit Übersetzung, geprüft auf Zürcher Formen.",
      items: [
        "Die falschen Freunde bekommen Sätze, die die irreführende Lesart ausschliessen: «Mir müend springe, s Tram chunt» heisst rennen, nicht hüpfen.",
        "Die Sätze fliessen ins Üben ein: 2028 statt 1876 Fragen, davon 119 neue Übersetzungen.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "«Die 10 Wörter lernen» fragt alle zehn",
      summary:
        "Die Übung hatte acht Plätze, verteilt nach Fragetyp, und so kamen zwei der zehn Wörter nie dran. Jetzt bekommt jedes genannte Wort zuerst einen Platz, und die Übung wird so lang wie nötig.",
      items: [],
    },
    {
      date: "2026-10-01",
      tag: "improvement",
      title: "Die Wortschatzseite sagt, was als Nächstes dran ist",
      summary:
        "Die Seite zeigte alle 226 Wörter mit je bis zu siebzehn Szenenlinks und sagte nie, welches Wort zählt oder ob man es schon kann. Jetzt stehen zuoberst die zehn Wörter, die am meisten bringen, und ein Knopf, der genau diese übt.",
      items: [
        "Die Reihenfolge ist gemessen: Zuerst kommen Wörter, die man in den Situationen oft hört und vom Deutschen her nicht erraten kann; Wörter, die fast wie Deutsch klingen, kommen zuletzt; falsche Freunde gehen bei Gleichstand vor.",
        "Bei jedem Wort steht, ob es neu ist, am Lernen oder sitzt, abgeleitet aus deinen Übungsantworten und gemerkten Wörtern.",
        "Einträge öffnen sich auf Wunsch mit Beispielsatz, Formen, den Situationen, in denen das Wort vorkommt, «Nur dieses Wort üben» und «Im Satz zeigen». Die Suche übersieht Akzente und Schreibweisen: hardopfel findet Härdöpfel.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "improvement",
      title: "Tests zu 17 von 19 Grammatikthemen",
      summary:
        "Einen Test gab es bisher nur zum Thema «Kein Präteritum»; bei allen anderen Themen reichten die prüfbaren Fragen nicht. Mit 107 neuen Fragen und den Artikel- und Uhrzeitfragen, die jetzt zu ihrem Thema zählen, lassen sich 17 von 19 Themen testen.",
      items: [
        "Neue Fragen «Welcher Satz sagt genau das?» zu Konjunktiv (hett, wär, würd), kurzen Pronomen (en, em, ere), Partizipien, Verbstellung (ha nöd chönne cho), Richtungswörtern (ine, use, ufe, abe), Artikeln vor Namen, «wo»-Sätzen, Besitz (em Peter sis), Befehlsform und Artikeln (en, e, es). Jede falsche Antwort ist richtiges Züridütsch, das etwas anderes sagt.",
        "«Welcher Artikel?» kennt acht Nomen mehr, deren Zürcher Artikel vom deutschen abweicht: d Glace, s Güetzi, s Rüebli, s Trottoir, de Anke, de Härdöpfel, d Stange, s Zvieri.",
        "Abtönungswörter (halt, gäll) und Verkleinerungen (-li) haben noch keinen Test: Was sie ändern, ist meist eine Nuance, und geprüft wird nur, was die Bedeutung ändert.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Heidi fragen, warum — und keine Fragen mehr ohne Züridütsch",
      summary:
        "Unter jeder Antwort beim Üben und Aufwärmen steht jetzt «Heidi fragen, warum»: Die Frage, die richtige Antwort und deine eigene gehen an Heidi, und der Chat öffnet sich über der Übung.",
      items: [
        "Beim Schreiben wird ein Wort in anderer Form neben der Form genannt, die bei Heidi steht («Anders als bei Heidi: schlof – schlaft»). Andere Schreibweisen werden weiterhin nie genannt. «D'Chatz» gilt als zwei Wörter; «Chatz» wird nicht mehr als fehlend gemeldet.",
        "«Welcher Artikel?» wird nur noch gefragt, wo der Zürcher Artikel vom deutschen abweicht (s Tram, s Billett, s Grosi, s Säckli, d Chilbi). Bei «s Ässe» genügte es, «das Essen» zu kennen.",
        "Ein gemerktes Wort kam mit dem Satz wieder, aus dem es stammte, auch wenn das deine englische Frage war. Jetzt steht darunter immer ein Satz, der das Wort enthält, auch bei früher gemerkten Wörtern.",
        "Im dunklen Modus waren der schwebende Knopf «Üben | Heidi fragen» und das Profilbild weiss, und hinter Dialogen und offenen Menüs lag ein weisser Schleier. Beides bleibt jetzt dunkel.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Menüs über dem Chat sichtbar, «Mein Bereich» aufgeräumt",
      summary:
        "Auf der Chat-Seite öffneten sich die Menüs im Kopf (Lernen, Üben, Über Heidi) unsichtbar: unter dem unteren Bildschirmrand und hinter der Gesprächsliste, am Computer, hell wie dunkel. Sie liegen jetzt immer obenauf. Die Sprachwahl steht links vom Konto.",
      items: [
        "Jedes aufklappbare Element der Website wird jetzt bei jeder Änderung automatisch geöffnet und geprüft, ob es sichtbar und zuoberst ist, am Computer und am Handy, hell und dunkel.",
        "«Mein Bereich» beginnt mit «Heute»: Deine Serie, wie viele Fragen und Wörter fällig sind, «Jetzt üben» und «Mit Heidi chatten», darunter das Wochenziel.",
        "Was du übst und schon kannst, erscheint erst, wenn es etwas zu zeigen gibt. Vorher waren es sechs leere Kästen mit «Noch nichts».",
        "Deine Wörter sind ein Abschnitt; Gespräche und Lerngruppen stehen am Computer nebeneinander. Die Sprungleiste links und der doppelte Chat-Knopf am Ende sind weg.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Kein Test aus zwei Fragen, keine Fragen ohne Züridütsch",
      summary:
        "Ein Test zu «Bsitz andersume» hatte zwei Fragen, egal welche Zeit du wähltest: Das Thema hat nur zwei Fragen, die sich prüfen lassen. Einen Test gibt es jetzt nur ab zehn solchen Fragen, sonst wird geübt.",
      items: [
        "Bei «Annas Schwester kommt auch noch» nannten die falschen Antworten eine andere Person, liessen die Schwester weg oder sagten «nöd». Die richtige fand man, indem man das Deutsche verglich. Jetzt kommen in allen Antworten Anna und ihre Schwester vor, und nur «de Anna ihri» sagt, wer kommt.",
        "Ebenso bei «Herrn Meiers Zimmer» und den beiden «wo»-Fragen, deren falsche Antworten «wo» jetzt als Frage nach dem Ort lesen.",
        "Die Erklärung zum Besitz spricht nicht mehr von «wo» im Relativsatz; das ist jetzt eine eigene Erklärung.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Fragen kommen wieder, bevor du sie vergisst",
      summary:
        "Jede Frage hat jetzt ihr eigenes Datum, an dem sie wiederkommt: nach der ersten richtigen Antwort morgen, dann nach 3, 7, 16 und 35 Tagen, nach einem Fehler wieder morgen. Eine Übung beginnt mit den fälligen Fragen und bringt dann neue.",
      items: [
        "Bisher kam eine einmal richtig beantwortete Frage nie gezielt wieder; nur deine gespeicherten Wörter hatten einen Plan.",
        "Die Übungsseite sagt, wie viele Fragen heute fällig sind, das Ende einer Übung, wie viele morgen wiederkommen.",
        "Üben und Aufwärmen zählen, der Test nicht. Es zählt nur die erste Antwort in einer Übung.",
        "Gespeichert im Browser, auf der Datenschutzseite aufgeführt, in den Einstellungen löschbar und mit deinen anderen Geräten abgeglichen, wenn der Abgleich eingeschaltet ist.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Üben mit einem Tippen, von jeder Seite",
      summary:
        "Unten rechts steht neben «Heidi fragen» jetzt «Üben». Ein Tippen öffnet die Übung zu der Seite, auf der du bist: auf «Beim Arzt» die Sätze und Wörter aus dieser Situation, auf einem Grammatikthema dieses Thema, sonst alles gemischt. Schliessen bringt dich auf dieselbe Seite zurück, an dieselbe Stelle.",
      items: [
        "Bisher waren es vier Schritte: bis zum Knopf unter der Situation scrollen, tippen, auf der Übungsseite noch einmal scrollen und «Losgehen» tippen.",
        "Worüber und wie du übst, änderst du in der Übung selbst: Tipp oben auf den Namen der Übung. Karten, Schreiben, Test oder alles gemischt, ohne die Übung zu verlassen.",
        "Eine Situation fragt jetzt auch die Wörter ab, die darin gesagt werden, nicht nur die Sätze.",
        "Alle «Üben»-Links (Grammatik, Situationen, Wortschatz, Wiederholung, Startseite) öffnen die Übung direkt, statt zuerst die Übungsseite.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Übungen bekommen einen eigenen Bildschirm, wie in einer App",
      summary:
        "Übungen, Test und Aufwärmen laufen nicht mehr als Kasten mitten auf einer Seite. «Losgehen» öffnet einen Bildschirm nur mit der Übung: oben Schliessen und ein Fortschrittsbalken, in der Mitte die Frage, unten die Antwortknöpfe, dort wo der Daumen ist. Kein Seitenkopf, keine Fusszeile und nichts über der Frage, das sie verschieben könnte.",
      items: [
        "Wer mittendrin schliesst, verliert nichts: Öffne dieselbe Übung innerhalb von 12 Stunden wieder, geht es dort weiter, wo du aufgehört hast. Der Knopf auf der Übungsseite sagt es («Weitermachen — Frage 4 von 8»). Gespeichert nur im Browser.",
        "Auf der Übungsseite wählst du jetzt, was du übst; die Seite zum Aufwärmen erklärt es und startet es. Links von Grammatik, Situationen und Wortgruppen öffnen dieselben Übungen wie bisher.",
        "Die Uhr des Tests steht oben in der Leiste. Auf dem Computer ist der Bildschirm derselbe, zentriert, mit den Knöpfen unten.",
        "Behoben: «Gewusst» auf einer Karte übersprang die nächste Frage. Die Karte meldete ihre Antwort doppelt, wurde doppelt gezählt, und die Übung sprang zwei Fragen weiter. Ein Tippen ist jetzt eine Antwort.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Auf dem Handy springt die Seite beim Antworten nicht mehr",
      summary:
        "Nach jeder Antwort rutschte die nächste Frage an eine andere Stelle, und man musste zurückscrollen. Über der Frage wuchsen die Serie und «Woran Sie arbeiten» mit jeder Antwort, und das iPhone schiebt dann die ganze Seite. Jetzt läuft eine Übung auf dem Handy im Vollbild, wie in einer App, und jede neue Frage beginnt oben.",
      items: [
        "Übungen, Test, Aufwärmen und der Chat auf der Startseite öffnen sich auf dem Handy über den ganzen Bildschirm. «Verkleinern» bringt sie zurück in die Seite, ohne dass Antworten oder Gespräch verloren gehen; «Im Vollbild weiter» öffnet sie wieder.",
        "Im Chat steht das Eingabefeld unten am Bildschirm. Ein gespeichertes Gespräch öffnet sich erst, wenn du schreibst, nicht schon beim Laden der Startseite.",
        "Auf dem Computer bleibt alles in der Seite. Beginnt eine neue Frage oberhalb des sichtbaren Bereichs, scrollt die Seite zu ihr.",
        "Die Sprachauswahl zeigt für Schwiizerdütsch «CH» statt «GSW». «GSW» ist der Sprachcode aus der Adresse und sah im Kopf der Seite wie ein Fehler aus.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Aufwärmen: Wie viel Züridütsch verstehst du schon?",
      summary:
        "Acht Zürcher Sätze in zwei Minuten, ohne Note und ohne Niveau. Danach siehst du, welche Situationen du schon verstehst und wo sich der Anfang lohnt.",
      items: [
        "Die Sätze werden schwieriger, solange du mithältst, und leichter nach einem Fehler. Nach jeder Antwort steht das Wort, an dem der Satz hängt.",
        "Die Antworten fliessen in deine Übungen ein: Die erste Übung beginnt dort, wo das Aufwärmen die Lücken gefunden hat.",
        "Wer auch die Sätze zwischen den Zeilen versteht, bekommt das Angebot, die Seite auf Schwiizerdütsch zu lesen. Ein Nein wird nicht wiederholt.",
        "Angeboten auf der Startseite, im eigenen Bereich (bis du es gemacht hast) und bei den Übungen. Gespeichert nur in deinem Browser.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Heidi antwortet auf das, was du zuletzt geschrieben hast",
      summary:
        "Nach drei Antworten zu «Le Bilan» fragte jemand «Pire» — und bekam einen vierten Satz über «Le Bilan», zweimal. Der Chat gab dem Modell das ganze Gespräch als eine Liste, ohne zu sagen, welche Nachricht die Frage ist. Jetzt steht die neue Nachricht für sich, und ein einzelnes Wort gilt als Frage nach genau diesem Wort.",
      items: [
        "Im Test mit dem echten Modell: vorher bekam «Pire» in 4 von 6 Läufen wieder einen «Le Bilan»-Satz, nachher in keinem.",
        "Heidi erinnert sich jetzt an den Satz, den sie geschrieben hat, nicht nur an ihre Erklärung dazu — «Kürzer» meint weiterhin die letzte Antwort.",
        "Das Modell sieht die letzten 20 Nachrichten, auch in gespeicherten Gesprächen; bisher bekam es dort das ganze Gespräch, egal wie lang.",
        "«Neues Gespräch» ist auf dem Handy direkt über dem Chat, nicht mehr nur im Seitenmenü, und im schwebenden Chat ein Symbol neben Vergrössern und Schliessen statt eines umbrechenden Links.",
        "Behoben: Mit offener Handy-Tastatur rutschte der Kopf des Chats — und «Neues Gespräch» darin — aus dem Bild. Der Chat passt sich jetzt dem sichtbaren Teil des Bildschirms an.",
        "Behoben: «Chat» im Menü zeigte angemeldet das Gespräch, das man gerade verlassen hatte, und die nächste Nachricht landete darin. Jetzt öffnet «Chat» ein leeres Gespräch.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "improvement",
      title: "Schwiizerdütsch, durchgehend",
      summary:
        "Schwiizerdütsch steht jetzt zuoberst in der Sprachauswahl. Wer die Seite auf Schwiizerdütsch liest, bekommt Heidis Erklärungen auch in gespeicherten Gesprächen auf Züridütsch — bisher behielten sie die Sprache, in der sie begonnen hatten.",
      items: [
        "Sprachauswahl, Fusszeile und Einstellungen zeigen die Sprachen in derselben Reihenfolge: zuerst die Mundart, dann die vier Landessprachen, dann Englisch und Russisch.",
        "Ein Gespräch folgt der Sprache der Seite, von der aus du schreibst — nicht der, in der es begonnen hat.",
        "Die Beschriftungen der Vorschläge («Wärmer», «Chürzer») und der Ton kommen aus dem Wörterbuch, statt als Englisch des Modells zu erscheinen («warmer», «shorter», «bridge»).",
        "Die Übersetzung unter einem Vorschlag steht in deiner Sprache; wer Schwiizerdütsch liest, bekommt unter einer Mundartzeile keine. Im Test mit dem echten Modell: vorher englische Übersetzungen in 2 von 2 Antworten mit Übersetzung, nachher in keiner von 4.",
        "Angemeldet folgt dir die gewählte Sprache auf jedes Gerät: Nach dem Anmelden öffnet sich die Seite in der Sprache, die du zuletzt gewählt hast. Deutsch bleibt der Standard für alle anderen.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "feature",
      title: "Fünf neue Übungsarten — und nach jeder Antwort ein Warum",
      summary:
        "Die Übungen fragen jetzt auch, was jemand meint, welche Antwort passt, welcher Satz genau das Deutsche sagt, welche Uhrzeit oder welcher Preis gemeint ist, und was ein Wort im Satz heisst. Der Fragenpool ist von 1451 auf 1793 Fragen gewachsen, die eindeutig prüfbaren von 246 auf 588.",
      items: [
        "«Was passt als Antwort?» — 40 Fragen aus den Situationen: auf «Zäme oder separat?» eine der zwei Möglichkeiten, auf «Sit wenn …?» ein «sit», kein «für».",
        "«Was ist gemeint?» — 34 gehörte Sätze mit vier Lesarten, darunter die höflichen Absagen («Mer luegt dänn») und die Fallen «mag» und «hei».",
        "«Welcher Satz sagt genau das?» — 25 Fragen, bei denen jede falsche Antwort richtiges Züridütsch ist, das etwas anderes sagt: wir statt sie, gehen statt kommen, vorbei statt jetzt.",
        "Uhrzeiten und Preise — 30 Fragen: «halbi drüü», «Viertel ab achti», «drüü Franke zwänzg».",
        "«Was heisst das Wort hier?» — 213 Wörter im eigenen Satz; bei den falschen Freunden wie «schmöcke» oder «Eschtrich» steht die naheliegende falsche Bedeutung zur Auswahl.",
        "Nach jeder dieser Fragen: das Wort, auf das es ankam, und ein Satz, warum — in allen sieben Sprachen.",
        "Behoben: Eine gemischte Übung über alles zog die Fragetypen in alphabetischer Reihenfolge, und weil es mehr Typen als Plätze gab, kam «Auf Züridütsch schreiben» nie dran. Jetzt kommt zuerst, was am längsten nicht gefragt wurde.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "Eine Startseite, die man in einer Minute liest",
      summary:
        "Die Startseite sagt jetzt in zwei Spalten, worum es geht — mit einer Kuh vor den Alpen daneben — und führt in drei Schritten hinein: Situationen, Üben, Chat.",
      items: [
        "Fast halb so viel Text: rund 250 statt 440 Wörter.",
        "Das Beispiel klingt wie eine echte Nachricht vom Mittagstisch: «Geschter im Kauz gsi — mega geil! 😍 Chunnsch s nächscht Mal au?»",
        "Das Menü öffnet auf Klick, zeigt jede Seite mit einem Satz dazu und schliesst mit Escape oder einem Klick daneben.",
        "Auf dem Handy öffnet das Menü als ganze Seite, mit grossen Kacheln und dem Chat zuoberst.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "Mehr Grammatik, mehr Wörter — und eine echte Regel für das -li",
      summary:
        "Sieben neue Grammatikthemen, 62 neue Wörter, und das Thema zum -li sagt jetzt, wie die Form gebildet wird, statt dass sie «oft nichts Kleines bedeutet».",
      items: [
        "Neu: hett, wär, chönnt (der Konjunktiv) · en, em, ere (Pronomen, die wie Artikel aussehen) · gsi, gha, cho (Partizipien ohne ge-) · chönne cho (die Verben am Ende andersherum) · ine, use, ufe, abe · de Peter, d Anna (Artikel vor Namen) · am vieri, halbi drüü (die Uhrzeit).",
        "Das -li-Thema zeigt die Regel: Umlaut wo möglich, immer sächlich (d Chatz → s Chätzli), Mehrzahl unverändert — und dass Rüebli, Gipfeli, Weggli, Müesli und Meitli einfach die normalen Wörter sind.",
        "Der Wortschatz wächst von 164 auf 226 Einträge: vor allem kurze Wörter und Verben (ämel, worum, eso, dusse, lah, lauffe, aalege), dazu hebe und rüere, die im Deutschen etwas anderes heissen.",
        "Alle neuen Beispiele laufen durch dieselbe Zürich-Prüfung wie der Rest; die Übungen haben dadurch 1451 statt 1233 Fragen.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "Das stärkste Modell, das dein Schlüssel kann",
      summary:
        "Wer einen eigenen API-Schlüssel mitbringt, fügt ihn ein — Heidi prüft ihn sofort und zeigt die Modelle, die er erreicht, das stärkste vorausgewählt.",
      items: [
        "Zehn Anbieter statt fünf, neu auch Anthropic, Google Gemini, Mistral, xAI und Cerebras.",
        "Die Prüfung kostet nichts mehr: Heidi fragt den Anbieter, welche Modelle der Schlüssel kann, statt eine Probeanfrage zu bezahlen.",
        "Klappt es nicht, steht dort, was der Anbieter meldet — etwa ein leeres Guthaben. «Nicht erreichbar» heisst nicht «falscher Schlüssel».",
        "Der Schlüssel bleibt wie bisher nur in deinem Browser.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "Die Mundarten, aus der Fachliteratur belegt",
      summary:
        "Jede Mundartseite zeigt jetzt Formen, an denen man die Gegend erkennt — jede mit Quelle —, und verlinkt die Grammatiken und Wörterbücher der Region.",
      items: [
        "Neu erkannt: Wallis (appas, wier, wilt, Häärpfel, Aichu), Innerschweiz (Gumel, Eiker), Glarus (schüü), Sensebezirk (gùgge), Graubünden (eswas), dazu mehr für Bern (geisch, geit, Hung).",
        "Belegt mit dem Sprachatlas der deutschen Schweiz — Band und Karte stehen bei jeder Form —, dem Dialäktatlas 2025 und den Bänden der Reihe «Grammatiken und Wörterbücher des Schweizerdeutschen».",
        "Korrigiert: «het», «nid», «goht» und «stoht» sind keine Merkmale anderer Gegenden; der Atlas belegt sie auch im Kanton Zürich. Heidi schreibt weiterhin hät, nöd, gaht, staht, stuft die anderen Formen aber nicht mehr als fremd ein.",
        "Die Übung «Welches ist Zürich?» fragt nur noch nach Formen, die sicher nicht zürcherisch sind.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "improvement",
      title: "Mitsprache gehört zu Solon",
      summary:
        "Die offenen Stimmen und Kommentare auf Fahrplan und Änderungen sind wieder weg. Eine Stimme ist ein Recht, das jemand hat — sie kommt über Solon, mit Konto und einem Sitz in Heidis Organisation.",
      items: [
        "Fahrplan und Änderungen sind wieder zum Lesen da.",
        "Hinweise zu jeder Seite gehen weiterhin über das Rückmelde-Fenster.",
        "Was bisher abgegeben wurde, bleibt gespeichert und steht auf der Datenschutzseite.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Heidi für Teams",
      summary:
        "Eine Gruppe kann jetzt ein Team sein: Wer sie angelegt hat, wählt den Schwerpunkt — etwa die Situationen im Pflegeheim — und sieht, wer in welchen Situationen sicher ist.",
      items: [
        "Jedes Mitglied entscheidet selbst, ob es seinen Stand zeigt, und kann es jederzeit zurücknehmen. Ohne diese Entscheidung sieht die Leitung nur den Namen.",
        "Gezeigt wird der Stand pro Situation und die Zahl der Nachweise — nie, welche Sätze oder was jemand falsch gemacht hat.",
        "Wer teilt, aber den Abgleich zwischen Geräten nicht eingeschaltet hat, erscheint als «noch nichts zu sehen», nicht als «nicht angefangen».",
        "Auf der Seite für Organisationen steht, wie man ein Team anlegt.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title:
        "Dein Fortschritt auf allen Geräten, und ein Nachweis pro Situation",
      summary:
        "Angemeldet kannst du in den Einstellungen «Fortschritt auf allen Geräten» einschalten: Übungen, Serie und gemerkte Wörter sind dann auf Handy und Laptop dieselben. Wer eine Situation sicher versteht, kann dafür einen Nachweis ausstellen lassen.",
      items: [
        "Ausgeschaltet — so ist es, bis du es änderst — bleibt alles in deinem Browser.",
        "Jedes Gerät zählt nur, was auf ihm geübt wurde; angezeigt wird die Summe. So wird nie etwas doppelt gezählt.",
        "Ein gelöschtes gemerktes Wort bleibt gelöscht, auch auf den anderen Geräten.",
        "Der Nachweis wird auf dem Server aus deinem abgeglichenen Fortschritt ausgestellt, nach denselben Regeln wie die Anzeige auf der Situationsseite. Er hat eine eigene Seite, die jede Person mit dem Link prüfen kann — ohne deinen Namen.",
        "Ausschalten entfernt die Kopie dieses Geräts vom Server; «Alles Abgeglichene löschen» entfernt alles.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Fünf neue Situationen, und jede tiefer",
      summary:
        "Beim Arzt, auf der Gemeinde, in der Waschküche, am Apéro — und wenn «Nein» nicht «Nein» heisst. Die bisherigen vierzehn Situationen haben je zehn Sätze mehr.",
      items: [
        "19 Situationen mit zusammen 390 Sätzen, vorher 14 mit 140.",
        "«Wenn Nein nicht Nein heisst»: «Mer chönnt sich das überlegge», «Das isch ächli schwierig» — und was man darauf sagt.",
        "Neue Sätze stehen hinten an; was du schon geübt hast, bleibt dort, wo es war.",
        "Jede Übersetzung wird jetzt auch auf Schweizer Hochdeutsch geprüft: «das Velo», nicht «das Fahrrad».",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Mitreden beim Fahrplan und bei jeder Änderung",
      summary:
        "Bei jedem Punkt des Fahrplans kannst du sagen, ob du ihn brauchst, und darunter kommentieren. Was fehlt, schlägst du vor. Unter jeder Änderung hier kannst du etwas sagen. Ein Konto brauchst du dafür nicht.",
      items: [
        "Pro Browser zählt eine Stimme pro Punkt; ein zweiter Klick nimmt sie zurück.",
        "Ein Vorschlag, den es ähnlich schon gibt, wird dir gezeigt, bevor du ihn sendest — mit «Ich auch» statt einer zweiten Zeile.",
        "Gespeichert wird nur, was du schreibst, mit einem zufälligen Schlüssel deines Browsers — nicht, wer du bist. Die Datenschutzseite führt es auf.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Woher kommt diese Nachricht?",
      summary:
        "Auf der Mundart-Seite lässt sich eine Nachricht einfügen, die man bekommen hat. Heidi zeigt, welche Formen woher kommen, was sie in Zürich hiessen und was die Wörter bedeuten.",
      items: [
        "«Giel», «Meitschi», «Miuch» weisen nach Bern, «Drämmli» und «Kuchi» nach Basel; «Fahrrad» und «Sahne» klingen nach Deutschland.",
        "Jedes erkannte Zürcher Wort steht mit seiner Bedeutung da: «nöd = nicht», «isch = ist».",
        "Zu wenig Text heisst «zu wenig, um es einzuordnen» — Heidi rät nicht.",
        "«nid» galt bisher als Ostschweizer Form. Es ist Berndeutsch und Innerschweizerisch; die Ostschweiz sagt «nöd» wie Zürich. Korrigiert.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Serien und ein Wochenziel",
      summary:
        "Mein Bereich zeigt jetzt, wie viele Tage in Folge du geübt hast, deinen Bestwert und ein Wochenziel, das du selbst wählst.",
      items: [
        "Ein verpasster Tag wird automatisch überbrückt; alle sieben Tage kommt eine Überbrückung dazu.",
        "Endet eine Serie, steht dort «Heute anfangen» neben dem Bestwert — kein «verloren».",
        "Das Wochenziel: 1 bis 7 Tage, Vorgabe 3. Über jeder Übung steht der Stand in einer Zeile.",
        "Alles bleibt in deinem Browser.",
      ],
    },
    {
      date: "2026-09-22",
      tag: "feature",
      title: "Üben ist jetzt etwas, das du wählst",
      summary:
        "Tippen war überall und Karten gab es nicht. Beides ist jetzt eine eigene Übungsart, und dazu kam ein Test, der erst am Schluss etwas sagt.",
      items: [
        "Vier Arten zu üben: Gemischt, Antippen, Schreiben, Karten. Die Wahl steht in der URL, ist also teilbar.",
        "Zwei neue Aufgabentypen: ganze Sätze auf Züridütsch schreiben, und echte Lernkarten über den ganzen Wortschatz.",
        "Der Fragenpool wuchs von 221 auf 553 Aufgaben.",
        "Ein Test: zwanzig Fragen am Stück, unterwegs sagt Heidi nichts, am Schluss alle Antworten mit Erklärung — die falschen zuerst. Zeit nehmen ist freiwillig und lässt sich verlängern.",
        "Das Tippfeld ist aus den Karten- und Lückenaufgaben verschwunden. Es tauchte vorher bei jeder zweiten oder dritten Frage auf.",
      ],
    },
    {
      date: "2026-09-22",
      tag: "fix",
      title: "Eine Konjugationsfrage übersetzte genau das, was sie lehrt",
      summary:
        "Auf Russisch stand «мы ___» über der Frage, welche Zürcher Verbform passt. Wer sie richtig beantwortete, hatte `mir chömed` nie gesehen — und das war die einzige Zeichenfolge, um die es ging.",
      items: [
        "Das Pronomen kommt jetzt aus Heidis eigenen Zürcher Formen und steht in Mundart da; das Wort der Leserin rutscht in die Zeile darunter.",
        "Im Englischen hiess ein Menü «Practise» und sein erster Eintrag ebenfalls «Practise». Dasselbe in fünf von sieben Sprachen. Ein Test beendet diese Fehlerklasse.",
      ],
    },
    {
      date: "2026-09-22",
      tag: "fix",
      title: "Eine Aufnahme ohne Sprache bekam Wörter untergeschoben",
      summary:
        "Eine 1,5-Sekunden-Aufnahme — die das Produkt selbst als zu kurz für jede Aussage einstuft — ging an die Transkription und kam als «Bis zum nächsten Mal.» zurück. Vier Wörter, die niemand gesagt hatte.",
      items: [
        "Aufnahmen unterhalb der eigenen Schwelle verlassen das Gerät jetzt gar nicht mehr.",
        "Gefunden von einem neuen Prüfwerkzeug, das die Seite mit einem künstlichen Mikrofon durchspielt — nicht durch Lesen des Quelltexts.",
      ],
    },
    {
      date: "2026-09-21",
      tag: "feature",
      title: "Die Nachschlageseiten tun jetzt etwas",
      summary:
        "Grammatik, Wortschatz und Situationen waren zum Lesen da. Jetzt führt jede Seite in Übungen, die genau bei ihrem Thema bleiben.",
      items: [
        "Jedes Grammatikthema hat eine eigene Seite und einen Knopf, der nur dieses Thema übt.",
        "Heidi merkt sich, welche Themen und Wörter dir Mühe machen, und zieht sie vor.",
        "Der Stoff wuchs deutlich: 11 Grammatikthemen, 83 Wörter, 14 Szenen.",
      ],
    },
    {
      date: "2026-09-20",
      tag: "feature",
      title: "Wo du es brauchst: sechs Szenen aus einer Schicht",
      summary:
        "Übergabe, Morgen, Schmerz, Essen, Abend, Besuch — Sätze, wie sie in der Pflege wirklich fallen, maschinell auf Zürcher Formen geprüft.",
      items: [
        "Jede Zeile nennt ihre Quelle und jede hat das Varietäten-Gate passiert.",
        "Die Seite schreibt selbst hin, dass noch keine Muttersprachlerin sie gegengelesen hat.",
      ],
    },
    {
      date: "2026-09-18",
      tag: "feature",
      title: "Ein Ort, um den Mund aufzumachen",
      summary:
        "Nimm dich auf und sieh, was die Aufnahme tatsächlich zeigt: Sprechzeit, Pausen, und welche Wörter aus einer anderen Mundart stammen.",
      items: [
        "Keine Note für die Aussprache. Das kann heute niemand ehrlich messen, und eine Zahl wäre eine Behauptung über einen Menschen.",
        "Auf Züridütsch wird bewusst nicht transkribiert: kein System schreibt diese Mundart zuverlässig auf.",
      ],
    },
    {
      date: "2026-09-17",
      tag: "feature",
      title: "Was ein Computer mit Schweizerdeutsch kann — mit Zahlen",
      summary:
        "Korpora, Worterkennungsraten, Sprachsynthese und Sprachmodelle, jedes mit Quelle. Damit du unsere Behauptungen dagegen prüfen kannst.",
      items: [
        "Die beste nachprüfbare Wortfehlerrate liegt bei 12,1 % — und diese Gewichte sind nicht veröffentlicht.",
        "Fast jedes Zürcher Korpus ist forschungslizenziert oder hat eine strittige Lizenz.",
      ],
    },
    {
      date: "2026-09-15",
      tag: "feature",
      title: "Ein Nachschlagewerk, das auf Daten steht",
      summary:
        "Jedes Dialektgebiet der Deutschschweiz, eine Karte, die sagt, welche Behauptung sie macht, und Wörter, die einen Satz wirklich blockieren.",
      items: [
        "Behauptungen sind Daten, geprüft und mit Quelle — keine übersetzte Prosa, die niemand hier nachlesen kann.",
      ],
    },
    {
      date: "2026-09-10",
      tag: "platform",
      title: "Heidi fängt an",
      summary:
        "Ein Feld auf einer Seite: füg eine echte Nachricht ein und bekomm sie erklärt.",
      items: [
        "Vier deterministische Wächter zwischen Modell und Lernender, weil genau diese Person die Arbeit nicht prüfen kann.",
        "Jede erzeugte Zeile geht durch das Varietäten-Gate, bevor sie jemand sieht.",
      ],
    },
  ],

  en: [
    {
      date: "2027-01-02",
      tag: "improvement",
      title: "More room for the conversation in the chat",
      summary: "One slim row at the top, one at the bottom. Your messages have the space between.",
      items: [
        "Translate, pictures and Paste are behind the plus. The model is in the menu at the top right, the course under the title.",
        "There is one Copy button under an answer. It takes exactly what you want to send.",
        "An answer stays at its beginning. Words and other ways to say it open with one tap.",
        "«First in English», said right after a message, now gives you English.",
      ],
    },
    {
      date: "2027-01-02",
      tag: "feature",
      title: "Your message is ready to copy, and the conversation goes on",
      summary: "The finished message stands in a frame, with one button to copy it. One short question about it stands underneath.",
      items: [
        "Just answer: «His name is Tom» goes into the same email. Until now something new began.",
        "The holiday card now asks who the message is for on Translate too. Until now the request itself was translated.",
        "On Auto, a text with no instruction is made ready to send in its own language, and you are asked whether you want it in dialect.",
        "On request in Valais German too, with forms from the dialect atlas. It says that nobody from Valais has checked it.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Romansh is open",
      summary: "You can now learn all four national languages here, plus Zurich German and English.",
      items: [
        "Rumantsch Grischun from the very beginning: 59 situations for everyday life, work, job interviews, the exam and citizenship, and eight grammar topics.",
        "Explained in German, French, Italian, Russian and English.",
        "What is still missing: no Romansh speaker has read the conversations yet, and the lines have no voice yet. The course itself says that nobody has checked them.",
        "Buttons that stand together on a phone now match. Every page is measured for it from now on.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "A path made from your own work",
      summary: "Paste a job description, the address of a website or a few sentences. You get conversations as they happen at your work, at your level.",
      items: [
        "On the front page, in the chat and on your path page: put your job in, get your path out. Conversations that fit are taken from the course, and the ones only you need are written for you.",
        "Every written conversation has its questions, its speaking tasks and the words of your work. It says which AI wrote it, and that nobody has checked it.",
        "Without an account: your whole path and one conversation. With a free account: three conversations every 30 days. With Plus and Max: all of them, by a stronger AI.",
        "You still change everything: the order, what stays and what goes.",
        "Every page is lighter: until now your phone loaded every text of the whole site each time.",
        "On the pages for employers every situation now has its proper name in French, Italian and Russian too.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Exams and citizenship, eleven industries, and Italian is open",
      summary: "What do you need the language for? There is now a way for your job, for an exam and for the passport.",
      items: [
        "Exams: Goethe, telc, ÖSD, fide, DELF, CELI, Cambridge, IELTS and others. What happens in them, what it takes to pass, and whether the certificate counts for a permit or the passport.",
        "Citizenship: 60 questions about Switzerland with the source under every answer, what eight cantons ask, and the interview at the municipality to practice.",
        "Conversations and a path of their own for banking and insurance, IT, pharma, retail, logistics, public offices, hospitality, construction, care, hospitals and schools.",
        "The Swiss Italian course is open, from the very beginning, explained in English, German, French and Russian.",
        "English is American now, in voice, spelling and words. British answers still count as right.",
        "The front page shows everybody who has not chosen a course what can be learned here, in every language.",
        "Suggested words start at your level.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Your own learning path, and situations you really need",
      summary: "Say what you want to be able to do, for example “an interview at a hospital in March”. You get a path suggested and change it as you like.",
      items: [
        "Your own paths: change the order, take situations out or put others in, at any time.",
        "New situations: interviews in an office, in care, in a hotel, in tech and in the trades, pay, negotiations, presenting figures, difficult feedback.",
        "And beside work: joining a club, guests for dinner, noise in the house, canceling a contract.",
        "“Prepare a moment” shows only situations from the course you are learning.",
      ],
    },
    {
      date: "2026-12-31",
      tag: "feature",
      title: "Practice at your level, and no screen without a task",
      summary: "Say with one tap how much you understand already. Rounds, lessons, your path and what is suggested follow it, in every course.",
      items: [
        "What you know already is not asked any more: somebody who follows most of a language no longer starts at «to be» and «to have».",
        "Situations have no screens without a task any more. What is said stands above the next question as a conversation, with its meaning and its sound.",
        "New in situations: «Which reply fits?»",
        "What a question asks is now the heading of every exercise.",
      ],
    },
    {
      date: "2026-12-29",
      tag: "feature",
      title: "Information for organizations in six languages",
      summary:
        "The organization pages, printable brief and pilot emails are available in German, English, French, Italian, Romansh and Russian.",
      items: ["The plans page has a shorter notification button, the dialect map describes its purpose, and the models page shows available models and completed evaluations.", "The language menu groups interface and course choices. Help is available in all six written languages."],
    },
    {
      date: "2026-12-24",
      tag: "feature",
      title: "Standard German and French are here: three courses instead of one",
      summary: "Swiss Standard German and the French of western Switzerland, both from the very beginning. Switch course at the top; each course keeps its own progress.",
      items: [
        "Fixed: «Listen» no longer needs a voice on your device. Every line of every course is recorded on our side, the English course too (a British voice, Cori).",
        "The English course is now in Russian too: words, lines, answers, paths, role plays and grammar (machine-written, not yet reviewed).",
        "The Swiss Italian and Rumantsch Grischun previews have their first grammar topics and practice questions.",
        "The Swiss French course has Russian lesson goals, paths, grammar and exercise meanings. Some translations are machine-written and awaiting review.",
        "Fixed: courses that do not start from German no longer speak of your German or of a Standard German voice.",
        "Fixed: in guided situations the right answer was sometimes in a different language from the wrong ones, and gave itself away. All answers are in your language now.",
        "Your very first question always shows what it means.",
        "Wrong answers in the English course are now sentences somebody could say, and crude words only come once you know the usual ones.",
        "The English course’s paths, lessons and role plays are there in French and Italian too, and every Standard German role play in Russian.",
        "New course: Swiss Standard German, for people starting from zero. Seven learning paths, among them work, health, offices and housing, writing, and preparing for the fide test.",
        "New course: Swiss French, also from zero: 21 situations from everyday life, relocation, school and work, five learning paths, and a role play for every lesson.",
        "The course can be switched in the header and in the settings. Each course keeps its own progress.",
        "On the «Languages» page, «Hochdeutsch» and «Français» now start their course directly.",
        "Grammar in both new courses: ten topics each, from «to be and to have» to the past, every one with its rule, examples and twelve practice sentences to choose, build and write.",
        "Working in care, now in Standard German and French too: the morning, pain, the handover and relatives on the phone, as a learning path of its own with role plays.",
        "For organizations: an organization can hold one course or several, and whoever joins starts in the right one. The check before and after is counted for each course on its own.",
        "«Which reply fits?», now in Standard German and French too: hear a sentence and choose what to say back.",
        "For care homes: the check before and after is now there in Standard German and French too.",
        "For organizations: every page now shows which languages your team can practice and what each one holds.",
        "After a role play you get your own lines back, corrected, without grammar rules that are not right.",
        "Four hospital situations in Standard German and French, with a learning path of their own and a check before and after.",
        "School for parents, in Standard German and French: the pickup, the parents’ evening, the playground and calling in a sick child. With a check before and after.",
        "New here, in Standard German and French: getting the keys, the health insurer, something is broken, and finding a family doctor. With a check before and after.",
        "At work, in Standard German and French: the coffee break, the office phone, the team meeting and the yearly review. With a check before and after.",
        "New course: English, explained in German. Meetings, video calls, the office phone, job interviews, the airport, the hotel and more: thirteen situations, ten grammar topics and four learning paths with role plays.",
        "For employers: the check before and after is now there in English too.",
        "On a phone, speaking comes first, and the microphone is on the first screen.",
        "At the end of a role play every line that needs it comes back corrected, not just two.",
        "For teams there is now a listening check in Standard German, French and English too: hear short lines and choose what was meant. A machine voice reads them.",
        "Without an account you can now play one whole role play, up to the feedback at the end.",
        "French, now explained in German: words, sentences, answers and grammar examples, on the German and the Swiss German pages.",
        "Standard German, now also explained in French, Italian and Russian, and English in French and Italian: every word, sentence and answer of the exercises.",
        "«Is that right?» is now asked in French, Italian and Russian too. It was missing there because the wrong meanings could only be made in German and English.",
        "Zurich German in English, French, Italian and Russian: 133 practice texts were still in German or missing. And in «Is that right?» the language gave the wrong answer away; that is fixed.",
        "You choose two things and no third: what you learn, and the language you read the site in. Explanations come in that language too. The profile row «Meanings in» is gone: it promised a third language and moved the exercises to another site language instead.",
        "On a phone the top of the screen says which course you are learning, with the way to another one. Before, a phone showed it in Settings only.",
        "A course that is not written in your language yet says so where you choose it, where you practice, on the grammar page and where a lesson starts: with the one language it is explained in, and the languages it is written in. Before, the English course on the Russian site showed English rules beside German translations.",
        "The front page of English, French and Standard German no longer speaks of Zurich German, and the browser tab names your course.",
        "Grammar rules: Standard German now also in Italian and Russian, English in French and Italian.",
        "In the chat, no line under an answer is in a language you did not choose: only the one you are learning and your own.",
        "In conversation practice the microphone listens for the language you are learning, and says which one.",
        "On a phone, the bar above the page has the page's color, light or dark, and no field makes the whole page zoom in when you tap it.",
        "On a phone, the bar at the bottom shows at once which button you pressed, even when the page takes a moment to come.",
        "The list of courses says why a course is explained in another language: «From the start», when you read the site in the language the course teaches.",
        "The page for organizations gives a pilot the same number as every other page: up to 12 staff.",
        "If you learn French, English or Standard German, no screen you learn on speaks of Swiss German any more: not your progress, not conversation practice, and the reading list no longer shows news in Zurich German that would not open.",
      ],
    },
    {
      date: "2026-12-23",
      tag: "feature",
      title: "A help page, checking sentences with one tap, and plans without «soon»",
      summary:
        "What the plans list is there today. Anybody who grew up with Zurich German now lands directly on the sentences that need checking.",
      items: [
        "On a phone the site now works like an app: five buttons at the foot (Today, Practice, the chat, Together, Me) and a way back at the top. «Today» shows one next step. Settings, plans and the legal pages are under «Me». On a computer nothing changes.",
        "Situations, exercises and the chat now belong together: every ending shows your next step, and you can practice the same situation or play it through in the chat. There, a link at the top leads back to the situation.",
        "Your learning path is now visible: one mark per lesson, ticked once its test is passed. A passed lesson ends in a moment of its own, with the next lesson as the button and the role play that goes with it. A test not passed yet says «Not yet» and shows the way back, instead of only the score.",
        "New: /help answers the questions that come up most, and gives the address for the rest. It is linked at the foot of every page, on a phone under «Me».",
        "On /contribute, «Read our lines» led to the list of situations, where nothing could be checked. It now leads to the checking page: one tap per sentence, no account.",
        "/plans listed things under Plus and Max that do not exist yet, marked «coming». They return when they exist.",
        "The preview picture of a shared link now carries its title in the language of the page. It used to be English everywhere.",
        "When the free models are all taken, the chat says so and leads to the exercises, which run without them. The example questions in an empty chat are reused, which leaves more for your own questions.",
        "There is a new presentation for investors: short, current and readable on a phone. It says for every figure where to check it. A second page holds the numbers, with 24 months to play through.",
        "Following a link to a page of your own while signed out only said the page does not exist. It now also offers to sign in, and takes you on to that page.",
      ],
    },
    {
      date: "2026-12-17",
      tag: "feature",
      title: "Four more courses written; a clearer first visit",
      summary:
        "Courses in Swiss Standard German, Swiss French, Swiss Italian and Romansh are written on the same engine as Zurich German. They stay closed until people who speak them have checked the lines. Zurich German plays exactly as before.",
      items: [
        "Swiss Standard German: 16 situations and 7 guided paths, one of them for the fide test. Swiss French: 21 situations and 5 paths. Swiss Italian: 17 situations and 4 paths. Romansh (Rumantsch Grischun): 5 situations and 160 words from the Pledari Grond. No line has been read by a native speaker yet, and each course says so.",
        "Home shows one next step instead of three, and a bar with Practice, Play and Ask Heidi sits at the foot of every page.",
        "Practice rounds lean toward your interests, your work and a goal with a date, and each round says why it was chosen. Reviews are never pushed out. New profile questions: a goal with a date, and where you work.",
        "Play opens on «Play now»: one tap, no typing. Challenges by topic, debate cards that never take a side, and Stammtisch tables by topic.",
        "Without an account the chat gives two answers, then offers a free account that keeps the conversation.",
        "Organizations: /organisations says what a pilot is on its first screen and has one form to ask for one; /plans has a section for teams; /organisations/brief is a printable one-page brief.",
        "Guided paths are written in French, Italian, Romansh and Russian too.",
      ],
    },
    {
      date: "2026-12-16",
      tag: "feature",
      title: "Guided lessons, writing the Swiss way, and challenges as a loop",
      summary:
        "A lesson is now four steps: a warm-up, the words to read, practice, and a test of six fresh questions where five right passes. Passing moves the path on.",
      items: [
        "A lesson you already know can be tested out of; nothing is locked. A failed test offers the situation again and a retake with new questions.",
        "Practice → «Writing the Swiss way»: four lessons on how Switzerland writes (ss, numbers, times, dates, letters, and Swiss words at work, on the road and at home), each with its source at the Federal Chancellery.",
        "Challenges: «I don't agree» under every wrong answer sends a reason to the people who write Heidi; the maker of a challenge learns who played; «Challenge back» starts a rematch on the same subject.",
        "Questions that someone with no Zurich German could answer by counting shared words or picking the odd option out were removed or rebuilt, measured with blind solvers before and after. The warm-up was rebuilt from the questions that pass.",
        "The listening check with real voices is built and stays closed until 18 care lines have approved recordings. Today there are none, and the page says so.",
        "Swiss Standard German: 50 more everyday Swiss words (Billett, Perron, Glace, Poulet, Abwart …) with their source.",
      ],
    },
    {
      date: "2026-12-08",
      tag: "improvement",
      title: "Ask Heidi keeps track of a message and its reply",
      summary:
        "When you paste a message or an e-mail and ask for a reply, Heidi keeps the original message and what you asked for earlier, and no longer swaps sender and recipient.",
      items: [
        "Explaining, translating and drafting are chosen from your current request.",
        "Before writing a reply that needs your decision, Heidi asks what you want to say instead of inventing it.",
      ],
    },
    {
      date: "2026-12-05",
      tag: "fix",
      title: "Heidi always answers in Zurich German",
      summary:
        "Write to Heidi in any language and she answers in Zurich German, in short sentences at your level, as a conversation. Your own language is there when you ask for it: «Translate».",
      items: [
        "This replaces the rule of 4 December («Heidi explains in the language you write in»): it was wrong, because the chat is for practicing Zurich German.",
        "How long and hard the sentences are follows the practice «difficulty» setting; with none set, beginner.",
        "Questions about Switzerland (votes, the majority of cantons, cantons) get a short, checked answer; when Heidi is not sure, she says so. On 5 December she had invented a cantonal veto on leaving Switzerland that does not exist.",
        "No more model self-description under an answer («neutral — Provides factual information without bias.»).",
        "The suggested replies to tap are Zurich German.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "fix",
      title: "German questions get German answers; Stammtisch: filtered lines, leaving, layout",
      summary:
        "Ask Heidi something in German and the explanation comes in German, on the English site too. At the Stammtisch a filtered line no longer shows the others words nobody wrote.",
      items: [
        "A German question or request («Wie sage ich das höflicher?») is explained in German. Only a pasted line to decode still follows the conversation so far.",
        "The line under the chat names the language of the last answer, not the site's.",
        "When every free model says «busy» at once, Heidi tries once more after three seconds instead of giving up at once.",
        "Stammtisch: a filtered line reaches the others as «Heidi filtered something here.», never as other words in the person's name. Whoever wrote it sees it marked: «Heidi did not pass this on.»",
        "Stammtisch: somebody who gets up, or goes quiet for long, is gone or «away» on the other person's next poll.",
        "Stammtisch on a phone and a laptop: the box sits above the bar at the bottom, the filters above it, and the last line stays readable.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "fix",
      title: "Heidi explains in the language you write in",
      summary:
        "Whoever wrote English in the chat often got the explanation back in German, because only the language of the site counted. Now your latest message does.",
      items: [
        "The explanation comes in the language of your latest message. If you write only «ok», a name or a single word, the language of the conversation stays, else the site's.",
        "Zurich German stays Zurich German: Heidi's dialect lines and suggestions do not change.",
        "The chat sends less old history along, which saves answer time.",
        "The Stammtisch has been reviewed: two people sitting down at the same moment are sure to get two seats, and somebody you blocked does not reach you through a link any more.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "feature",
      title: "The Stammtisch: talk with other learners",
      summary:
        "Until now you practiced with Heidi alone. At the Stammtisch you talk with other people learning Zurich German, in a pair or a group. The more situations you have learned, the more you can do there.",
      items: [
        "Under «Practice together», «Sit down at the Stammtisch» leads to a table: about a situation you have learned, or a topic of your own.",
        "If you do not write Zurich German yet, Heidi shows you your line in dialect before you send it. Lines of your own earn the most points, and the table fills one goal together.",
        "Heidi reads along and filters insults, sexual advances, threats and hate. What she filters is marked as filtered for the others.",
        "You can switch Heidi's help and the filter off. You only read unfiltered what somebody else also chose to send that way.",
        "If nobody is waiting, Heidi sits with you until somebody comes.",
        "The Stammtisch needs an account and is for adults. A quiet table is deleted with all its messages.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "fix",
      title: "The suggestion «Add it to your situations?» now really comes",
      summary:
        "Since yesterday Heidi was meant to suggest a situation in the chat when a pasted message clearly belongs to it. With a real answer the suggestion never came. That is fixed.",
      items: [
        "The cause: the field for the situation was only in an addition at the end of the instruction, not in the answer format the language model fills in. It is in the format now.",
        "There is still no second call to a language model for this, and the suggestion can only name a situation of the course you have not chosen yet.",
        "The side-language line appeared once right after a wrong answer. It now comes only when the answer just given was not wrong.",
      ],
    },
    {
      date: "2026-12-04",
      tag: "improvement",
      title: "The remaining pages show what they say, too",
      summary:
        "After the white paper, the method and the home page, the pages for organizations, the blog, the about page, privacy, the legal notice and the models page now have pictures and numbers where there was only text.",
      items: [
        "Every sector page (care homes, hospitals, schools and the others) opens with a photograph, and the way to a pilot is drawn as a path in three steps.",
        "The about page shows the course in four counted numbers, each leading to what it counts.",
        "Privacy: three numbers before the list say how many rows stay only on your device, how many are on our server and how many go to a vendor.",
        "Legal notice: every photo credit stands beside the picture it belongs to.",
        "Models: the share of clean answers is also drawn as a bar, with and without Heidi's check one under the other.",
        "The blog opens with a photograph. In the «Learn» menu a long label was cut off on narrow screens; that is fixed.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "fix",
      title: "Signing in from fragheidi.ch",
      summary:
        "Anyone who opened Heidi on fragheidi.ch could not sign in: the page only said it had not worked, and after ten tries sign-in was locked for a quarter of an hour.",
      items: [
        "Sign-in still belonged to the old address, heidi.orangecat.ch. Pages on fragheidi.ch now forward there until the move is finished; after that it runs the other way.",
        "«Continue with OrangeCat» now comes back to where you started.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "A page for what is usual here",
      summary:
        "What a line means, how to put something without giving offence, and which words give away where somebody is from: that was scattered. Now it has a page in the menu, right after the situations.",
      items: [
        "«Customs» in the menu, under the material, opens the page «What is usual here».",
        "Each habit stands with its source and with the lines you practice it on.",
        "Six situations where the words are not the hard part: the polite no, the Bünzli, the laundry room, the neighbors, the apéro, small talk.",
        "Three words that are not called the same everywhere, read in the language atlas for seven dialects.",
        "The page is small on purpose: about habits it says only what can be sourced.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Heidi Max next to Heidi Plus",
      summary:
        "«Plans» now has a second subscription, Heidi Max, monthly or yearly like Plus. Switching between Plus and Max is done in «Manage subscription».",
      items: [
        "The Plus and Max cards now name their amounts: questions a day, minutes of Heidi's own voice, dictations and how often the review comes. Max gives about three times what Plus gives.",
        "A fault is fixed: Plus had 60 questions a day, fewer than free (100). Paying more now never gives less; Plus has 300.",
        "With Max the review comes every week; otherwise every 30 days.",
        "A stronger model and recordings by people who grew up with Zurich German are marked «soon»: they do not exist yet, and the page says so.",
        "While payment is not switched on, the button says so instead of leading to Stripe; with a test key the page says «Test mode».",
        "Prices are still not written in code: they are set under «Manage» → «Money» → «Payments», together with the Stripe key.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "The buttons speak to you: «Ask Heidi»",
      summary:
        "Buttons that start something now say it as a call to you: in German «Frag Heidi» instead of «Heidi fragen», «Entdecke die Situationen», «Fang an», «Probier es aus», «Erstell dein Gratis-Konto»; in English «Create your free account». The same in all seven languages.",
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "The pages about Heidi show what they say",
      summary:
        "The white paper, the method page and the home page have figures now, and two statements in the white paper that were no longer true are corrected. Heidi also answers at fragheidi.ch now.",
      items: [
        "Heidi also answers at fragheidi.ch; heidi.orangecat.ch keeps working.",
        "White paper: the course in four counted numbers and six figures, such as the path of a line through the gate and what stays on the device.",
        "White paper corrected: with an account your progress is saved with it, and a Zurich German recording is sent when you tap to ask whether a machine understood you. It used to say none of that leaves the device.",
        "Home page: the loop as a path in five steps, and the recording of the real app beside the care situations.",
        "Method: the rule list in columns instead of one long strip, and the page ends in the chat.",
        "Technology: the error rates as bars too. Roadmap: Heidi Plus and practicing together exist now and are no longer listed as the future.",
        "A photograph of Zurich above the white paper, the method, the roadmap, the changelog, the contribute page and the page for organizations.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "Every question has to teach something, and «close» is not «wrong»",
      summary:
        "Questions you could get right without Zurich German, or whose wrong answer tested nothing, are no longer asked. A form you also hear in Zurich is no longer marked wrong.",
      items: [
        "A question is asked only when its right answer shows something about Zurich German; 4472 questions remain.",
        "A form from another region, such as «goht» for «gaht», is now «Close»: you see where it is from and which form Zurich uses. It counts as hard, not as a mistake.",
        "A wrong answer says why, with the rule it breaks.",
        "For «mir» and «si», which have two meanings, a line shows how to tell which one is meant.",
        "A fault is fixed: «What does «wo» mean here?» read the «wo» in «Ah, wo dänn?» in the wrong meaning.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Plans: Free, Heidi Plus, your own AI key, Organizations",
      summary:
        "The plans page did not look like a subscription, and anybody with their own AI key could not find where to enter it. Now four plans stand side by side.",
      items: [
        "Heidi Plus monthly or yearly, cancel any time; before paying, one step sums up what you are taking out and asks you to confirm the renewal.",
        "«Your own AI key»: Heidi runs on your own key from a provider, with no daily limit; the link goes straight to where you enter it in Settings.",
        "Organizations: contact instead of a price.",
        "Settings shows «Subscription», when it renews or ends, with «Manage subscription».",
        "The Heidi Pass stays, as a one-time payment that never renews.",
        "No price is written in code: until one is set, Plus says «Coming soon».",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Practice, rethought: harder questions, time to read, tap the words, choose what to practice, play together",
      summary:
        "The exercises were too easy, repeated themselves and moved on before you could read. Now the wrong options test something, you choose what to practice, and you can challenge other people.",
      items: [
        "Wrong options look like the right one: the same line with one Standard German word, a form from another region, or an article the noun never takes. Each says why it is wrong. Forms Zurich speakers really use («hesch», «Wann») are never marked wrong.",
        "New exercise «Which word is not Zurich German?»: tap the word that does not belong in the Zurich line.",
        "After a right answer a bar drains inside «Next», as long as the text; a touch or «Hold» stops it. After a wrong answer nothing moves on by itself. Settings: «Move on by itself» on or off.",
        "Tap the words instead of typing: every typed question also comes as word tiles. Your habit: Choose, Tap or Type.",
        "«What do you want to practice?» on /practice and your own page: only words, forms, a grammar topic, a situation, a whole area such as care, or your gaps.",
        "«Nail it»: practice a topic until every question was right twice, spaced and in a harder form; a miss comes back after two to four questions.",
        "«Hardest first», shuffled order, and what you got right today is not asked again today, in situations either.",
        "«What you know» (/progress): a map of your topics, what sticks, what is missing and what you have not started, with «Practice» and «Nail it» beside each.",
        "Play together: challenge a friend with a link, or run a live round with a code, a timer and a leaderboard.",
        "Situations now ask in the same shape as practice.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Three situations for an emergency, and rude words only on request",
      summary:
        "New: being stopped by the police, calling 144, and the emergency department as the patient. Heidi now shows and asks rude words only if you switch that on in your profile.",
      items: [
        "The three situations say at the top, plainly, that no native speaker of Zurich German has read them yet, and that in a real emergency you call and speak in the language you know best.",
        "The emergency department from the patient's side is the same conversation as the hospital situation with the roles reversed: no sentence is new.",
        "In the other two, six words are new to the course. Five were looked up in the Schweizerisches Idiotikon (Polizī, Nōtfall, Antwort, ātmeⁿ, Telefōn); «Ambulanz» is not in it and is written as in Swiss Standard German.",
        "Six rude words («Tubel», «huere» …) are hidden from the word list and the exercises until you show them with the row «Rude words». Slang now says where it fits.",
        "Not built: packs for professions (police, paramedics, fire service). Those need a partner organization.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Along the way: pick up another national language",
      summary:
        "In your profile you can switch on French or Italian as a side language. After an answer, Heidi then shows its word as an extra line, but only for words that already hold with you.",
      items: [
        "«Hold» means: the question came back after a gap and you answered it right again, or you typed the word yourself. Before that, the line does not appear.",
        "That two similar new things at once get in each other's way is our assumption, not a finding we cite. That is why the line waits.",
        "The words come from the glossaries that already exist for these languages: drafts nobody has proofread yet.",
        "Romansh follows once it has a checked glossary.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "32 more words, from the lines of the situations",
      summary:
        "The word list now has 301 words instead of 269. The new ones are the most used words of the situations that could not be looked up before, such as «debii», «Dokter», «sälber» and «gömmer».",
      items: [
        "Each new word carries the meaning the lines themselves give it: at least three lines say it and translate it that way. A test holds that.",
        "Not added: words German already gives away («guet», «vo»), and words the lines translate in different ways.",
        "Two thin grammar topics have more questions: subjunctive 48 instead of 9, unstressed pronouns 36 instead of 11. For that, 25 existing lines were assigned to the topic they turn on.",
        "Participles, the perfect auxiliary and verb order stay as they are: their lines already belong to «no simple past», and a line names one topic.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Speakers of Zurich German can now say the lines too",
      summary:
        "Until now a line could be checked: right, not right. Now it can also be recorded on the same page, from a phone, with no account and no appointment. That is how the lines get real voices.",
      items: [
        "After «That is how we say it» the line offers «Would you say the line once?»: record, listen, send.",
        "Nothing leaves the device before sending. Beside the button it says what sending allows: that Heidi plays the recording to learners.",
        "A person at Heidi listens to every recording first. Learners hear it only once it is approved.",
        "Whoever sent a recording takes it back on the same page; then it is deleted.",
        "Approved voices appear in the situation's list of lines as «Listen», one button per person.",
        "There is still no computer voice for Zurich German: where nobody has said the line, there is no button.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "What a line means here, beyond its words",
      summary:
        "«Chasch das bis morn aaluege?» says only: can you look at this by tomorrow? From the person who hands out the work, it is the assignment. Habits like this now stand with the line, each with its source.",
      items: [
        "In a situation the note «What is usual here» appears after you answered the question about the line, not before.",
        "When ordering at the bakery and the restaurant it stands above the line you build yourself: «Ich hett gärn …», not «Ich krieg …».",
        "In every situation's list of lines it stands under the line, with links to its sources.",
        "It starts with two habits on four lines. More arrive only with a source, or with a person from Zurich who vouches for it.",
        "That «mer luegt dänn» is usually a no stays in the situation «When no does not sound like no» and has no entry here yet: we found no source that says it of refusals.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Drill one thing: verb forms, articles, sound rules",
      summary:
        "Gang, gaasch, gaht, gönd: forms like these hold only once they come one after another. A sitting can now ask one kind of question alone, across every verb and situation.",
      items: [
        "The practice page lists three such sittings with their number of questions: only verb forms, only articles, only the sound rules.",
        "When one of these kinds keeps going wrong, it comes first under «What is catching you out».",
        "Heidi's review proposes the sitting once you answered at least eight such questions and missed three in ten, ahead of single topics.",
        "All forms of one verb are practiced from its word page, as before: «Practice just this word».",
        "Heidi's review no longer writes an ß.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "The chat can know your profile, if you switch that on",
      summary:
        "With the profile row «In the chat», a few lines of your profile go with a message so that the answers fit you. Switched off, which is where it starts, the chat knows nothing about you.",
      items: [
        "What is sent: what you are learning for, the situations you chose and how good your German is. Nothing from your practice record, and we store none of it.",
        "If a message you pasted clearly belongs to a situation you have not chosen, Heidi asks under the answer: «That sounds like «School». Add it to your situations?» It is added only on your tap.",
        "There is no second call to a language model for this: the suggestion comes in the same answer, and it can only name a situation of the course.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "Each of your reasons gets its turn, and two questions wait until they matter",
      summary:
        "If you gave several reasons, new questions come from all of them: a reason with many situations no longer crowds out one with few. And after a round, Heidi asks once about your weekly goal and once about a reminder.",
      items: [
        "Measured over twelve rounds with «work» and «new here»: before, 33 new questions from work and 73 from «new here»; now 54 and 53.",
        "At the end of a round there is, once, the question of how many days a week you want to practice. «Not now» closes it; it stays a row in your profile.",
        "The email reminder is offered once instead of after every round, and only with an account that can receive mail.",
        "These are fixed rules. No language model analyses anything for them.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "platform",
      title: "The course is counted: 4472 questions, 269 words, 53 situations",
      summary:
        "What the course holds is now counted from the material itself, in one place. Until now three pages each counted for themselves, and nobody saw the whole.",
      items: [
        "4472 practice questions, 254 of them on verb forms and 13 on articles; 53 situations with 1113 lines; 269 words in the word list, 87 of them with their forms; 21 grammar topics.",
        "There are 17 questions for each word of the word list: most questions come from the lines of the situations. The word list is the thinnest place.",
        "Whoever manages Heidi sees the figures under «Content», the thin places first. «pnpm run inventory» prints the same figures.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Meanings in a different language from the page",
      summary:
        "The profile row «Meanings in» lets you choose the language Heidi shows meanings in, whatever language you read the page in.",
      items: [
        "If you read Heidi in Swiss German, you can now have meanings in Russian, English, French or Italian. Before, that page only had German.",
        "If you choose a language while your German was set to «good», Heidi moves it to «some»: the German stays and the chosen language is added. The row «Your German» changes that.",
        "There are no meanings in Romansh yet: there is no checked glossary for it.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Other languages: what you know from French, Italian or English counts",
      summary:
        "The profile lets you say which other languages you know. A word you have from one of them counts as easy for you, and Heidi names the word you know.",
      items: [
        "«Velo», «Trottoir», «Poulet», «Coiffeur», «Glace», «Billett», «merci», «Salü» and «Tram» with French; «Tram», «Tschau» and «Peperoni» with Italian; «Tram» with English.",
        "Where a language leads the wrong way there is a warning: French «perron» is the steps before a front door, not the platform; English «pepperoni» is a sausage.",
        "There are fifteen entries, each looked up in that language's dictionary. No model guesses anything here, and the list is short on purpose.",
        "The question is optional and sits in the profile as the row «Other languages». With nothing chosen, everything stays exactly as it was.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "feature",
      title: "Heidi's review: on request, once a week at most",
      summary:
        "On your page you can ask Heidi to look at how it is going. She says what goes wrong most often and proposes up to three things you start with one tap.",
      items: [
        "The review runs only when you start it, and not again for seven days. Nothing is analyzed by itself.",
        "A language model gets numbers only: how often each grammar topic and situation was asked and missed. No sentences, nothing you wrote.",
        "Heidi can propose only what is on a fixed list: practice one topic by itself, practice a situation again, the reviews first, one step easier or harder.",
        "When no model answers, you get the same proposals with a sentence of ours.",
        "There is something to read from about thirty answers. Before that the page says so.",
      ],
    },
    {
      date: "2026-12-03",
      tag: "improvement",
      title: "The profile asks less, and takes more than one reason",
      summary:
        "The setup was seven questions in a row, and «What are you learning for?» took one answer. It is now four at most, and the situations follow from your reasons.",
      items: [
        "«What are you learning for?» takes several answers: somebody who works in care and has a child at school chooses both.",
        "The next question shows only the situations for your reasons. Every other one is under «More situations».",
        "Take a reason back and its situations go with it. What you chose yourself, or through another reason, stays.",
        "The setup no longer asks for a weekly goal, reminders or interests. They are rows of the profile and are answered there.",
        "On the setup's last page a tap on a row opens its question. Before, only «Back» led there, through every question.",
      ],
    },
    {
      date: "2026-12-02",
      tag: "fix",
      title: "Chat, speaking, warm-up and sign-in: nine faults fixed",
      summary:
        "A second walk through the English site: the chat translated «Chunnsch au no verbi?» without «too», called a sentence it never read «checked», and several buttons and notes were not what they said.",
      items: [
        "«Was heisst Chunnsch au no verbi?» means «Are you coming by too?» on every model: «au» is «too», «no» is «still», never «again».",
        "«No foreign dialect forms found» now appears under an answer only when the check actually read dialect.",
        "In speaking, a line under the task says which language to say it in.",
        "The warm-up asks in «du» where the line it plays says «du», and the switch «Also show the answers in English» can be switched off again.",
        "Sign-in no longer calls /api/progress when signed out, «Create an account» is 44 pixels tall, and the shared sign-in button says a choice follows.",
        "On «Listen», the first heading is no longer printed twice.",
      ],
    },
    {
      date: "2026-12-02",
      tag: "fix",
      title: "Five faults found walking the English site",
      summary:
        "A reader of the English site found a German error page, a warm-up without a word of English, a wrong translation of the home page's own example, a button that moved while the page loaded, and a «Listening» step with nothing to hear.",
      items: [
        "A page that does not exist now says so in the site's language, in all seven, and «Back to the start» goes to that language's start page. Under /en/… it was always German.",
        "In the warm-up, a quiet link under the answers shows them in English, French, Italian or Russian too, in one tap. It is the same choice as «How good is your German? Some» in the profile. The Zurich line itself stays untranslated: it is the question.",
        "The chat now knows the home page's example, its meaning and its words: «Chunnsch au no verbi?» had come back as «Do you also still verb?». «verbi» is «vorbei», coming by.",
        "A situation's «Start» button no longer moves: the scene's words fade in instead of rising, and the row for «Start over» always keeps its place.",
        "The step was called «Listening» and played nothing. It is now «Understand»: no recordings of these lines exist, and a device voice does not speak Zurich German.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "Wrong answers that make you think",
      summary: "In «What does this word mean?», the right answer was often the one that looked most like the word. Somebody who knows no Zurich German and simply tapped the closest-looking option was right on 71 in 100 questions. Now the wrong answers look like the word too, and that guess does no better than chance.",
      items: [
        "A word that looks just like its German («dört», dort) is no longer asked here, because the question tests nothing. It stays in the cards and the grid.",
        "After the warm-up, a guest is told their progress is only in this browser, and how an account takes it to every device.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "Questions come back just before you would forget them",
      summary: "Each question now has a memory of its own: what you know well comes back less often, what is shaky more often. Heidi shows only what today asks, at most 24 questions, instead of a pile that keeps growing.",
      items: [
        "When a lot is open, fewer new questions are added until you have caught up.",
        "The difficulty adjusts so you get about four in five right.",
        "What you have already practiced keeps its day.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "feature",
      title: "Your interests lead to practice and to texts",
      summary:
        "The profile now also offers food and cooking, family, work, nature and weather, games and anime. On the reading page, «Zu deinen Themen» shows the course's words for each topic, practices them, and at a press writes a short text on it or retells the news of the day from SRF.",
      items: [
        "Every text goes through the same check as the chat's lines; if it fails the second try too, it is not shown.",
        "Every text says «Written by Heidi, not read by a person». A retelling shows the report's headline and link; the article is not copied.",
        "A text counts against the daily allowance like a question in the chat.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "feature",
      title: "Every answer counts, per word and line",
      summary:
        "Heidi now keeps, per word and line, how often it was asked, how often you were right, how often you typed rather than chose, and the last wrong answer you gave. A word's page shows it once the word has been asked.",
      items: [
        "Stored in the browser and, with an account, carried to every device; the privacy page names it, and it is deleted with everything else.",
        "The first step of the new practice: the question schedule and your personal page build on it.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "The organization pages answer what a manager asks",
      summary: "The organization pages now address managers formally in German. Each answers six questions: what it costs, how much time it takes, what a manager sees, where the data is, who is behind it, and what happens if it does not help. The care page shows a minute of the real app.",
      items: [
        "Instead of «0 read by native speakers» as a big number, the page says in words that reading the lines is the first step of a pilot.",
        "Sign-up says what an account gives you: saved conversations, progress on every device, reminders if you want them, and certificates.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "feature",
      title: "Situations of their own for hospitals, offices, schools and moving",
      summary: "Sixteen new situations with 320 lines. Hospital: emergency, admission, going home, between colleagues. Office: team meeting, coffee break, phone, yearly review. School: kindergarten pickup, parents\u2019 evening, calling in sick, the playground. Moving: apartment viewing, handover, health insurer, finding a doctor. Not yet read by native speakers, and the pages say so.",
      items: [
        "Every word the course did not have before was looked up in the Swiss German dictionary, the Idiotikon.",
        "“For work in care” now reads “in care or a hospital” and opens both.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "improvement",
      title: "Heidi for organizations has its own path",
      summary:
        "“For organizations” is now in the top bar and in the menu, with each sector listed. Each sector shows its module: the situations, the lines people will hear, the words in them, and how far it has come.",
      items: [
        "Care homes have 14 situations of their own; the other sectors practice with everyday situations for now, and the page says so.",
        "Recordings by real voices come once the lines have been read by native speakers.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "fix",
      title: "Your browser's language is read correctly",
      summary:
        "On a first visit Heidi picks the language your browser names first. When a browser wrote «it; q=0.9» with a space, as it may, Heidi found no language and showed German, and a language the browser explicitly did not want («q=0») could still be chosen. Both are fixed.",
      items: [
        "The languages, their names and this choice now come from the shared language package of the bitbaum products.",
        "Nothing else changes: the same seven languages, the same names and order, and a language you chose stays chosen.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "fix",
      title: "What Heidi cannot check, it says",
      summary:
        "A Zurich German line is now checked as strictly as the course's own lines. What can be corrected for certain is corrected; a doubtful line is asked for once more; words the course does not know are named under the line.",
      items: [
        "Seen on 1 December: “vague” became «räumlich» (spatial), and the check reported nothing.",
        "On a doubtful translation Heidi asks once about meaning and names a word that says something else.",
      ],
    },
    {
      date: "2026-12-01",
      tag: "fix",
      title: "Heidi understands “in Standard German, please”",
      summary:
        "After a translation, «shd bitte» was itself translated («Bitte schauen»). Now a short instruction is an instruction: the previous text comes again, in Swiss Standard German, in another language, shorter or more formal.",
      items: [
        "Works for typed instructions and for the buttons under an answer.",
        "A translated text is no longer read as a question to Heidi, also later in the conversation.",
        "Where you switch between Translate and Talk, the conversation says so: “From here: Talk”.",
      ],
    },
    {
      date: "2026-11-30",
      tag: "fix",
      title: "«Ich chunnsch» is now caught",
      summary:
        "A chat reply put the «du» form of a verb after «ich», and the check reported nothing. It now catches this from the course's own verb tables and puts the right form in.",
      items: [
        "Seen on 30 November: «Ich chunnsch leider nöd» where Zurich German says «Ich chume leider nöd».",
        "Only «du» forms after «ich», which cannot be another word. A wider rule wrongly marked lines on Heidi's own pages and was dropped.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "The other way round too: from German to Zurich German",
      summary:
        "In the situations Heidi now also asks in the other direction: you see the German sentence and choose how to say it in Zurich German. And after speaking you can check whether a machine understood you.",
      items: [
        "“How do you say this in Zurich German?” replaces most “Is that right?” questions. All three answers are lines of the same situation.",
        "The say-aloud step now says clearly that you are to speak Zurich German.",
        "“Did a machine understand me?”: on a tap, that one recording is written down and not kept. The machine writes Standard German; none can write Zurich German. There is still no mark.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "Is this how you say it? Native speakers check the lines",
      summary:
        "Anyone who speaks Zurich German can check each situation line by line: one tap per line, no account. What is wrong we correct by hand.",
      items: [
        "Three answers per line: that is how we say it, not like this, not sure. Whoever likes can type or say the better wording.",
        "What is stored is the answer with a random id from the browser, no name. The privacy page says so.",
        "Organizations can have their own people check the lines; the link is on the organizations page.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "Which one is Zurich German?",
      summary:
        "A new task in the situations: you see the German sentence and three nearly identical lines. One is Zurich German, one has a Standard German word in it, one has a form from another dialect. Afterwards the screen says why the other two are not it.",
      items: [
        "The wrong lines come from Heidi's own dialect rules; nothing is invented.",
        "In the care situations the wrong answers are now near misses («already written down» against «not yet»).",
        "Heidi counts anonymously how often a situation is started and finished and which questions are often answered wrong: a day, what was counted, a number. No account, no identifier. The privacy page says so.",
      ],
    },
    {
      date: "2026-11-28",
      tag: "feature",
      title: "Exercises that ask something — and your own sentence to practice",
      summary:
        "Exercises no longer repeat the same question; a word comes back in a different form. In the situations Heidi asks about the word you cannot guess from German. And in the chat you can rebuild the sentence Heidi wrote for you, on the spot.",
      items: [
        "Exercises: a review comes back as a different task, not the same question.",
        'Situations: «What does "nöd" mean here?» instead of whole sentences read off their German. Wrong answers are near misses, not another sentence.',
        "Situations: after a right answer it moves on by itself, as the exercises do.",
        "Chat: «Build it yourself» under your sentence. The sentence is hidden and you tap its words into order.",
        "Chat: ask how to practice or what Heidi costs, and a button leads straight to the page.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "fix",
      title: "Cleaner dialect in translations",
      summary:
        "The dialect check now recognizes more Standard German words in a Zurich line, such as «welche» for «weli». Heidi then asks a second time instead of showing the line as clean.",
      items: [
        "Translations keep the meaning exact: no dialect word that only sounds similar.",
        "A suggestion that merely repeats the translation is no longer shown.",
        "If a single Standard German word survives the second try and Heidi knows its Zurich word, she puts it in herself and checks the line again.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "feature",
      title: "Translate or talk, one tap apart — and pick the model yourself",
      summary:
        "The chat now has two pills inside the message box: Translate and Talk. On Translate, Heidi carries exactly your text into Zurich German and does not answer it. The model can now be seen and picked from the small chat window too.",
      items: [
        "Translate: Heidi translates the whole text, whatever it is about, and never declines it for its topic.",
        "Under an answer when you only wanted a translation: «Just translate» sends the same line again as a translation.",
        "The model button names the model that answers. In the model sheet you pick one of the free models; it is asked first.",
        "New page «Models»: what each model actually did here — answers, clean dialect on the first try, speed.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "feature",
      title: "Pay in francs, see the models, a daily limit with a way on",
      summary:
        "A pass can now also be paid in Swiss francs, by card or TWINT on a payment page run by Stripe. It is switched on once Heidi has a Stripe account. In the chat the model is now visible and changeable for everyone.",
      items: [
        "Pass page: one card per pass, with a price and a button for each way of paying that is on, francs first. Only buying is a filled button now.",
        "Fixed: when an invoice could not be made, a technical message («fetch failed») appeared under the button. Now it only says that it did not work.",
        "Chat: a «Model» button at the top for everyone, not only once a key is connected. The sheet shows which free models answer without a key.",
        "Without a pass and without an own key there are 100 questions a day. When they are used up the chat says so and links the pass; with an own key there is no daily limit.",
      ],
    },
    {
      date: "2026-11-26",
      tag: "feature",
      title:
        "Pass codes: a pass without Bitcoin, for teams and organizations too",
      summary:
        "A pass can now start from a code. Whoever runs Heidi issues one code per person, for example to an organization that paid for its people, and each person redeems theirs on the pass page. The page takes a code whether or not passes are sold for Bitcoin.",
      items: [
        "Pass page: a field for a pass code. A code is redeemed once and adds its days to the end of a running pass.",
        "For organizations: a card that says how a team gets passes, with a button that writes to us. No price is printed; none is set for organizations.",
        "Fixed: a pass tripled how much you can ask only in the chat without saved conversations. In saved conversations, where a pass holder writes, the open limit applied. It is now three times as much in both places.",
        "Heidi can answer pass holders with a stronger language model. None is switched on yet; the pass page says so only once one is.",
      ],
    },
    {
      date: "2026-11-25",
      tag: "feature",
      title:
        "A calmer design, exercises that stay fresh, speaking tasks, and meanings in your own language",
      summary:
        "One day, several releases. The header, the menu, the footer and the personal page were redrawn; a practice round brings new questions for as long as there are any, and you set how hard they are; a spoken take can answer a task and be heard again; and a meaning can be shown in the language you read the site in.",
      items: [
        "Design: the home page opens with a picture, one button and the chat as a card; a returning learner sees one greeting card. Dark mode is softer. On a phone the header is the name, the account and one menu; language and light/dark are in the menu.",
        "Navigation: the menu lists what a learner uses, with a line saying what is behind each page. Everything about the project is one entry. The footer has the same groups.",
        "Listening: a lesson is one clip, asked in one fixed order, with questions that cannot be answered by matching words. Where the text of a dialect recording was written by a machine, there is one question only, about the whole.",
        "Speaking: tasks from the lines of the situations you would say yourself. You can hear your own take again, with your pauses drawn on the bar. Heidi says whether the meaning got across (yes, partly, no) and names one next step; \u201cAgain, shorter\u201d gives less time for the same thing. A take stops by itself after two minutes. There is still no mark for pronunciation.",
        "Fixed in speaking: a Standard German sentence in the Standard German mode was corrected as dialect (\u201cnicht\u201d was to become \u201cnöd\u201d).",
        "Practice: half of every round is new while the chosen scope has anything new. A question answered and not yet due is not asked again. You set the difficulty of new questions yourself (easier, just right, harder); it also moves by itself after a run of right answers or repeated misses, and says so in one line. Five named ways to practice. The end of a round names what was new, one thing to take away and what comes back tomorrow.",
        "Meanings: under \u201cHow good is your German?\u201d you choose whether a meaning is shown in German, in German and your language, or in your language only. In English, Russian, French and Italian they exist for all 253 words, all 411 lines of the situations and the 459 texts of the questions. They are machine drafts no person has checked yet, and the data says so. There are none in Romansh: nobody here can vouch for them.",
        "New: the page \u201cLanguages of Switzerland\u201d. One language is available, the others are planned, without a date. Whoever wants to be told leaves an address, a language and, if they like, a region; no confirmation mail is sent.",
        "Address: Heidi says the informal you in every interface language, now also in French, Italian, Romansh and Russian. Whatever teaches the polite form (\u201cHänd Sie …?\u201d) stays as it is.",
        "Fixed: a chat answer named the language model underneath it. The warm-up reported an error in the browser on every visit. A word card explained \u201cisch gsi\u201d as \u201cich bin gewesen\u201d. The page \u201cPay Heidi\u201d showed a pay button although no pass is sold.",
      ],
    },
    {
      date: "2026-11-15",
      tag: "improvement",
      title: "A microphone on group names, topics and rounds too",
      summary:
        "Naming a group, proposing a topic (title and one line) or opening a speaking round can now be spoken instead of typed: the microphone sits beside the text, and Heidi's transcription writes what was said into the field. Enter still sends the form, but never mid-recording.",
    },
    {
      date: "2026-11-10",
      tag: "fix",
      title:
        "Shared links show a picture, and every page names its own address",
      summary:
        "Pasting a Heidi link into a chat gave a preview with no image. Every page now carries the preview image with a full address, including the not-found page, which used to emit it against localhost.",
      items: [
        "/en/practice declared /en as its canonical address, and the language links (hreflang) of every page pointed at the home pages. Each page now names itself, in all seven languages.",
        "/favicon.ico and /apple-touch-icon.png answered 404; both exist now, drawn from the same mark as the existing icon.",
        "New: the page «Pay Heidi», one button that opens Heidi's public page on OrangeCat, where you pay Heidi directly in Bitcoin. The page also says what does not work yet: a pass is not granted automatically after a payment.",
      ],
    },
    {
      date: "2026-11-10",
      tag: "improvement",
      title:
        "Email, rebuilt — deleting an account really deletes — and a reminder you switch on yourself",
      summary:
        "Heidi's emails — confirming your address, the sign-in link, the password reset — are now designed, with dark mode and in your language. There is also a reminder that stays off until you switch it on: one email in the evening, at most every two days, only from five due questions, and none after three that go unanswered. Unsubscribing takes one tap.",
      items: [
        "After signing up, Heidi asks once whether your progress should come to every device.",
        "Deleting your account now deletes your progress, conversations, group memberships and settings too — not only the login.",
        "A wrong or old link no longer ends in a blank «404»: it answers in your language with a way back to the start.",
        "Your situations come along: a second device does not ask again.",
        "The confirmation email says the account already works and what confirming is for.",
        "The chat names the model, not its technical id.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "improvement",
      title: "Practice, played through end to end — and fixed where it caught",
      summary:
        "We did every kind of exercise ourselves, start to finish. «Which word is missing?» now says to give the answer aloud or in your head; «Why?» explains each word by how you get there from German — almost the same, by a sound rule, or not at all.",
      items: [
        "Match grids can no longer be solved by the shape of the words, and no meaning appears twice.",
        "A sentence built wrong reads as one sentence, with the misplaced words marked.",
        "Writing «nid» tells you it is understood, and that here people say «nöd».",
        "The finish screen lists missed words in Zurich German and in German.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title: "Dialect podcasts now have questions",
      summary:
        "An episode in Zurich German with no publisher transcript used to play without questions. Now the opening minutes come in Standard German, automatic and by meaning — explicitly not the dialect as it sounds — with comprehension questions about the content.",
      items: [
        "A show followed through its feed or a podcast app is recognized by its name at the same publisher.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title: "Every exercise knows its level — and you see what sticks",
      summary:
        "Every question knows how far its Zurich German is from German: like German, by a sound rule (Chind, chaufe), or quite different (nöd, öppis, and false friends like Estrich). You start mostly on the first level; once it holds, the sittings move up.",
      items: [
        "«What sticks» on your page counts your answers by what was tested — understanding, words, sound rules, verb forms, articles, saying it yourself — and by level. Counts, not a score.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title: "Practice, rebuilt: see at once whether you were right",
      summary:
        "The answer you tap fills with ink and a tick, or takes a red outline and a cross, and the right one is then outlined — in Heidi's own two colors. Right moves on by itself after a beat; wrong stays with its explanation.",
      items: [
        "Never the same sitting twice: questions equally due come in a random order, and options, word banks and matching boards are laid out afresh each time. What is due and what is weak still come first.",
        "New: «Build the sentence» — the words of a sentence you say, shuffled with one that does not belong — and «True or not?», a heard line with a meaning beside it, answered in one tap.",
        "Recognize first, then produce: a line comes to be recognized; once it is, it comes back to be built or translated.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "feature",
      title:
        "Heidi asks what you need Swiss German for — and practices exactly that",
      summary:
        "A new learner picks the situations they really face: the doctor's surgery, the Kindsgi, the lunch table at work. Every «Practice» button then draws from those first.",
      items: [
        "The end of a sitting is a moment: the check draws itself and the day just earned lands in the week's goal. Still no score.",
        "The home page is a third shorter on a phone. Somebody who has practiced before is welcomed back with their next step.",
        "Read-aloud works on devices with no German voice: the server reads the line with a German voice, labeled as one.",
        "«Sign in to keep it» keeps the conversation without asking twice. And the typeface is the same on every device.",
      ],
    },
    {
      date: "2026-11-09",
      tag: "fix",
      title:
        "Your email address no longer appears anywhere other people can see",
      summary:
        "Anyone who signed up without a display name — nearly everyone, since sign-up does not ask for one — appeared under their email address: on a speaking topic they proposed, a round, a study group. The topics board is readable signed out. Now it shows your display name or a short handle such as «#4F2A», and stored addresses were replaced.",
      items: [
        "Choose a display name under «Account».",
        "Account emails (confirm your address, sign-in link, reset your password) arrive in the language of the page you were on, instead of always in English.",
        "Sign-in is in every header now, including pages that could previously be served without it; on a phone the floating «Practice | Ask Heidi» no longer sits on the sign-in form's buttons.",
        "Channels and podcasts: a feed can only make the server fetch public addresses, one broken feed no longer stops the hourly refresh for everyone else, and a pasted transcript never replaces the publisher's.",
      ],
    },
    {
      date: "2026-10-27",
      tag: "improvement",
      title: "The chat is the fleet's chat app",
      summary:
        "«/chat» is now the same chat app as Loki's and OrangeCat's (chatkit's `ChatApp`): your conversations sit in a drawer on a phone and beside the chat on a wide screen, with a search box and «Today / Yesterday / Earlier».",
      items: [
        "New: a temporary conversation that is written nowhere; a message you write while Heidi is answering waits above the box and goes when she is done; and the conversation you had open comes back after a reload.",
        "Signed out, the list stays in this browser and nothing reaches the database. A conversation from the Heidi box or the floating window comes along; an older one is offered, not put back. «Delete everything» in the settings reaches every conversation in the list.",
        "Stop still throws away the half answer — it had not been checked for Zurich forms — and a failure still says why. The buttons under an answer («Shorter», «Word by word») and «What does it mean?» on a selected word now put their sentence in the box instead of sending it at once.",
        "Later the same day, with chatkit 0.19: the buttons under an answer and «What does it mean?» send in one tap again. Each failure keeps its own sentence, even with two in one conversation; Retry sends the pictures again; and signed out, the line saying the conversations are only in this browser sits above the list of conversations, with sign-in beside it.",
      ],
    },
    {
      date: "2026-10-23",
      tag: "improvement",
      title:
        "Heidi opens on an empty conversation — the last one is a row away",
      summary:
        "Nearly everyone who opens Heidi has something new to ask: a message that just arrived, a word from the lunch table. Until now you landed in last week's conversation and had to find the way out. Now an empty conversation opens with the box ready, and the last one sits above it as a single row, one tap away.",
      items: [
        "A conversation you were in less than half an hour ago stays as it was: ask something, read on a grammar page, come back — the same conversation. Anything older is offered, not put back; it is not deleted either. Signed in, it is your most recent saved conversation.",
        "The same on the Heidi box on the home page, the floating «Ask Heidi» and `/chat` — all three now follow one rule, and the floating window shows the same examples as the chat instead of questions of its own.",
        "The heading of an empty conversation now asks what you want to understand or say, instead of repeating «Ask Heidi» under a button that already said it. The icons at the top of the floating window (new conversation, full screen, close) are now 44 pixels.",
        "Talking to Heidi now has one name: the header, the home page and the floating button all say «Ask Heidi» (the header and home page said «Quick chat» for the same thing). On a phone the floating button slides away as you scroll down and comes back when you scroll up, at the top and at the end of the page — it no longer covers the lines you are reading.",
        "An empty box has a «Paste» button: most first messages are a line someone else wrote and you just copied. One tap fills the box (nothing is sent); the clipboard is read only when you tap, and where the browser does not allow that the button is not drawn at all.",
        "The first screens for someone who comes back: on «My area» a learner who has already practiced no longer gets the warm-up as a second dark button above «Practice now» (it is a quiet line; newcomers still see the card), and the empty «Continue» heading over «No conversations yet» is gone. On «Exercises» the note about where your answers are kept now sits under the start button — «Let's go» is on a phone's first screen instead of below it.",
        "Uneven choice buttons are now equal cells: in Settings, language and appearance were buttons as wide as their words, three to a row with one left over; now an even grid. The footer's language list got half a column on a phone and broke «Schwiizerdütsch» and «Rumantsch» in the middle of the word; it now has the full width.",
        "On «The most important words» the button that starts learning the next ten words is on a phone's first screen — above the ten words instead of ten rows below them (on a wide screen it stays under the list).",
      ],
    },
    {
      date: "2026-10-22",
      tag: "feature",
      title: "Your channels: watch YouTube, understand it, be asked about it",
      summary:
        "Under «Your channels» you follow YouTube channels you watch anyway — by link, video link or @name, or from the register under «Listen». Heidi reads the channels hourly, shows what is new since your last visit, and tells your phone when you turn notifications on. Every video then comes with questions: one before the first listen, three to five after it, every wrong answer with the moment it was said.",
      items: [
        "The transcript is the platform's captions — and it always says whether they are the publisher's, automatic («often wrong on dialect») or pasted by hand. When YouTube refuses a server the transcript, the screen shows the three steps to copy it from YouTube's own transcript panel.",
        "The model writes the questions once per video from the transcript; each is checked against the transcript before anyone sees it, and everyone following the channel gets the same ones. No grade: a count with its denominator, and the parts to replay.",
        "Podcasts belong: a podcast's feed is read like a channel's, the publisher's page or an Apple Podcasts link leads to it, and every podcast and YouTube channel under «Listen» has a «Follow» button. An episode plays in the browser's own player, with back five seconds and 0.75×. Where the publisher gives no transcript, Heidi listens to the first minutes herself — labeled as automatic, and never on dialect, where recognition would translate rather than transcribe.",
        "Fixed, found on the signed-in walkthrough: every signed-in page drew the signed-out state — the accounts package gave pages the user without the id they key on, and API routes the user with it. So the dashboard and «Your channels» asked you to sign in while following itself worked. One reader for both (accountkit 0.5.2).",
        "Following rings for the next video, never the last fifteen, and nothing here nags you to practice. What you answered stays in your browser; the server holds only which channels you follow — readable under «Privacy».",
      ],
    },
    {
      date: "2026-10-15",
      tag: "feature",
      title: "A Heidi account, without OrangeCat",
      summary:
        "Saving conversations or joining a group no longer needs an OrangeCat account: an email address and a password are enough, and a passkey and two-step sign-in can be added. «Continue with OrangeCat» stays as one button among several.",
      items: [
        "Anyone who signed in with OrangeCat before signs in the same way and finds their groups, conversations and progress as they were. Everyone has to sign in once more.",
        "The sign-in, sign-up and account pages are the same as in the other fleet products, in Heidi's languages.",
      ],
    },
    {
      date: "2026-10-12",
      tag: "improvement",
      title: "The word search forgives a slip",
      summary:
        "In the vocabulary, «schwöchter» now finds «Schwöschter», «gipfleli» «Gipfeli» and «kartofel» «Härdöpfel»: one wrong, missing, doubled or swapped letter no longer loses the word. The best match comes first, and what matched is marked.",
      items: [
        "How Zurich German is written does not count as a mistake: «schribe» finds «schriibe», «Hus» «Huus», «spiele» «spile» — with a slip on top as well. That used to find the word a quarter of the time; now it is nine in ten.",
        "Measured on every single slip of every word in the list, about 9,700: nine times in ten the word meant is first, 97 in a hundred it is in the top three. Short words like «gäll» are the exception — at three letters, one slip is already another word.",
      ],
    },
    {
      date: "2026-10-09",
      tag: "feature",
      title: "Replies in one tap",
      summary:
        "When Heidi asks you something back, or the next step is obvious, two to four replies appear under the latest answer — in your language, and one tap sends it exactly as if you had typed it.",
      items: [
        "They appear under the newest answer only, never while Heidi is still writing; in Zurich German they face the same gate as Heidi's explanation.",
        "One row instead of three: the replies first, then «What now?» and «Learn from this», with nothing offered twice and at most five buttons. The grammar link keeps its place even when the replies fill the row.",
      ],
    },
    {
      date: "2026-10-09",
      tag: "feature",
      title: "A scene for one word: the Bünzli",
      summary:
        "Under «Alltag i Züri» there is now «Dealing with a Bünzli»: fifteen lines you hear — the rule, the «we have always done it this way», the warning, and what people say about a Bünzli — and seven that end the exchange instead of starting it.",
      items: [
        "Every line passes the Zurich gate; nobody who speaks Zurich German has read it yet, and the page says so.",
        "«Bünzli» is in the vocabulary as casual slang, with its register: warm about a third party, an insult to someone's face.",
      ],
    },
    {
      date: "2026-10-08",
      tag: "feature",
      title: "The investor page leads into Heidi's investor room on OrangeCat",
      summary:
        "The password now opens Heidi's investor room on OrangeCat, where each investor can also be given a link of their own.",
      items: [
        "The text and the numbers are still written in investors.ts, where tests check them; the room is filled from it.",
      ],
    },
    {
      date: "2026-10-07",
      tag: "feature",
      title: "The home page says what Heidi is for",
      summary:
        "Below the chat there is now «What Heidi solves»: concrete moments, one person's first, then a city's — each with what Heidi does about it today and a link to the page that does it.",
      items: [
        "For you: the group chat in dialect, the lunch table, the kindergarten, the doctor's, the Gemeinde, and the no that does not sound like no.",
        "For everyone: the conversation that switches to Standard German, care homes, workplaces, media nobody labels as dialect or Standard German, and learners who cannot check what they are taught.",
        "Every link lands on a page that exists; a test holds that, in all seven languages.",
      ],
    },
    {
      date: "2026-10-06",
      tag: "fix",
      title:
        "Heidi's Zurich German is now checked end to end — and written again when it fails",
      summary:
        "In real conversations Heidi wrote Standard German explanations on the Swiss German site, offered «jetzt weiß mir» as a line to send, and let «wo mir grad stöh» through. Fixed.",
      items: [
        "On the Swiss German site the explanation is now checked too, not only the line to send.",
        "When an answer fails, Heidi asks once more — naming the refused forms — and keeps the cleaner answer.",
        "A refused line is no longer shown under \u201cyou can send this\u201d and has no Copy button.",
        "The check now knows «stöh» and «göh» (Bern's plurals; Zurich says stönd, gönd) and double articles such as «d'Le Bilan».",
        "The model named under an answer is the one that actually answered — not the first in the list.",
        "Words from your own question are no longer handed back as vocabulary.",
        "Heidi asks Gemini first for Zurich German: compared on Heidi's own prompts, the previous first model misspelled the dialect's own name and mixed up who was asking whom.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "Dictation works again in Swiss German and Romansh",
      summary:
        "On the Swiss German and Romansh pages the microphone said dictation did not work in this browser. The transcription model has no code for those languages and refused every recording. It now hears Swiss German as German and detects anything else by itself.",
      items: [],
    },
    {
      date: "2026-10-01",
      tag: "improvement",
      title:
        "Heidi right on the home page — and a microphone that listens at once",
      summary:
        "The home page now has Heidi in its second column: tap an example or type, and one press takes it full screen — the same conversation.",
      items: [
        "The microphone sends the recording straight to transcription instead of trying the browser's recognizer first. The silent seconds in which a press did nothing are gone.",
        "Fixed: a screenshot went unanswered whenever the one free model for pictures was busy. A second free model now reads them too.",
        "Screenshots are shrunk to 1024 pixels in the browser before they are uploaded — the full phone screenshot never leaves the device.",
        "“Again” after a failure sends the picture again, not just the text.",
        "On a phone, Heidi sits right under the headline.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "feature",
      title: "Practice asks: \u201cisch\u201d or \u201ch\u00e4t\u201d?",
      summary:
        "A new kind of question: four verbs, each with the right auxiliary for its past, \u201cer [isch | h\u00e4t] gange\u201d. With a grammar topic, \u201cisch gange, h\u00e4t gmacht\u201d.",
      items: [
        "The trap: sitting and standing take \u201csi\u201d (\u201cIch bi ghocket\u201d), where German in Germany says \u201chat gesessen\u201d.",
        "Every board mixes both auxiliaries, and after checking each verb shows the right one.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "feature",
      title: "Every verb with its forms, and a topic for the modal verbs",
      summary:
        "Only 4 of 48 verbs had forms. Now 87 verbs show a table: ich, du, er, one plural form for mir, ihr and si, and the past with its auxiliary (\u201cisch gange\u201d, \u201ch\u00e4t gmacht\u201d), each beside the German form.",
      items: [
        "35 new verbs, among them fahre, wohne, wele, w\u00e4rde, iistiige and ch\u00fcndige.",
        "New grammar topic \u201ccha, mues, wott\u201d on the modal verbs, with its own test.",
        "Form questions: 348 instead of 13. Every form is checked against Zurich forms.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "Pages that say what is true today",
      summary:
        "Several pages described Heidi as it was a week ago. They have been recounted and corrected.",
      items: [
        "Investors: recounted on 1 October (156 merged pull requests, not 119; 1047 tests in 130 files, not 842 in 103; 2482 practice questions, not 1876; 261 words, not 226). Streaks, the weekly goal, Teams, certificates and sync now sit under built, not next.",
        "White paper: 2,482 practice questions in both languages (the English said 1,761, the German 1876), 261 words, 20 grammar topics. The register of claims we do not make lives in the tests, not on the roadmap.",
        "For organizations: the care scenes hold 120 lines, not \u201caround sixty\u201d. Contribute: all 390 lines, not \u201ca hundred and forty\u201d.",
        "Settings, My space and About say what an account does today, and that saved words follow you to other devices once sync is on. \u201cOn this device only\u201d showed even when that was not true.",
        "The own-key sheet said reading pictures was not included. It is free.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "The dialect check now catches Standard German",
      summary:
        "The check only knew other dialects' forms and let plain Standard German through: \u201cIch habe heute keine Zeit\u201d passed. It now recognizes about 100 Standard German words that never occur in Zurich German, plus the \u201c-ung\u201d ending.",
      items: [
        "For example \u201ch\u00f6ren\u201d for \u201cgh\u00f6re\u201d, \u201cnicht\u201d for \u201cn\u00f6d\u201d, \u201c\u00dcbung\u201d for \u201c\u00dcebig\u201d, \u201cwenn\u201d for \u201cw\u00e4nn\u201d. Each finding names the Zurich form.",
        "It found mistakes on the site itself, now fixed: \u201cSit w\u00e4nn h\u00e4nd Sie das?\u201d, \u201cBis morn d\u00e4nn\u201d, \u201cdr\u00fc\u00fc\u201d, \u201cvill\u201d, \u201cn\u00f6i\u201d.",
        "Words that are also Zurich German stay allowed: \u201cwill\u201d (because), \u201cgern\u201d, \u201cAchtung\u201d, \u201cEntschuldigung\u201d.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "improvement",
      title: "Every word has an example sentence",
      summary:
        "121 of the 226 words in the vocabulary opened without a single sentence. Each now has a short one written for Heidi, with its translation, checked for Zurich forms.",
      items: [
        "The false friends get sentences that rule out the misleading reading: \u201cMir m\u00fcend springe, s Tram chunt\u201d means running, not jumping.",
        "The sentences feed practice too: 2,028 questions instead of 1,876, including 119 new translations.",
      ],
    },
    {
      date: "2026-10-01",
      tag: "fix",
      title: "\u201cLearn these 10 words\u201d asks all ten",
      summary:
        "The session had eight seats, shared out by question type, so two of the ten words never came up. Each named word now gets a seat first, and the session grows as long as it needs to.",
      items: [],
    },
    {
      date: "2026-10-01",
      tag: "improvement",
      title: "The vocabulary page says what to learn next",
      summary:
        "The page used to print all 226 words, each with up to seventeen scene links, and never said which word mattered or whether you knew it. It now opens with the ten words that pay off most and one button to practice exactly those.",
      items: [
        "The order is measured: words you hear most in the scenes and cannot work out from German come first; words that sound almost like German go last; false friends lead among equals.",
        "Every word shows whether it is new, being learned or known, read from your practice answers and your kept words.",
        "Rows open on demand, with an example sentence, forms, the scenes it comes up in, \u201cPractise just this word\u201d and \u201cShow it in a sentence\u201d. Search ignores accents and spelling: hardopfel finds H\u00e4rd\u00f6pfel.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "improvement",
      title: "Tests for 17 of the 19 grammar topics",
      summary:
        "Until now only \u201cNo simple past\u201d had a test; every other topic had too few markable questions. With 107 new questions, and the article and clock questions now counted under their topic, 17 of 19 topics can be tested.",
      items: [
        "New \u201cWhich sentence says exactly this?\u201d questions on the subjunctive (hett, w\u00e4r, w\u00fcrd), short pronouns (en, em, ere), participles, verb order (ha n\u00f6d ch\u00f6nne cho), direction words (ine, use, ufe, abe), articles before names, \u201cwo\u201d clauses, possession (em Peter sis), the imperative and the indefinite article. Every wrong answer is correct Zurich German that says something else.",
        "\u201cWhich article?\u201d knows eight more nouns whose Zurich article differs from the German one: d Glace, s G\u00fcetzi, s R\u00fcebli, s Trottoir, de Anke, de H\u00e4rd\u00f6pfel, d Stange, s Zvieri.",
        "Modal particles (halt, g\u00e4ll) and diminutives (-li) have no test yet: what they change is mostly nuance, and only what changes the meaning is marked.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Ask Heidi why, and no more questions that need no Zurich German",
      summary:
        "Under each answer in practice and the warm-up there is now \u201cAsk Heidi why\u201d: the question, the right answer and yours go to Heidi, and the chat opens over the exercise.",
      items: [
        "When writing, a word typed as a different form is named next to Heidi\u2019s (\u201cschlof \u2013 schlaft\u201d). Other spellings are still never named. \u201cD'Chatz\u201d counts as two words, so \u201cChatz\u201d is no longer reported missing.",
        "\u201cWhich article?\u201d is asked only where the Zurich article differs from the German one (s Tram, s Billett, s Grosi, s S\u00e4ckli, d Chilbi). For \u201cs \u00c4sse\u201d it was enough to know \u201cdas Essen\u201d.",
        "A kept word came back with the sentence it was kept from, even when that was your English request. Its sentence now always contains it, also for words kept before.",
        "In dark mode the floating \u201c\u00dcben | Heidi fragen\u201d button and the avatar were white, and a white haze lay behind dialogs and open menus. Both stay dark now.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Menus visible over the chat, \u201cMein Bereich\u201d tidied",
      summary:
        "On the chat page the header's menus (Learn, Practice, About Heidi) opened out of sight: below the bottom of the screen and behind the conversation list, on a computer, in light and dark. They are always on top now. The language switcher sits left of the account.",
      items: [
        "Every expandable element on the site is now opened automatically on every change and checked for being visible and on top, on a computer and a phone, in light and dark.",
        "\u201cMein Bereich\u201d starts with \u201cToday\u201d: your streak, how many questions and words are due, \u201cPractise now\u201d and \u201cChat with Heidi\u201d, with the weekly goal underneath.",
        "What you are working on and what you can already do appear once there is something to show. Before, they were six empty boxes saying \u201cnothing yet\u201d.",
        "Your words are one section; conversations and groups sit side by side on a computer. The jump strip on the left and the second chat button at the end are gone.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "No two-question tests, no questions that need no Zurich German",
      summary:
        "A test on \u201cBsitz andersume\u201d had two questions, whatever time you chose: the topic has only two questions that can be marked. A test is now offered only with at least ten; below that you practice.",
      items: [
        "For \u201cAnnas Schwester kommt auch noch\u201d the wrong answers named another person, dropped the sister or said \u201cn\u00f6d\u201d, so comparing the German found the right one. Now every answer has Anna and her sister, and only \u201cde Anna ihri\u201d says who comes.",
        "The same for \u201cHerrn Meiers Zimmer\u201d and the two \u201cwo\u201d questions, whose wrong answers now read \u201cwo\u201d as \u201cwhere\u201d.",
        "The explanation for possession no longer talks about \u201cwo\u201d relative clauses; that has its own explanation now.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Questions come back before you forget them",
      summary:
        "Every question now has its own date to return: tomorrow after a first right answer, then after 3, 7, 16 and 35 days, and tomorrow again after a miss. A sitting starts with the questions that are due, then brings new ones.",
      items: [
        "Before, a question answered right once never came back on purpose; only your saved words had a schedule.",
        "The practice page says how many questions are due today, and the end of a sitting how many come back tomorrow.",
        "Practice and the warm-up count; the test does not. Only the first answer in a sitting counts.",
        "Stored in the browser, listed on the privacy page, deletable in the settings, and synced with your other devices when sync is on.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "No two-question tests, no questions that need no Zurich German",
      summary:
        "A test on \u201cBsitz andersume\u201d had two questions, whatever time you chose: the topic has only two questions that can be marked. A test is now offered only with at least ten; below that you practice.",
      items: [
        "For \u201cAnnas Schwester kommt auch noch\u201d the wrong answers named another person, dropped the sister or said \u201cn\u00f6d\u201d, so comparing the German found the right one. Now every answer has Anna and her sister, and only \u201cde Anna ihri\u201d says who comes.",
        "The same for \u201cHerrn Meiers Zimmer\u201d and the two \u201cwo\u201d questions, whose wrong answers now read \u201cwo\u201d as \u201cwhere\u201d.",
        "The explanation for possession no longer talks about \u201cwo\u201d relative clauses; that has its own explanation now.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Practice in one tap, from any page",
      summary:
        "Bottom right, next to \u201cHeidi fragen\u201d, there is now \u201c\u00dcben\u201d. One tap opens practice for the page you are on: on \u201cAt the doctor\u201d the sentences and words of that situation, on a grammar topic that topic, anywhere else everything mixed. Closing takes you back to the same page, at the same place.",
      items: [
        "It used to take four steps: scroll to the button under the situation, tap, scroll again on the practice page and tap \u201cLosgehen\u201d.",
        "What and how you practice is changed inside the exercise: tap its name at the top. Cards, writing, the test or everything mixed, without leaving it.",
        "A situation now also asks the words said in it, not only its sentences.",
        "Every \u201cpractise\u201d link (grammar, situations, vocabulary, review, home page) opens the exercise directly instead of the practice page first.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Exercises get their own screen, like an app",
      summary:
        "Practice, the test and the warm-up no longer run as a box in the middle of a page. \u201cLosgehen\u201d opens a screen with only the exercise: a close button and a progress bar on top, the question in the middle, and the answer buttons in a bar at the bottom where your thumb is. No header, no footer, and nothing above the question that could push it around.",
      items: [
        "Close it half way and your place is kept: opening the same sitting within 12 hours carries on where you stopped, and the button on the practice page says so. Stored only in the browser.",
        "The practice page is now where you choose what to practice; the warm-up page explains the warm-up and starts it. Links from grammar topics, situations and word groups open the same sittings as before.",
        "The test\u2019s clock sits in the top bar. On a computer the screen is the same, centred, with the buttons along the bottom.",
        "Fixed: \u201cGewusst\u201d on a card skipped the next question. The card reported its answer twice, so it was counted twice and the sitting jumped two places. One tap is one answer now.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "On a phone, the page no longer jumps when you answer",
      summary:
        "After every answer the next question landed somewhere else on the screen, and you had to scroll back. Above the question, the streak and \u201cWhat to work on\u201d grew with each answer, and an iPhone then pushes the whole page. Now an exercise on a phone runs full screen, like an app, and every new question starts at the top.",
      items: [
        "Practice, the test, the warm-up and the chat on the home page open across the whole screen on a phone. \u201cMinimise\u201d puts them back into the page without losing answers or the conversation; \u201cContinue full screen\u201d opens them again.",
        "In the chat, the message box sits at the bottom of the screen. A saved conversation opens when you write, not as soon as the home page loads.",
        "On a computer everything stays in the page. When a new question starts above what is visible, the page scrolls to it.",
        "The language switcher shows \u201cCH\u201d for Swiss German instead of \u201cGSW\u201d. \u201cGSW\u201d is the language code from the address and looked like a mistake in the page header.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "feature",
      title: "Warm-up: how much Zurich German do you already understand?",
      summary:
        "Eight Zurich lines in two minutes, with no grade and no level. Afterwards you see which situations you already follow and where starting pays off.",
      items: [
        "The lines get harder while you keep up and easier after a miss. After each answer you see the word the line turns on.",
        "Your answers feed your practice: the first session starts where the warm-up found the gaps.",
        "If you also get the between-the-lines questions, you are offered the site in Swiss German. A no is not asked again.",
        "Offered on the home page, on your dashboard (until you have done it) and on the practice page. Stored only in your browser.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "fix",
      title: "Heidi answers what you wrote last",
      summary:
        "After three answers about «Le Bilan», someone asked «Pire» — and got a fourth sentence about «Le Bilan», twice. The chat handed the model the whole conversation as one list, without saying which message was the question. The new message now stands on its own, and a single word is taken as a question about that word.",
      items: [
        "Tested against the real model: before, «Pire» got another «Le Bilan» sentence in 4 of 6 runs; after, in none.",
        "Heidi now remembers the sentence she wrote, not only her explanation of it — «Shorter» still means the last answer.",
        "The model sees the last 20 messages, saved conversations included; there it used to get the whole conversation however long.",
        "«New conversation» sits right above the chat on a phone instead of only in the side menu, and in the floating chat it is an icon beside expand and close instead of a link that wrapped.",
        "Fixed: with the phone keyboard open, the top of the chat — and «New conversation» in it — slid off the screen. The chat now fits the part of the screen you can see.",
        "Fixed: signed in, «Chat» in the menu showed the conversation you had just left, and the next message went into it. «Chat» now opens an empty conversation.",
      ],
    },
    {
      date: "2026-09-30",
      tag: "improvement",
      title: "Swiss German, all the way through",
      summary:
        "Schwiizerdütsch now comes first in the language menu. Reading the site in Swiss German gets you Heidi's explanations in Züridütsch in saved conversations too. They used to keep the language they were started in.",
      items: [
        "The language menu, the footer and settings list languages in one order: the dialect first, then the four national languages, then English and Russian.",
        "A conversation follows the language of the page you write from, not the one it began in.",
        "Suggestion labels («Wärmer», «Chürzer») and the tone come from the dictionary instead of appearing as the model's English («warmer», «shorter», «bridge»).",
        "The translation under a suggestion is in your language, and a Swiss German reader gets none under a dialect line. Tested against the real model: English translations in 2 of 2 answers that carried translations before, in none of 4 after.",
        "Signed in, your chosen language follows you to every device: after signing in, the page opens in the language you last picked. German stays the default for everyone else.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "feature",
      title: "Five new kinds of question — and a reason after every answer",
      summary:
        "Practice now also asks what somebody means, which reply fits, which sentence says exactly the German, what time or price was said, and what a word means in its sentence. The pool grew from 1,451 questions to 1,793, the objectively marked ones from 246 to 588.",
      items: [
        '"Which reply fits?" — 40 questions from the situations: «Zäme oder separat?» wants one of two words back, «Sit wenn …?» wants a «sit», not a «für».',
        '"What is meant?" — 34 heard lines with four readings, among them the polite refusals («Mer luegt dänn») and the traps «mag» and «hei».',
        '"Which sentence says exactly this?" — 25 questions where every wrong answer is correct Zurich German that says something else: we instead of they, going instead of coming, over instead of now.',
        "Times and prices — 30 questions: «halbi drüü», «Viertel ab achti», «drüü Franke zwänzg».",
        '"What does the word mean here?" — 213 words in their own sentence; for false friends like «schmöcke» or «Eschtrich», the tempting wrong meaning is one of the options.',
        "After each of these: the word the answer turned on, and one sentence on why — in all seven languages.",
        "Fixed: a mixed session over everything drew question types in alphabetical order, and with more types than seats, writing in Zurich German was never asked at all. Now the type asked least recently goes first.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "A home page you can read in a minute",
      summary:
        "The home page now says what Heidi is in two columns — with a cow in front of the Alps beside it — and leads in through three steps: situations, practice, chat.",
      items: [
        "Nearly half the text: about 250 words instead of 440.",
        "The example reads like a real message from the lunch table: «Geschter im Kauz gsi — mega geil! 😍 Chunnsch s nächscht Mal au?»",
        "The menu opens on a click, shows every page with one line about it, and closes with Escape or a click outside.",
        "On a phone the menu opens as a full page, with large tiles and the chat at the top.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "More grammar, more words — and a real rule for the -li",
      summary:
        'Seven new grammar topics, 62 new words, and the -li topic now says how the form is built instead of that it "often means nothing small".',
      items: [
        "New: hett, wär, chönnt (the subjunctive) · en, em, ere (pronouns that look like articles) · gsi, gha, cho (participles without ge-) · chönne cho (the final verbs the other way round) · ine, use, ufe, abe · de Peter, d Anna (the article before a name) · am vieri, halbi drüü (telling the time).",
        "The -li topic states the rule: umlaut where possible, always neuter (d Chatz → s Chätzli), plural unchanged — and that Rüebli, Gipfeli, Weggli, Müesli and Meitli are simply the ordinary words.",
        "The vocabulary grows from 164 to 226 entries, mostly short words and verbs (ämel, worum, eso, dusse, lah, lauffe, aalege), plus hebe and rüere, which mean something else in German.",
        "Every new example passes the same Zurich check as the rest; practice now has 1451 questions instead of 1233.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "The strongest model your key can use",
      summary:
        "Bring your own API key: paste it, Heidi checks it at once and lists the models it can reach, with the strongest preselected.",
      items: [
        "Ten providers instead of five, now including Anthropic, Google Gemini, Mistral, xAI and Cerebras.",
        "The check no longer costs anything: Heidi asks the provider which models the key can use instead of paying for a test request.",
        "When it fails, you see what the provider says — an empty balance, for instance. «Could not be reached» is not «wrong key».",
        "The key stays only in your browser, as before.",
      ],
    },
    {
      date: "2026-09-26",
      tag: "improvement",
      title: "The dialects, documented from the literature",
      summary:
        "Every dialect page now shows forms that identify the region — each with its source — and links the region’s grammars and dictionaries.",
      items: [
        "Newly recognized: Wallis (appas, wier, wilt, Häärpfel, Aichu), Central Switzerland (Gumel, Eiker), Glarus (schüü), Sense (gùgge), Graubünden (eswas), and more for Bern (geisch, geit, Hung).",
        "Sourced from the Linguistic Atlas of German-speaking Switzerland — volume and map given for every form —, the 2025 Dialäktatlas, and the volumes of the series «Grammatiken und Wörterbücher des Schweizerdeutschen».",
        "Corrected: «het», «nid», «goht» and «stoht» are not markers of other regions; the atlas records them inside the canton of Zurich too. Heidi still writes hät, nöd, gaht, staht, but no longer calls the others foreign.",
        "The «Which one is Zurich?» exercise now only asks about forms that are certainly not Zurich German.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "improvement",
      title: "A say belongs to Solon",
      summary:
        "The open votes and comments on the roadmap and changelog are gone again. A voice is a right someone holds — it comes through Solon, with an account and a seat in Heidi’s organization.",
      items: [
        "The roadmap and the changelog are for reading again.",
        "Pointing at anything on any page still goes through the feedback widget.",
        "What was submitted so far stays stored and is listed on the privacy page.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Heidi for Teams",
      summary:
        "A group can now be a team: whoever created it chooses the focus — the situations in a care home, for example — and sees who is secure in which situations.",
      items: [
        "Every member decides for themselves whether to show their progress, and can take it back at any time. Until they do, the lead sees only their name.",
        "What is shown is the standing per situation and the number of certificates — never which lines, or what anyone got wrong.",
        "A member who shares but has not switched on sync between devices shows as «nothing to see yet», not as «not started».",
        "The page for organizations explains how to create a team.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Your progress on every device, and a certificate per situation",
      summary:
        "Signed in, you can switch on «Progress on every device» in settings: practice, streak and saved words are then the same on phone and laptop. Whoever understands a situation securely can have a certificate issued for it.",
      items: [
        "Switched off — as it is until you change it — everything stays in your browser.",
        "Each device counts only what was practiced on it; what you see is the sum. Nothing is ever counted twice.",
        "A saved word you delete stays deleted, on your other devices too.",
        "The certificate is issued on the server from your synced progress, by the same rules as the situation page. It has its own page anyone with the link can check — without your name.",
        "Switching off removes this device’s copy from the server; «Delete everything synced» removes all of it.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Five new situations, and every one deeper",
      summary:
        "At the doctor's, at the municipal office, in the laundry room, at an apéro — and when «no» does not mean no. The fourteen existing situations each gained ten lines.",
      items: [
        "19 situations with 390 lines in all, up from 14 with 140.",
        "«When no doesn’t mean no»: «Mer chönnt sich das überlegge», «Das isch ächli schwierig» — and what to say back.",
        "New lines are added at the end; what you have already practiced stays where it was.",
        "Every translation is now also checked for Swiss Standard German: «das Velo», not «das Fahrrad».",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Have your say on the roadmap and on every change",
      summary:
        "You can mark every roadmap item as needed or not, and comment on it. Suggest what is missing. Under every change here you can reply. No account needed.",
      items: [
        "One vote per item per browser; clicking again takes it back.",
        "A suggestion that already exists in some form is shown to you before you send yours — with «Me too» instead of a second row.",
        "Only what you write is stored, with a random key your browser keeps — not who you are. The privacy page lists it.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Where is this message from?",
      summary:
        "On the dialect page you can paste a message you received. Heidi shows which forms come from where, what Zurich says instead, and what the words mean.",
      items: [
        "«Giel», «Meitschi», «Miuch» point to Bern, «Drämmli» and «Kuchi» to Basel; «Fahrrad» and «Sahne» read as Germany.",
        "Every Zurich word it recognizes is shown with its meaning: «nöd = nicht», «isch = ist».",
        "Too little text says so — Heidi does not guess.",
        "«nid» was labeled an eastern Swiss form. It is Bernese and central Swiss; the east says «nöd» like Zurich. Corrected.",
      ],
    },
    {
      date: "2026-09-25",
      tag: "feature",
      title: "Streaks and a weekly goal",
      summary:
        "Your area now shows how many days in a row you have practiced, your best run, and a weekly goal you choose.",
      items: [
        "One missed day is bridged automatically; you earn a bridge every seven days.",
        "When a run ends it says «start today» beside your best — never «lost».",
        "The weekly goal: 1 to 7 days, 3 by default. Above every practice session, one line shows where you stand.",
        "All of it stays in your browser.",
      ],
    },
    {
      date: "2026-09-22",
      tag: "feature",
      title: "Practice is now something you choose",
      summary:
        "Typing was everywhere and cards did not exist. Both are their own mode now, and there is a test that says nothing until the end.",
      items: [
        "Four ways to practice: mixed, tapping, writing, cards. The choice lives in the URL, so it is shareable.",
        "Two new question types: write whole sentences in Zurich German, and real flashcards over the whole vocabulary.",
        "The question pool grew from 221 to 553.",
        "A test: twenty questions in a row, silence as you go, every answer with its explanation at the end — the wrong ones first. The clock is optional and can be extended.",
        "The typing field is gone from the card and gap questions. It used to appear every second or third question.",
      ],
    },
    {
      date: "2026-09-22",
      tag: "fix",
      title: "A conjugation question was translating the thing it teaches",
      summary:
        "In Russian the prompt read «мы ___» above a question about which Zurich verb form fits. Answering it correctly left you having never seen `mir chömed` — the only string it was ever about.",
      items: [
        "The pronoun now comes from Heidi's own Zurich forms and is printed in dialect; the reader's own word moves to the line underneath.",
        "In English a menu was called «Practice» and its first entry was also «Practice». The same in five of seven languages. A test ends that class of bug.",
      ],
    },
    {
      date: "2026-09-22",
      tag: "fix",
      title: "A recording with no speech in it was given words",
      summary:
        "A 1.5-second take — which the product itself calls too short to say anything about — was sent to be transcribed and came back as «Bis zum nächsten Mal.» Four words nobody had said.",
      items: [
        "Recordings below our own threshold no longer leave the device at all.",
        "Found by a new harness that drives the page with a fake microphone — not by reading the source.",
      ],
    },
    {
      date: "2026-09-21",
      tag: "feature",
      title: "The reference pages do something now",
      summary:
        "Grammar, vocabulary and situations were there to read. Each one now leads into practice that stays on its subject.",
      items: [
        "Every grammar topic has its own page and a button that drills only that topic.",
        "Heidi keeps track of which topics and words are giving you trouble, and brings them forward.",
        "The material grew considerably: 11 grammar topics, 83 words, 14 scenes.",
      ],
    },
    {
      date: "2026-09-20",
      tag: "feature",
      title: "Where you need it: six scenes from a shift",
      summary:
        "Handover, the morning, pain, meals, the evening, visitors — lines as they are actually said in care work, machine-checked for Zurich forms.",
      items: [
        "Every line names its source and every line passed the variety gate.",
        "The page says for itself that no native speaker has read them yet.",
      ],
    },
    {
      date: "2026-09-18",
      tag: "feature",
      title: "Somewhere to open your mouth",
      summary:
        "Record yourself and see what the recording actually shows: time spent speaking, where the pauses were, and which words came from another dialect.",
      items: [
        "No score for pronunciation. Nobody can measure that honestly today, and a number would be a claim about a person.",
        "In Zurich German nothing is transcribed, on purpose: no system writes this dialect down reliably.",
      ],
    },
    {
      date: "2026-09-17",
      tag: "feature",
      title: "What a computer can do with Swiss German — with the numbers",
      summary:
        "Corpora, word error rates, speech synthesis and language models, each with its source, so you can check our claims against the field.",
      items: [
        "The best verifiable word error rate is 12.1 % — and those weights are not published.",
        "Almost every Zurich corpus is research-licensed or has a contested license.",
      ],
    },
    {
      date: "2026-09-15",
      tag: "feature",
      title: "A reference section built on data",
      summary:
        "Every German-speaking dialect area of Switzerland, a map that says which claim it is making, and the words that actually block a sentence.",
      items: [
        "A claim is data, gated and cited — not translated prose nobody here can check.",
      ],
    },
    {
      date: "2026-09-10",
      tag: "platform",
      title: "Heidi starts",
      summary:
        "One field on one page: paste a real message and have it explained.",
      items: [
        "Four deterministic guards between the model and the learner, because that learner is exactly the person who cannot check the work.",
        "Every generated line goes through the variety gate before anybody sees it.",
      ],
    },
  ],
};
