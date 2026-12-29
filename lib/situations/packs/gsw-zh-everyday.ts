import type { SituationPack } from "../pack.ts";

/**
 * Ordinary life in Zurich, in Zurich German.
 *
 * WHY THIS IS THE SECOND DOMAIN AND NOT A THIRD VERTICAL. `care` was built
 * first because it is the sharpest case — a resident who has lost her second
 * languages, and a carer who learned the wrong variety. But it serves one
 * occupation, and most people who open this product are not in it. They are in
 * a shop, on a tram, in a stairwell, on the phone to a practice, and at a
 * lunch table where the language switches the moment it turns informal.
 *
 * It is also what makes the exercises stop repeating. Practice is a
 * rearrangement of checked material, so the pool grows exactly as fast as the
 * material does and no shuffle can fake it. Fifty more lines is fifty more
 * gapped sentences and a dozen more passages, drawn from situations a learner
 * is in every week rather than one they may never be in.
 *
 * SAME THREE GUARANTEES as `care`, and they are not weaker for being ordinary:
 * every line passes the deterministic gate at the generation threshold, every
 * line names the source vouching for its lexis, and `provenance` says plainly
 * that no native speaker has read them yet.
 *
 * WHAT IS DELIBERATELY ABSENT: brand names. `Cumulus`, `Migros`, `Bellevue`
 * are what is actually said, and a phrasebook would include them. They are
 * left out because they date, because they are not language, and because a
 * learner who can follow "Händ Sie e Charte?" can follow it with any shop's
 * word in front of it.
 */
export const EVERYDAY: SituationPack = {
  id: "everyday",
  variety: "gsw-u-sd-chzh",
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * Shopping, which is the first place most people fail. The exchange is
       * short, it is the same four questions every time, and it happens at a
       * till with a queue behind you — the one setting where asking somebody
       * to repeat themselves feels most expensive.
       */
      id: "shopping",
      reasons: ["everyday"],
      beats: [10],
      phrases: [
        { target: "Grüezi mitenand.", bridge: "Guten Tag zusammen.", direction: "hear", source: "idiotikon" },
        { target: "Händ Sie e Charte?", bridge: "Haben Sie eine Karte?", direction: "hear", source: "idiotikon" },
        { target: "Zaled Sie mit Charte oder bar?", bridge: "Zahlen Sie mit Karte oder bar?", direction: "hear", source: "idiotikon" },
        { target: "Bruuched Sie es Säckli?", bridge: "Brauchen Sie ein Säcklein?", direction: "hear", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Mir händ das grad nüme.", bridge: "Wir haben das gerade nicht mehr.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Das isch grad in de Aktion.", bridge: "Das ist gerade im Angebot.", direction: "hear", source: "idiotikon" },
        { target: "Wo find ich d Rüebli?", bridge: "Wo finde ich die Karotten?", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Ich gang schnäll go poschte.", bridge: "Ich gehe schnell einkaufen.", direction: "say", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Häts no meh devo?", bridge: "Gibt es noch mehr davon?", direction: "say", source: "idiotikon" },
        { target: "Merci vilmal, en schöne Aabig.", bridge: "Vielen Dank, einen schönen Abend.", direction: "hear", source: "idiotikon" },
        { target: "Dörf s no öppis si?", bridge: "Darf es noch etwas sein?", direction: "hear", source: "idiotikon" },
        { target: "Es macht drüü Franke zwänzg.", bridge: "Das macht drei Franken zwanzig.", direction: "hear", source: "idiotikon" },
        { target: "Händ Sie s nöd chliiner?", bridge: "Haben Sie es nicht kleiner?", direction: "hear", source: "idiotikon" },
        { target: "D Kasse zwei isch au offe.", bridge: "Die Kasse zwei ist auch offen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Wänd Sie de Beleg?", bridge: "Möchten Sie den Beleg?", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir händ nur no di grosse Packige.", bridge: "Wir haben nur noch die grossen Packungen.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Exgüsi, sind Sie scho dra?", bridge: "Entschuldigung, sind Sie schon an der Reihe?", direction: "hear", source: "idiotikon" },
        { target: "Ich lueg nur schnäll.", bridge: "Ich schaue nur schnell.", direction: "say", source: "idiotikon" },
        { target: "Chan ich das umtuusche?", bridge: "Kann ich das umtauschen?", direction: "say", source: "idiotikon" },
        { target: "Nei merci, ich bruuche keis Säckli.", bridge: "Nein danke, ich brauche kein Säcklein.", direction: "say", grammar: "diminutive-li", source: "idiotikon" },
      ],
    },

    {
      /**
       * The bakery in the morning: the shortest sentences in the city and a
       * queue that hears every one of them. The words are the pack's own —
       * Gipfeli, Weggli — and the questions come in pairs of two words: whole or
       * sliced, here or to take away.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): Rūchbrōt 5,981; Stuck 10,1786.
       *
       * (Added 2026-11-26.)
       */
      id: "bakery",
      reasons: ["everyday"],
      beats: [10],
      phrases: [
        { target: "Grüezi, was hetted Sie gärn?", bridge: "Guten Tag, was hätten Sie gern?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich hett gärn zwei Gipfeli.", bridge: "Ich hätte gern zwei Gipfeli.", direction: "say", grammar: "diminutive-li", source: "idiotikon", convention: "order-as-a-wish" },
        { target: "Buttergipfeli oder normali?", bridge: "Buttergipfel oder normale?", direction: "hear", source: "idiotikon" },
        { target: "Buttergipfeli, bitte.", bridge: "Buttergipfel, bitte.", direction: "say", source: "idiotikon" },
        { target: "Dörf s susch no öppis si?", bridge: "Darf es sonst noch etwas sein?", direction: "hear", source: "idiotikon" },
        { target: "Ja, es halbs Pfund Ruchbrot.", bridge: "Ja, ein halbes Pfund Ruchbrot.", direction: "say", source: "idiotikon" },
        { target: "Am Stuck oder gschnitte?", bridge: "Am Stück oder geschnitten?", direction: "hear", source: "idiotikon" },
        { target: "Gschnitte, bitte.", bridge: "Geschnitten, bitte.", direction: "say", source: "idiotikon" },
        { target: "D Weggli sind grad frisch us em Ofe.", bridge: "Die Weggli sind gerade frisch aus dem Ofen.", direction: "hear", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Dänn nimm ich no vier Weggli.", bridge: "Dann nehme ich noch vier Weggli.", direction: "say", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Zum da ässe oder zum mitneh?", bridge: "Zum Hieressen oder zum Mitnehmen?", direction: "hear", source: "idiotikon" },
        { target: "Zum mitneh, bitte.", bridge: "Zum Mitnehmen, bitte.", direction: "say", source: "idiotikon" },
        { target: "De Zopf git s nur am Wuchenend.", bridge: "Den Zopf gibt es nur am Wochenende.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Chan ich für de Sunntig en Zopf bstelle?", bridge: "Kann ich für Sonntag einen Zopf bestellen?", direction: "say", source: "idiotikon" },
        { target: "Ja, uf wele Name?", bridge: "Ja, auf welchen Namen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Sie chönd en ab sibni abhole.", bridge: "Sie können ihn ab sieben abholen.", direction: "hear", grammar: "clock-time", source: "idiotikon" },
        { target: "Händ Sie au öppis ohni Nüss?", bridge: "Haben Sie auch etwas ohne Nüsse?", direction: "say", source: "idiotikon" },
        { target: "Die da une sind alli ohni Nüss.", bridge: "Die hier unten sind alle ohne Nüsse.", direction: "hear", source: "idiotikon" },
        { target: "Das macht zäme vierzäh Franke.", bridge: "Das macht zusammen vierzehn Franken.", direction: "hear", source: "idiotikon" },
        { target: "Da sind zwänzg.", bridge: "Hier sind zwanzig.", direction: "say", source: "idiotikon" },
        { target: "Und sächs Franke zrugg, en schöne Tag.", bridge: "Und sechs Franken zurück, einen schönen Tag.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * The tram. Announcements and strangers, both of them fast, and the one
       * situation where not following costs you the afternoon rather than the
       * sentence.
       */
      id: "tram",
      reasons: ["everyday"],
      beats: [10],
      phrases: [
        { target: "S Tram fahrt hüt nöd bis zum Bahnhof.", bridge: "Das Tram fährt heute nicht bis zum Bahnhof.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Sie müend da umstiige.", bridge: "Sie müssen hier umsteigen.", direction: "hear", source: "idiotikon" },
        { target: "D nöchscht Haltstell chunt grad.", bridge: "Die nächste Haltestelle kommt gleich.", direction: "hear", source: "idiotikon" },
        { target: "Es hät en Umleitig.", bridge: "Es gibt eine Umleitung.", direction: "hear", source: "idiotikon" },
        { target: "Mir warted scho zäh Minute.", bridge: "Wir warten schon zehn Minuten.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Häsch es Billett?", bridge: "Hast du ein Ticket?", direction: "hear", source: "idiotikon" },
        { target: "Chumm, mir lauffed.", bridge: "Komm, wir gehen zu Fuss.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Isch dä Platz no frei?", bridge: "Ist dieser Platz noch frei?", direction: "say", source: "idiotikon" },
        { target: "Ich ha s Tram verpasst.", bridge: "Ich habe das Tram verpasst.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Weisch du, wänn s nöchscht chunt?", bridge: "Weisst du, wann das nächste kommt?", direction: "say", source: "idiotikon" },
        { target: "Grüezi, d Billett bitte.", bridge: "Guten Tag, die Billette bitte.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Das Billett gilt nur für zwei Zone.", bridge: "Dieses Billett gilt nur für zwei Zonen.", direction: "hear", source: "idiotikon" },
        { target: "Chönd Sie ächli ufrucke?", bridge: "Können Sie ein bisschen aufrücken?", direction: "hear", source: "idiotikon" },
        { target: "Wänd Sie abhocke?", bridge: "Möchten Sie sich hinsetzen?", direction: "hear", source: "idiotikon" },
        { target: "De Chinderwage chunt i d Mitti.", bridge: "Der Kinderwagen kommt in die Mitte.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Bi de nöchschte Station müend Sie usstiige.", bridge: "An der nächsten Station müssen Sie aussteigen.", direction: "hear", source: "idiotikon" },
        { target: "Es hät en Unfall gä, drum staht s Tram.", bridge: "Es gab einen Unfall, darum steht das Tram.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Exgüsi, gaht das Tram bis zum Hauptbahnhof?", bridge: "Entschuldigung, fährt dieses Tram bis zum Hauptbahnhof?", direction: "say", source: "idiotikon" },
        { target: "Ich mues da use.", bridge: "Ich muss hier aussteigen.", direction: "say", source: "idiotikon" },
        { target: "Wo mues ich umstiige?", bridge: "Wo muss ich umsteigen?", direction: "say", grammar: "question-words", source: "idiotikon" },
      ],
    },

    {
      /**
       * Asking the way. The question is easy and can be asked in any German; the
       * answer comes back in dialect, at walking pace, with a hand pointing
       * somewhere — straight on, left at the lights, over the bridge. This scene
       * is nearly all answer.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): g(e)radūs 1,557; Ampeleⁿ 1,239; Egg 1,155; Brugg 5,537; Mānet 4,236.
       *
       * (Added 2026-11-26.)
       */
      id: "asking-the-way",
      reasons: ["everyday", "moving"],
      beats: [10],
      phrases: [
        { target: "Exgüsi, wo isch de Bahnhof?", bridge: "Entschuldigung, wo ist der Bahnhof?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Da graduus und dänn links.", bridge: "Hier geradeaus und dann links.", direction: "hear", grammar: "directions", source: "idiotikon" },
        { target: "Bi de Ample gönd Sie rächts.", bridge: "Bei der Ampel gehen Sie rechts.", direction: "hear", grammar: "directions", source: "idiotikon" },
        { target: "Isch es wiit z Fuess?", bridge: "Ist es weit zu Fuss?", direction: "say", source: "idiotikon" },
        { target: "Nei, öppe zäh Minute.", bridge: "Nein, etwa zehn Minuten.", direction: "hear", source: "idiotikon" },
        { target: "Sie chönd au s Tram neh.", bridge: "Sie können auch das Tram nehmen.", direction: "hear", source: "idiotikon" },
        { target: "Weles Tram fahrt dört ane?", bridge: "Welches Tram fährt dorthin?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "S Vieri, das fahrt grad da vorne.", bridge: "Das Tram vier, das fährt gleich hier vorne.", direction: "hear", source: "idiotikon" },
        { target: "Wo isch d Haltstell?", bridge: "Wo ist die Haltestelle?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Grad dört äne, uf de andere Siite.", bridge: "Gleich dort drüben, auf der anderen Seite.", direction: "hear", grammar: "directions", source: "idiotikon" },
        { target: "Ich sueche d Poscht.", bridge: "Ich suche die Post.", direction: "say", source: "idiotikon" },
        { target: "D Poscht isch grad um de Egge.", bridge: "Die Post ist gleich um die Ecke.", direction: "hear", grammar: "directions", source: "idiotikon" },
        { target: "Näbe de Apothek, Sie gsehnd s dänn.", bridge: "Neben der Apotheke, Sie sehen es dann.", direction: "hear", source: "idiotikon" },
        { target: "Und wie chume ich dänn an See?", bridge: "Und wie komme ich dann an den See?", direction: "say", source: "idiotikon" },
        { target: "Eifach über d Brugg.", bridge: "Einfach über die Brücke.", direction: "hear", grammar: "directions", source: "idiotikon" },
        { target: "Sind Sie nöd vo da?", bridge: "Sind Sie nicht von hier?", direction: "hear", source: "idiotikon" },
        { target: "Nei, ich bi erscht sit eme Monet da.", bridge: "Nein, ich bin erst seit einem Monat hier.", direction: "say", source: "idiotikon" },
        { target: "Dänn zeig ich s Ihne schnäll.", bridge: "Dann zeige ich es Ihnen schnell.", direction: "hear", source: "idiotikon" },
        { target: "Chömed Sie, ich mues au i die Richtig.", bridge: "Kommen Sie, ich muss auch in diese Richtung.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Das isch aber nett, merci.", bridge: "Das ist aber nett, danke.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The Gemeinde — in the city, the Kreisbüro — where everybody who moves
       * here registers, usually in the first fortnight and usually before they
       * can follow a sentence. The questions are the same every time and the
       * person behind the glass asks them a hundred times a day, at that speed.
       *
       * Nothing here is advice about what to bring or what a form requires;
       * those rules belong to the office and they change. These are the lines
       * the office says them in.
       *
       * The second beat (from line 22, appended 2026-11-26) is the same
       * counter a year later: the permit card renewed.
       */
      id: "municipality",
      reasons: ["moving"],
      beats: [22],
      phrases: [
        { target: "Nämed Sie bitte e Nummere.", bridge: "Nehmen Sie bitte eine Nummer.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Grüezi, was chan ich für Sie tue?", bridge: "Guten Tag, was kann ich für Sie tun?", direction: "hear", source: "idiotikon" },
        { target: "Ich möcht mich aamälde.", bridge: "Ich möchte mich anmelden.", direction: "say", source: "idiotikon" },
        { target: "Sind Sie nöi zuezoge?", bridge: "Sind Sie neu zugezogen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Händ Sie de Mietvertrag debii?", bridge: "Haben Sie den Mietvertrag dabei?", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir bruuched no en Pass oder e ID.", bridge: "Wir brauchen noch einen Pass oder eine ID.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich ha de Mietvertrag leider nöd debii.", bridge: "Ich habe den Mietvertrag leider nicht dabei.", direction: "say", source: "idiotikon" },
        { target: "Das chönd Sie au no naaschicke.", bridge: "Das können Sie auch noch nachschicken.", direction: "hear", source: "idiotikon" },
        { target: "Sind Sie verhüratet?", bridge: "Sind Sie verheiratet?", direction: "hear", source: "idiotikon" },
        { target: "Weli Konfession händ Sie?", bridge: "Welche Konfession haben Sie?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Kei, ich bi nöd i de Chile.", bridge: "Keine, ich bin nicht in der Kirche.", direction: "say", source: "idiotikon" },
        { target: "Wie lang wohned Sie scho i de Schwiiz?", bridge: "Wie lange wohnen Sie schon in der Schweiz?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Fülled Sie bitte das Formular us.", bridge: "Füllen Sie bitte dieses Formular aus.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Unde rächts underschriibe, bitte.", bridge: "Unten rechts unterschreiben, bitte.", direction: "hear", source: "idiotikon" },
        { target: "D Gebüür chönd Sie mit Charte zale.", bridge: "Die Gebühr können Sie mit Karte bezahlen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "De Uuswiis chunt mit de Poscht.", bridge: "Der Ausweis kommt mit der Post.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Das duuret öppe zwei bis drüü Wuche.", bridge: "Das dauert etwa zwei bis drei Wochen.", direction: "hear", source: "idiotikon" },
        { target: "Für das müend Sie a de Schalter drüü.", bridge: "Dafür müssen Sie an Schalter drei.", direction: "hear", source: "idiotikon" },
        { target: "Das chönd Sie au online mache.", bridge: "Das können Sie auch online erledigen.", direction: "hear", source: "idiotikon" },
        { target: "Chönd Sie mir säge, was ich no bruuche?", bridge: "Können Sie mir sagen, was ich noch brauche?", direction: "say", source: "idiotikon" },
        { target: "Merci für d Hilf.", acceptedAnswers: ["Danke für d Hilf."], bridge: "Danke für die Hilfe.", direction: "say", source: "idiotikon" },
        { target: "Schöne Tag no.", bridge: "Noch einen schönen Tag.", direction: "hear", source: "idiotikon" },
        { target: "Ich möcht min Uusländeruuswiis verlängere.", bridge: "Ich möchte meinen Ausländerausweis verlängern.", direction: "say", source: "idiotikon" },
        { target: "Händ Sie de alt Uuswiis debii?", bridge: "Haben Sie den alten Ausweis dabei?", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir bruuched au es Passfoto vo Ihne.", bridge: "Wir brauchen auch ein Passfoto von Ihnen.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Schaffed Sie no am gliiche Ort?", bridge: "Arbeiten Sie noch am gleichen Ort?", direction: "hear", source: "idiotikon" },
        { target: "Ja, immer no im Spital.", bridge: "Ja, immer noch im Spital.", direction: "say", source: "idiotikon" },
        { target: "Dänn bruuch ich no de Arbetsvertrag.", bridge: "Dann brauche ich noch den Arbeitsvertrag.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Chan ich en per Mail schicke?", bridge: "Kann ich ihn per Mail schicken?", direction: "say", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Ja, d Adrässe staht uf em Formular.", bridge: "Ja, die Adresse steht auf dem Formular.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "De nöi Uuswiis chunt i öppe vier Wuche.", bridge: "Der neue Ausweis kommt in etwa vier Wochen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Gilt de alt Uuswiis bis dänn no?", bridge: "Gilt der alte Ausweis bis dann noch?", direction: "say", source: "idiotikon" },
        { target: "Ja, zäme mit dere Bestätigig da.", bridge: "Ja, zusammen mit dieser Bestätigung hier.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * Opening an account, which is one of the first counters a newcomer stands
       * at and one where nothing may be half understood: what they need from
       * you, what arrives by post, where to sign, what it costs.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): Mānet 4,236.
       *
       * (Added 2026-11-26.)
       */
      id: "bank",
      reasons: ["moving"],
      beats: [10],
      phrases: [
        { target: "Grüezi, ich möcht es Konto ufmache.", bridge: "Guten Tag, ich möchte ein Konto eröffnen.", direction: "say", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Sind Sie scho Kundin bi eus?", bridge: "Sind Sie schon Kundin bei uns?", direction: "hear", source: "idiotikon" },
        { target: "Nei, ich bi nöi z Züri.", bridge: "Nein, ich bin neu in Zürich.", direction: "say", source: "idiotikon" },
        { target: "Dänn bruuch ich Ihre Uuswiis.", bridge: "Dann brauche ich Ihren Ausweis.", direction: "hear", source: "idiotikon" },
        { target: "Händ Sie d Aamäldig vo de Gmeind debii?", bridge: "Haben Sie die Anmeldung von der Gemeinde dabei?", direction: "hear", source: "idiotikon" },
        { target: "Ja, da isch alles.", bridge: "Ja, hier ist alles.", direction: "say", source: "idiotikon" },
        { target: "Wo schaffed Sie?", bridge: "Wo arbeiten Sie?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich schaffe im Spital.", bridge: "Ich arbeite im Spital.", direction: "say", source: "idiotikon" },
        { target: "Wänd Sie au e Charte dezue?", bridge: "Möchten Sie auch eine Karte dazu?", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ja, gärn, und s E-Banking au.", bridge: "Ja, gern, und das E-Banking auch.", direction: "say", source: "idiotikon" },
        { target: "D Charte chunt nöchscht Wuche mit de Poscht.", bridge: "Die Karte kommt nächste Woche mit der Post.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "De Code chunt separat.", bridge: "Der Code kommt separat.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Bitte da und da underschriibe.", bridge: "Bitte hier und hier unterschreiben.", direction: "hear", source: "idiotikon" },
        { target: "Was choschtet s Konto im Monet?", bridge: "Was kostet das Konto im Monat?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Füf Franke im Monet.", bridge: "Fünf Franken im Monat.", direction: "hear", source: "idiotikon" },
        { target: "D Charte isch im erschte Jahr gratis.", bridge: "Die Karte ist im ersten Jahr gratis.", direction: "hear", source: "idiotikon" },
        { target: "Chan ich da au Gäld iizale?", bridge: "Kann ich hier auch Geld einzahlen?", direction: "say", source: "idiotikon" },
        { target: "Ja, am Automat dusse.", bridge: "Ja, am Automaten draussen.", direction: "hear", source: "idiotikon" },
        { target: "Chönd Sie mir zeige, wie das gaht?", bridge: "Können Sie mir zeigen, wie das geht?", direction: "say", source: "idiotikon" },
        { target: "Sicher, chömed Sie grad mit.", bridge: "Sicher, kommen Sie gleich mit.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Merci, Sie händ mer sehr ghulfe.", bridge: "Danke, Sie haben mir sehr geholfen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
      ],
    },

    {
      /**
       * Neighbours — the stairwell, the laundry room, the rubbish. This is the
       * domain where misunderstanding is most expensive in a way nobody warns
       * you about: a note on the door about the Waschküche is not a request,
       * and somebody who reads it as one becomes the difficult neighbour
       * without ever being told.
       */
      id: "neighbours",
      reasons: ["family", "moving"],
      beats: [10],
      phrases: [
        { target: "D Waschchuchi isch am Zischtig frei.", bridge: "Die Waschküche ist am Dienstag frei.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "S Velo dörf nöd im Gang stah.", bridge: "Das Velo darf nicht im Gang stehen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Chönd Sie am Aabig ächli liisliger si?", bridge: "Könnten Sie am Abend etwas leiser sein?", direction: "hear", source: "idiotikon" },
        { target: "Ich ha Ihne s Päckli aagnoh.", bridge: "Ich habe Ihr Päckchen angenommen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "De Abwart chunt am Mäntig.", bridge: "Der Hauswart kommt am Montag.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir händ am Samschtig es Fescht.", bridge: "Wir haben am Samstag ein Fest.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Kei Problem, gäll.", bridge: "Kein Problem, nicht wahr.", direction: "hear", source: "idiotikon" },
        { target: "Grüezi, ich bi de nöi Nachber.", bridge: "Guten Tag, ich bin der neue Nachbar.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Wänn chunt d Abfuhr?", bridge: "Wann kommt die Abfuhr?", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Chönd Sie mir churz hälfe?", bridge: "Können Sie mir kurz helfen?", direction: "say", source: "idiotikon" },
        { target: "De Güsel chunt in Gebüehresack.", bridge: "Der Abfall kommt in den Gebührensack.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "De Karton wird am Mittwuch abgholt.", bridge: "Der Karton wird am Mittwoch abgeholt.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Sind Sie nöi da?", bridge: "Sind Sie neu hier?", direction: "hear", source: "idiotikon" },
        { target: "Mir wohned im dritte Stock.", bridge: "Wir wohnen im dritten Stock.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Sie händ de Schlüssel im Schloss lah stecke.", bridge: "Sie haben den Schlüssel im Schloss stecken lassen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "D Huustüre mues znacht zue si.", bridge: "Die Haustür muss nachts geschlossen sein.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Ab zähni isch Nachtrueh.", bridge: "Ab zehn ist Nachtruhe.", direction: "hear", source: "idiotikon" },
        { target: "Wänn Sie öppis bruuched, lüted Sie eifach.", bridge: "Wenn Sie etwas brauchen, läuten Sie einfach.", direction: "hear", source: "idiotikon" },
        { target: "Merci, das isch nett.", bridge: "Danke, das ist nett.", direction: "say", source: "idiotikon" },
        { target: "Ich wohne im zweite Stock.", bridge: "Ich wohne im zweiten Stock.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The laundry room, which `neighbours` names and this scene opens.
       *
       * A shared Waschchuchi runs on a plan pinned to the wall, and the plan is
       * a law nobody explains. What goes wrong is rarely said to your face: it
       * arrives as a note, or as a neighbour being very polite in the doorway.
       * Most of these lines are heard, because most of what happens here is
       * being told.
       */
      id: "laundry-room",
      reasons: ["moving"],
      phrases: [
        { target: "Hüt isch min Wäschtag.", bridge: "Heute ist mein Waschtag.", direction: "hear", source: "idiotikon" },
        { target: "Im Plan staht, wer wänn dra isch.", bridge: "Im Plan steht, wer wann an der Reihe ist.", direction: "hear", source: "idiotikon" },
        { target: "Ab zwei bi ich dra.", bridge: "Ab zwei bin ich an der Reihe.", direction: "hear", source: "idiotikon" },
        { target: "Mir sind no am wäsche bis am vieri.", bridge: "Wir waschen noch bis vier.", direction: "hear", grammar: "am-progressive", source: "idiotikon" },
        { target: "Exgüsi, isch die Maschine frei?", bridge: "Entschuldigung, ist diese Maschine frei?", direction: "say", source: "idiotikon" },
        { target: "Das isch no mini Maschine, gäll.", bridge: "Das ist noch meine Maschine, nicht wahr.", direction: "hear", grammar: "modal-particles", source: "idiotikon" },
        { target: "Sie händ de Tumbler nöd gleert.", bridge: "Sie haben den Tumbler nicht geleert.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "S Flusesieb mues mer jedes Mal putze.", bridge: "Das Flusensieb muss man jedes Mal reinigen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "D Wösch hanget no im Trochneruum.", bridge: "Die Wäsche hängt noch im Trocknungsraum.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir händ Ihri Wösch usegnoh.", bridge: "Wir haben Ihre Wäsche herausgenommen.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Sie sind geschter über d Ziit gsi.", bridge: "Sie haben gestern die Zeit überzogen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Am Sunntig wird nöd gwäsche.", bridge: "Am Sonntag wird nicht gewaschen.", direction: "hear", source: "idiotikon" },
        { target: "Bitte d Waschchuchi suuber hinderlah.", bridge: "Bitte die Waschküche sauber hinterlassen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Es hät en Zädel a de Tür.", bridge: "Es hängt ein Zettel an der Tür.", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Chönd Sie de Schlüssel wider abgä?", bridge: "Können Sie den Schlüssel wieder abgeben?", direction: "hear", source: "idiotikon" },
        { target: "De Abwart hät de Plan nöi gmacht.", bridge: "Der Hauswart hat den Plan neu gemacht.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Wänn isch min Tag?", bridge: "Wann ist mein Tag?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Chönd mer tuusche?", bridge: "Können wir tauschen?", direction: "hear", source: "idiotikon" },
        { target: "Chan ich am Samschtig tuusche?", bridge: "Kann ich am Samstag tauschen?", direction: "say", source: "idiotikon" },
        { target: "Sorry, das han ich nöd gwüsst.", bridge: "Entschuldigung, das wusste ich nicht.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Kei Problem, das cha passiere.", bridge: "Kein Problem, das kann passieren.", direction: "hear", source: "idiotikon" },
        { target: "Ich nimm mini Wösch grad use.", bridge: "Ich nehme meine Wäsche gleich heraus.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * Something in the flat is broken and the caretaker has to be told.
       * Tenants in Switzerland do not ring a plumber; they ring the Abwart, who
       * decides what he mends himself and what goes to the Verwaltung. The scene
       * is the report, and then the answer a day later.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): tropfeⁿ 14,1273; Briefchasteⁿ 3,539.
       *
       * (Added 2026-11-26.)
       */
      id: "repair",
      reasons: ["moving"],
      beats: [10],
      phrases: [
        { target: "Grüezi Herr Brunner, bi eus tropfet de Wasserhahne.", bridge: "Guten Tag Herr Brunner, bei uns tropft der Wasserhahn.", direction: "say", source: "idiotikon" },
        { target: "I de Chuchi oder im Bad?", bridge: "In der Küche oder im Bad?", direction: "hear", source: "idiotikon" },
        { target: "Im Bad, sit zwei Täg.", bridge: "Im Bad, seit zwei Tagen.", direction: "say", source: "idiotikon" },
        { target: "Ich lueg s mer morn am Morge aa.", bridge: "Ich schaue es mir morgen früh an.", direction: "hear", source: "idiotikon" },
        { target: "Isch dänn öpper deheim?", bridge: "Ist dann jemand zu Hause?", direction: "hear", source: "idiotikon" },
        { target: "Ja, ich bi bis am zähni da.", bridge: "Ja, ich bin bis zehn da.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "Susch chönd Sie mir de Schlüssel i Briefchaschte tue.", bridge: "Sonst können Sie mir den Schlüssel in den Briefkasten legen.", direction: "hear", source: "idiotikon" },
        { target: "D Heizig wird au nöd rächt warm.", bridge: "Die Heizung wird auch nicht richtig warm.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Die mues mer zerscht entlüfte.", bridge: "Die muss man zuerst entlüften.", direction: "hear", source: "idiotikon" },
        { target: "Das mach ich grad au no.", bridge: "Das mache ich gleich auch noch.", direction: "hear", source: "idiotikon" },
        { target: "So, de Hahne isch gflickt.", bridge: "So, der Hahn ist repariert.", direction: "hear", source: "idiotikon" },
        { target: "Für d Heizig bruucht s en Monteur.", bridge: "Für die Heizung braucht es einen Monteur.", direction: "hear", source: "idiotikon" },
        { target: "Ich mäld s de Verwaltig.", bridge: "Ich melde es der Verwaltung.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Wie lang gaht das öppe?", bridge: "Wie lange dauert das etwa?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Das cha scho e Wuche gah.", bridge: "Das kann schon eine Woche dauern.", direction: "hear", source: "idiotikon" },
        { target: "Mir händ aber chalt i de Wohnig.", bridge: "Wir haben aber kalt in der Wohnung.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich bring Ihne hüt no es Öfeli.", bridge: "Ich bringe Ihnen heute noch einen kleinen Ofen.", direction: "hear", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Merci, das hilft eus scho.", bridge: "Danke, das hilft uns schon.", direction: "say", source: "idiotikon" },
        { target: "Wer zalt d Reparatur?", bridge: "Wer bezahlt die Reparatur?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Das übernimmt d Verwaltig.", bridge: "Das übernimmt die Verwaltung.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Merci vilmal für d Hilf.", bridge: "Vielen Dank für die Hilfe.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The Bünzli — the word, and the person it names.
       *
       * Asked for by name, and it earns a scene rather than a vocabulary
       * entry because the word is the easy half. «Bünzli» is Zurich's name
       * for the neighbour who knows the house rules and enforces them: the
       * washing day, the quiet hours, the cardboard on the wrong evening. A
       * learner meets one within a month of arriving, usually on the stairs,
       * and nothing in the sentence warns them what kind of exchange it is.
       *
       * THE ORDER IS THE ENCOUNTER. It opens with what a Bünzli says to you —
       * the rule, the precedent, the warning — then with what people say
       * ABOUT one, which is how the learner finds out the word is not neutral,
       * and ends with the replies that actually end the exchange. Those are
       * the `say` lines, and there are more of them than most scenes carry,
       * because here the alternative to a short dialect reply is not Standard
       * German; it is an argument. The convention the German reader lacks is
       * the same one `indirect-no` teaches from the other side: a Bünzli is
       * rarely malicious, is nearly always right about the rule, and wants
       * the rule acknowledged, not explained. Thank them, ask where it is
       * written, say it will not recur — and the stairwell is quiet again.
       *
       * The bridge for «Bünzli» itself is «Bünzli»: the word is Swiss
       * Standard German too, and «Spiesser» is kept for the adjective, where
       * a German reader needs the anchor.
       */
      id: "buenzli",
      reasons: ["moving"],
      phrases: [
        { target: "Sie, das dörf mer da nöd.", bridge: "Sie, das darf man hier nicht.", direction: "hear", source: "idiotikon" },
        { target: "Das staht so i de Husordnig.", bridge: "Das steht so in der Hausordnung.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Am Sunntig wird nöd gwäsche.", bridge: "Am Sonntag wird nicht gewaschen.", direction: "hear", source: "idiotikon" },
        { target: "Ab zähni isch Nachtrueh.", bridge: "Ab zehn Uhr ist Nachtruhe.", direction: "hear", grammar: "clock-time", source: "idiotikon" },
        { target: "Das hät mer scho immer so gmacht.", bridge: "Das hat man schon immer so gemacht.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Bi eus macht mer das halt so.", bridge: "Bei uns macht man das halt so.", direction: "hear", grammar: "modal-particles", source: "idiotikon" },
        { target: "Mir händ da Regle, gäll.", bridge: "Wir haben hier Regeln, nicht wahr.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "D Schue ghöred nöd vor d Tür.", bridge: "Die Schuhe gehören nicht vor die Tür.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Ich säg s Ihne jetzt zum letschte Mal.", bridge: "Ich sage es Ihnen jetzt zum letzten Mal.", direction: "hear", source: "idiotikon" },
        { target: "Susch mues ich das de Verwaltig mälde.", bridge: "Sonst muss ich das der Verwaltung melden.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Das isch nöd mis Problem.", bridge: "Das ist nicht mein Problem.", direction: "hear", source: "idiotikon" },
        { target: "Lueg, dä isch en richtige Bünzli.", bridge: "Schau, der ist ein richtiger Bünzli.", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Das isch mir ächli z bünzlig.", bridge: "Das ist mir etwas zu spiessig.", direction: "hear", source: "idiotikon" },
        { target: "Bis doch nöd so en Bünzli!", bridge: "Sei doch nicht so ein Spiesser!", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Er isch halt gnau, aber er meint s guet.", bridge: "Er ist halt genau, aber er meint es gut.", direction: "hear", grammar: "modal-particles", source: "idiotikon" },
        { target: "Merci für de Hiiwiis, das han ich nöd gwüsst.", bridge: "Danke für den Hinweis, das habe ich nicht gewusst.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Sie händ rächt, ich mach s grad ewäg.", bridge: "Sie haben recht, ich mache es gleich weg.", direction: "say", source: "idiotikon" },
        { target: "Ich lueg, dass es nüme vorchunt.", bridge: "Ich schaue, dass es nicht mehr vorkommt.", direction: "say", source: "idiotikon" },
        { target: "Wo chan ich das naaläse?", bridge: "Wo kann ich das nachlesen?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Das isch nöd bös gmeint gsi.", bridge: "Das war nicht böse gemeint.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Chönd mer das in Rueh aaluege?", bridge: "Können wir das in Ruhe anschauen?", direction: "say", source: "idiotikon" },
        { target: "Ich wett kei Striit mit de Nachbere.", bridge: "Ich möchte keinen Streit mit den Nachbarn.", direction: "say", grammar: "subjunctive", source: "idiotikon" },
      ],
    },

    {
      /**
       * The post office counter, twice: a parcel going out and a parcel that was
       * not delivered. Both are short exchanges of fixed questions — where to,
       * what is in it, have you an ID — asked at the speed of somebody who asks
       * them two hundred times a day.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): Wāg 15,662; Briefchasteⁿ 3,539.
       *
       * (Added 2026-11-26.)
       */
      id: "post-office",
      reasons: ["everyday", "moving"],
      beats: [10],
      phrases: [
        { target: "Grüezi, ich möcht das Päckli ufgä.", bridge: "Guten Tag, ich möchte dieses Paket aufgeben.", direction: "say", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Wo gaht s ane?", bridge: "Wohin geht es?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Uf Dütschland.", bridge: "Nach Deutschland.", direction: "say", source: "idiotikon" },
        { target: "Leged Sie s bitte uf d Waag.", bridge: "Legen Sie es bitte auf die Waage.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Was isch dinne?", bridge: "Was ist drin?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Nur Chleider und es Buech.", bridge: "Nur Kleider und ein Buch.", direction: "say", source: "idiotikon" },
        { target: "Dänn müend Sie no das Formular usfülle.", bridge: "Dann müssen Sie noch dieses Formular ausfüllen.", direction: "hear", source: "idiotikon" },
        { target: "Söll s schnäll gah oder normal?", bridge: "Soll es schnell gehen oder normal?", direction: "hear", source: "idiotikon" },
        { target: "Normal isch guet.", bridge: "Normal ist gut.", direction: "say", source: "idiotikon" },
        { target: "Das macht drissg Franke.", bridge: "Das macht dreissig Franken.", direction: "hear", source: "idiotikon" },
        { target: "Ich ha en Abholzädel im Briefchaschte gha.", bridge: "Ich hatte einen Abholzettel im Briefkasten.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Händ Sie en Uuswiis debii?", bridge: "Haben Sie einen Ausweis dabei?", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ja, da isch mini ID.", bridge: "Ja, hier ist meine ID.", direction: "say", source: "idiotikon" },
        { target: "Das Päckli isch no nöd da.", bridge: "Dieses Paket ist noch nicht da.", direction: "hear", source: "idiotikon" },
        { target: "Es chunt erscht morn am Morge.", bridge: "Es kommt erst morgen früh.", direction: "hear", source: "idiotikon" },
        { target: "Chan s au min Maa abhole?", bridge: "Kann es auch mein Mann abholen?", direction: "say", source: "idiotikon" },
        { target: "Ja, mit ere Vollmacht und sim Uuswiis.", bridge: "Ja, mit einer Vollmacht und seinem Ausweis.", direction: "hear", source: "idiotikon" },
        { target: "Mir chönd s au am Samschtig bringe.", bridge: "Wir können es auch am Samstag bringen.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Am Samschtig bin ich deheim.", bridge: "Am Samstag bin ich zu Hause.", direction: "say", source: "idiotikon" },
        { target: "Guet, dänn chunt s am Samschtig.", bridge: "Gut, dann kommt es am Samstag.", direction: "hear", source: "idiotikon" },
        { target: "Super, merci vilmal.", bridge: "Super, vielen Dank.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The pharmacy, which in Switzerland is the first stop and often the only
       * one: you are asked what you have, for whom, and since when, across a
       * counter and with a queue behind you. The second half is the part nobody
       * repeats — how often, how long, and when to see a doctor after all.
       *
       * (Added 2026-11-26.)
       */
      id: "pharmacy",
      reasons: ["everyday", "moving"],
      beats: [7],
      phrases: [
        { target: "Grüezi, wie chan ich Ihne hälfe?", bridge: "Guten Tag, wie kann ich Ihnen helfen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich ha es Rezept vom Dokter.", bridge: "Ich habe ein Rezept vom Arzt.", direction: "say", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Händ Sie d Chrankekassecharte debii?", bridge: "Haben Sie die Krankenkassenkarte dabei?", direction: "hear", source: "idiotikon" },
        { target: "Das händ mir grad nöd da.", bridge: "Das haben wir gerade nicht hier.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Mir chönd s bis morn bstelle.", bridge: "Wir können es bis morgen bestellen.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Chan ich s morn am Aabig abhole?", bridge: "Kann ich es morgen Abend abholen?", direction: "say", source: "idiotikon" },
        { target: "Ja, ab vieri isch es da.", bridge: "Ja, ab vier ist es da.", direction: "hear", grammar: "clock-time", source: "idiotikon" },
        { target: "Ich bruuche au öppis gäge de Pfnüsel.", bridge: "Ich brauche auch etwas gegen den Schnupfen.", direction: "say", source: "idiotikon" },
        { target: "Für Sie sälber oder für es Chind?", bridge: "Für Sie selbst oder für ein Kind?", direction: "hear", source: "idiotikon" },
        { target: "Für mich sälber.", bridge: "Für mich selbst.", direction: "say", source: "idiotikon" },
        { target: "Händ Sie au Fieber?", bridge: "Haben Sie auch Fieber?", direction: "hear", source: "idiotikon" },
        { target: "Nei, nur de Pfnüsel und Halsweh.", bridge: "Nein, nur Schnupfen und Halsweh.", direction: "say", source: "idiotikon" },
        { target: "Dänn nämed Sie das, drüümal am Tag.", bridge: "Dann nehmen Sie das, dreimal am Tag.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Am beschte nach em Ässe.", bridge: "Am besten nach dem Essen.", direction: "hear", source: "idiotikon" },
        { target: "Wie lang mues ich das neh?", bridge: "Wie lange muss ich das nehmen?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Öppe e Wuche lang.", bridge: "Etwa eine Woche lang.", direction: "hear", source: "idiotikon" },
        { target: "Wänn s nöd besser wird, gönd Sie zum Dokter.", bridge: "Wenn es nicht besser wird, gehen Sie zum Arzt.", direction: "hear", source: "idiotikon" },
        { target: "Git s das au ohni Rezept?", bridge: "Gibt es das auch ohne Rezept?", direction: "say", source: "idiotikon" },
        { target: "Ja, das chönd Sie eso chaufe.", bridge: "Ja, das können Sie so kaufen.", direction: "hear", source: "idiotikon" },
        { target: "Das macht zwölf Franke füfzg.", bridge: "Das macht zwölf Franken fünfzig.", direction: "hear", source: "idiotikon" },
        { target: "Ich zale bar.", bridge: "Ich zahle bar.", direction: "say", source: "idiotikon" },
        { target: "Ade, und guet Besserig.", bridge: "Auf Wiedersehen, und gute Besserung.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * The telephone, which is the hardest channel in any second language and
       * the one nobody practises: no face, no context, and a stranger who is
       * working through a list. `aalüte` is on the vocabulary page for exactly
       * this scene.
       */
      id: "appointment",
      reasons: ["everyday", "moving"],
      beats: [10],
      phrases: [
        { target: "Sind Sie scho bi eus gsi?", bridge: "Waren Sie schon bei uns?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Händ Sie d Versicherteecharte debii?", bridge: "Haben Sie die Versichertenkarte dabei?", direction: "hear", source: "idiotikon" },
        { target: "De Dokter isch grad am telefoniere.", bridge: "Der Arzt telefoniert gerade.", direction: "hear", grammar: "am-progressive", source: "idiotikon" },
        { target: "Mir gänd Ihne en Termin am Donnschtig.", bridge: "Wir geben Ihnen einen Termin am Donnerstag.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich lüt Ihne spööter no aa.", bridge: "Ich rufe Sie später noch an.", direction: "hear", source: "idiotikon" },
        { target: "Sit wänn händ Sie das?", bridge: "Seit wann haben Sie das?", direction: "hear", source: "idiotikon" },
        { target: "Ich möcht en Termin abmache.", bridge: "Ich möchte einen Termin vereinbaren.", direction: "say", source: "idiotikon" },
        { target: "Chönd Sie mir das ufschriibe?", bridge: "Können Sie mir das aufschreiben?", direction: "say", source: "idiotikon", skill: "clarify" },
        { target: "Ich mues dört no aalüte.", bridge: "Ich muss dort noch anrufen.", direction: "say", source: "idiotikon" },
        { target: "Guet, bis Donnschtig dänn.", bridge: "Gut, bis Donnerstag dann.", direction: "hear", source: "idiotikon" },
        { target: "Praxis Dokter Huber, grüezi.", bridge: "Praxis Doktor Huber, guten Tag.", direction: "hear", source: "idiotikon" },
        { target: "Um was gaht s?", bridge: "Worum geht es?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Mir sind di ganz Wuche uusbuecht.", bridge: "Wir sind die ganze Woche ausgebucht.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Chönd Sie au am Morge früe?", bridge: "Können Sie auch früh am Morgen?", direction: "hear", source: "idiotikon" },
        { target: "Ich setz Sie uf d Warteliste.", bridge: "Ich setze Sie auf die Warteliste.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Bitte säged Sie ab, wänn Sie nöd chönd.", bridge: "Bitte sagen Sie ab, wenn Sie nicht können.", direction: "hear", source: "idiotikon" },
        { target: "Blibed Sie churz dra.", bridge: "Bleiben Sie kurz dran.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Ich mues de Termin verschiebe.", bridge: "Ich muss den Termin verschieben.", direction: "say", source: "idiotikon" },
        { target: "Chönd Sie das bitte widerhole?", bridge: "Können Sie das bitte wiederholen?", direction: "say", source: "idiotikon", skill: "clarify" },
        { target: "Ich ha grad nöd verstande, wänn.", bridge: "Ich habe gerade nicht verstanden, wann.", direction: "say", grammar: "no-preterite", source: "idiotikon", skill: "clarify" },
      ],
    },

    {
      /**
       * The practice itself, one step past `appointment`. The telephone got you
       * a time; this is the desk, the waiting room and the consulting room, and
       * the questions arrive in the order a practice needs its answers.
       *
       * The same line as `care` holds here and for the same reason: nothing in
       * this scene names a condition, a medicine or a dose. The lines are the
       * frame a consultation happens in — what is asked, what you are told to
       * do with your body, what you are handed at the end — and what any of it
       * means medically belongs to the person in the room.
       */
      id: "doctor",
      reasons: ["everyday"],
      phrases: [
        { target: "Grüezi, händ Sie en Termin?", bridge: "Guten Tag, haben Sie einen Termin?", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ja, am halbi drüü bim Dokter Huber.", bridge: "Ja, um halb drei bei Doktor Huber.", direction: "say", source: "idiotikon" },
        { target: "Isch Ihri Adrässe no di gliich?", bridge: "Ist Ihre Adresse noch dieselbe?", direction: "hear", source: "idiotikon" },
        { target: "Nämed Sie no churz Platz im Wartzimmer.", bridge: "Nehmen Sie noch kurz Platz im Wartezimmer.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "De Dokter isch no bi eme andere Patiänt.", bridge: "Der Arzt ist noch bei einem anderen Patienten.", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Frau Novak, Sie chönd cho.", bridge: "Frau Novak, Sie können kommen.", direction: "hear", source: "idiotikon" },
        { target: "Was füert Sie zu eus?", bridge: "Was führt Sie zu uns?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Ich ha sit drüü Täg Fieber.", bridge: "Ich habe seit drei Tagen Fieber.", direction: "say", source: "idiotikon" },
        { target: "Händ Sie scho öppis gno?", bridge: "Haben Sie schon etwas genommen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Sind Sie uf öppis allergisch?", bridge: "Sind Sie auf etwas allergisch?", direction: "hear", source: "idiotikon" },
        { target: "Mached Sie bitte de Oberkörper frei.", bridge: "Machen Sie bitte den Oberkörper frei.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Atmed Sie tüüf ii.", bridge: "Atmen Sie tief ein.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Tuet s weh, wänn ich da drucke?", bridge: "Tut es weh, wenn ich hier drücke?", direction: "hear", source: "idiotikon" },
        { target: "Das isch nüt Schlimms.", bridge: "Das ist nichts Schlimmes.", direction: "hear", source: "idiotikon" },
        { target: "Ich schriib Ihne es Rezept.", bridge: "Ich schreibe Ihnen ein Rezept.", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Sie chönd s i de Apothek abhole.", bridge: "Sie können es in der Apotheke abholen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Wänn s nöd besser wird, chömed Sie wider.", bridge: "Wenn es nicht besser wird, kommen Sie wieder.", direction: "hear", source: "idiotikon" },
        { target: "Bruuched Sie es Arztzügnis für d Arbet?", bridge: "Brauchen Sie ein Arztzeugnis für die Arbeit?", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ja, für drüü Täg, bitte.", bridge: "Ja, für drei Tage, bitte.", direction: "say", source: "idiotikon" },
        { target: "Chönd Sie das bitte langsamer säge?", bridge: "Können Sie das bitte langsamer sagen?", direction: "say", source: "idiotikon", skill: "clarify" },
        { target: "Mues ich wider cho?", bridge: "Muss ich wieder kommen?", direction: "say", source: "idiotikon" },
        { target: "Guet Besserig!", bridge: "Gute Besserung!", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * Eating out. Four fixed questions and one that decides the bill —
       * «zäme oder separat» is asked once, quickly, and getting it wrong is
       * remembered by everybody at the table.
       */
      id: "restaurant",
      reasons: ["everyday"],
      beats: [10],
      phrases: [
        { target: "Händ Sie reserviert?", bridge: "Haben Sie reserviert?", direction: "hear", source: "idiotikon" },
        { target: "Was dörf s si?", bridge: "Was darf es sein?", direction: "hear", source: "idiotikon" },
        { target: "De Tisch dört äne isch frei.", bridge: "Der Tisch dort drüben ist frei.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Znacht git s ab sächsi.", bridge: "Abendessen gibt es ab sechs.", direction: "hear", source: "idiotikon" },
        { target: "Wänd Sie no en Kafi?", bridge: "Möchten Sie noch einen Kaffee?", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Zäme oder separat?", bridge: "Zusammen oder getrennt?", direction: "hear", source: "idiotikon" },
        { target: "Für mich es Mineral, bitte.", bridge: "Für mich ein Mineralwasser, bitte.", direction: "say", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Häts no öppis Vegetarischs?", bridge: "Gibt es noch etwas Vegetarisches?", direction: "say", source: "idiotikon" },
        { target: "Ich zale mit Charte.", bridge: "Ich zahle mit Karte.", direction: "say", source: "idiotikon" },
        { target: "Stimmt so, merci.", bridge: "Stimmt so, danke.", direction: "say", source: "idiotikon" },
        { target: "Isch alles rächt gsi?", bridge: "War alles in Ordnung?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "D Chuchi isch scho zue.", bridge: "Die Küche ist schon geschlossen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir händ hüt es Tagesmenü.", bridge: "Wir haben heute ein Tagesmenü.", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Das chunt mit Pommes oder Salat.", bridge: "Das kommt mit Pommes frites oder Salat.", direction: "hear", source: "idiotikon" },
        { target: "Wänd Sie no es Dessert?", bridge: "Möchten Sie noch ein Dessert?", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ich bring Ihne grad d Charte.", bridge: "Ich bringe Ihnen gleich die Karte.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "En Guete mitenand.", bridge: "Guten Appetit zusammen.", direction: "hear", source: "idiotikon" },
        { target: "Chönd mer bitte zale?", bridge: "Können wir bitte zahlen?", direction: "say", source: "idiotikon" },
        { target: "Ich hett gärn s Menü.", bridge: "Ich hätte gern das Menü.", direction: "say", grammar: "articles", source: "idiotikon", convention: "order-as-a-wish" },
        { target: "Hät s da Nüss drin?", bridge: "Sind da Nüsse drin?", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The Coiffeur: twenty minutes in a chair with somebody who talks while
       * working and asks every question to a mirror. Half of it is the cut and
       * half of it is the small talk, and the small talk is the half that is in
       * dialect.
       *
       * (Added 2026-11-26.)
       */
      id: "coiffeur",
      reasons: ["everyday"],
      beats: [12],
      phrases: [
        { target: "Grüezi, ich bi d Frau Novak.", bridge: "Guten Tag, ich bin Frau Novak.", direction: "say", source: "idiotikon" },
        { target: "Grüezi Frau Novak, händ Sie abgmacht?", bridge: "Guten Tag Frau Novak, haben Sie einen Termin vereinbart?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ja, am zwei.", bridge: "Ja, um zwei.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "Nämed Sie no en Momänt Platz.", bridge: "Nehmen Sie noch einen Moment Platz.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Möchted Sie öppis trinke?", bridge: "Möchten Sie etwas trinken?", direction: "hear", source: "idiotikon" },
        { target: "Gärn es Glas Wasser.", bridge: "Gerne ein Glas Wasser.", direction: "say", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Was mached mer hüt?", bridge: "Was machen wir heute?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Nur d Spitze schniide, bitte.", bridge: "Nur die Spitzen schneiden, bitte.", direction: "say", source: "idiotikon" },
        { target: "Wie churz dörf s si?", bridge: "Wie kurz darf es sein?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Nöd z churz, bitte.", bridge: "Nicht zu kurz, bitte.", direction: "say", source: "idiotikon" },
        { target: "Söll ich au wäsche?", bridge: "Soll ich auch waschen?", direction: "hear", source: "idiotikon" },
        { target: "Ja, bitte au wäsche.", bridge: "Ja, bitte auch waschen.", direction: "say", source: "idiotikon" },
        { target: "Isch s Wasser guet eso?", bridge: "Ist das Wasser gut so?", direction: "hear", source: "idiotikon" },
        { target: "Es isch ächli z heiss.", bridge: "Es ist ein bisschen zu heiss.", direction: "say", source: "idiotikon" },
        { target: "Sind Sie scho lang z Züri?", bridge: "Sind Sie schon lange in Zürich?", direction: "hear", source: "idiotikon" },
        { target: "Sit eme Jahr.", bridge: "Seit einem Jahr.", direction: "say", source: "idiotikon" },
        { target: "Und, gfallt s Ihne da?", bridge: "Und, gefällt es Ihnen hier?", direction: "hear", source: "idiotikon" },
        { target: "Ja, mir gfallt s guet.", bridge: "Ja, es gefällt mir gut.", direction: "say", source: "idiotikon" },
        { target: "Lueged Sie emal, isch es rächt eso?", bridge: "Schauen Sie einmal, ist es recht so?", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Hine no ächli chürzer, bitte.", bridge: "Hinten noch etwas kürzer, bitte.", direction: "say", source: "idiotikon" },
        { target: "Söll ich no föhne?", bridge: "Soll ich noch föhnen?", direction: "hear", source: "idiotikon" },
        { target: "Nei merci, das gaht eso.", bridge: "Nein danke, das geht so.", direction: "say", source: "idiotikon" },
        { target: "Das macht dänn füfzg Franke.", bridge: "Das macht dann fünfzig Franken.", direction: "hear", source: "idiotikon" },
        { target: "Chan ich mit Charte zale?", bridge: "Kann ich mit Karte zahlen?", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * Work, and the half of it that is not the work.
       *
       * The meeting runs in Standard German or English; the corridor, the
       * coffee machine and the moment something is actually decided do not.
       * That gap is the `employers` row on `/organisations`, and these are the
       * lines it is made of.
       */
      id: "at-work",
      reasons: ["work"],
      beats: [10],
      phrases: [
        { target: "Chasch mer schnäll hälfe?", bridge: "Kannst du mir kurz helfen?", direction: "hear", source: "idiotikon" },
        { target: "Mir händ am zähni e Sitzig.", bridge: "Wir haben um zehn eine Sitzung.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Das isch bis Friitig pressant.", bridge: "Das ist bis Freitag dringend.", direction: "hear", source: "idiotikon" },
        { target: "Häsch s Mail scho gläse?", bridge: "Hast du das Mail schon gelesen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Chumm, mir mached Pause.", bridge: "Komm, wir machen Pause.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Wänn häsch Fiirabig?", bridge: "Wann hast du Feierabend?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Bis morn dänn.", bridge: "Bis morgen dann.", direction: "hear", source: "idiotikon" },
        { target: "Ich bi am Namittag im Büro.", bridge: "Ich bin am Nachmittag im Büro.", direction: "say", source: "idiotikon" },
        { target: "Ich lüt em Chef grad aa.", bridge: "Ich rufe den Chef gleich an.", direction: "say", source: "idiotikon" },
        { target: "Ich mues no schnäll öppis fertig mache.", bridge: "Ich muss noch schnell etwas fertig machen.", direction: "say", source: "idiotikon" },
        { target: "Chasch das bis morn aaluege?", bridge: "Kannst du das bis morgen anschauen?", direction: "hear", source: "idiotikon", convention: "request-is-instruction" },
        { target: "De Chef isch hüt im Homeoffice.", bridge: "Der Chef ist heute im Homeoffice.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir sind no am plane.", bridge: "Wir planen noch.", direction: "hear", grammar: "am-progressive", source: "idiotikon" },
        { target: "Chasch mer s Dokumänt schicke?", bridge: "Kannst du mir das Dokument schicken?", direction: "hear", source: "idiotikon", convention: "request-is-instruction" },
        { target: "Das händ mir scho lang abgmacht.", bridge: "Das haben wir schon lange vereinbart.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Gömmer en Kafi go neh?", bridge: "Gehen wir einen Kaffee trinken?", direction: "hear", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Ich bi morn nöd im Büro.", bridge: "Ich bin morgen nicht im Büro.", direction: "hear", source: "idiotikon" },
        { target: "Tschau zäme, schöne Fiirabig.", bridge: "Tschüss zusammen, schönen Feierabend.", direction: "hear", source: "idiotikon" },
        { target: "Ich lueg mer s aa.", bridge: "Ich schaue es mir an.", direction: "say", source: "idiotikon" },
        { target: "Das schaff ich hüt nüme.", bridge: "Das schaffe ich heute nicht mehr.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The lunch table — the scene that prompted this product.
       *
       * It is last because it is hardest, and it is here because it is the one
       * §2 describes: the room switches to Standard German the moment it
       * notices you are struggling, which withdraws the exposure precisely
       * when it would help. Every line is what gets said before that switch.
       */
      id: "small-talk",
      reasons: ["work", "family"],
      beats: [10],
      phrases: [
        { target: "Wie isch s Wuchenend gsi?", bridge: "Wie war das Wochenende?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ganz guet, mir sind i de Bärge gsi.", bridge: "Ganz gut, wir waren in den Bergen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Was machsch am Wuchenend?", bridge: "Was machst du am Wochenende?", direction: "hear", source: "idiotikon" },
        { target: "Chunnsch mit go Zmittag ässe?", bridge: "Kommst du mit zum Mittagessen?", direction: "hear", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Mir gönd ame am zwölfi.", bridge: "Wir gehen normalerweise um zwölf.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Es hät hüt schöns Wätter.", bridge: "Es hat heute schönes Wetter.", direction: "hear", source: "idiotikon" },
        { target: "Häsch es schön gha?", bridge: "Hattest du es schön?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ich weiss no nöd.", bridge: "Ich weiss noch nicht.", direction: "say", source: "idiotikon" },
        { target: "Ich ha scho gesse, merci.", bridge: "Ich habe schon gegessen, danke.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Schöne Aabig no.", bridge: "Noch einen schönen Abend.", direction: "hear", source: "idiotikon" },
        { target: "Wo chunnsch ursprünglich här?", bridge: "Woher kommst du ursprünglich?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Wie lang bisch scho z Züri?", bridge: "Wie lange bist du schon in Zürich?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Verstaasch scho ächli Züridütsch?", bridge: "Verstehst du schon ein bisschen Zürichdeutsch?", direction: "hear", source: "idiotikon" },
        { target: "Mir sind am Sunntig go wandere.", bridge: "Wir sind am Sonntag wandern gegangen.", direction: "hear", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Hüt isch es mega heiss.", bridge: "Heute ist es sehr heiss.", direction: "hear", source: "idiotikon" },
        { target: "Häsch de Match geschter gseh?", bridge: "Hast du den Match gestern gesehen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Mir gönd no uf es Bier, chunnsch au?", bridge: "Wir gehen noch auf ein Bier, kommst du auch?", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Du redsch ja scho guet Dütsch!", bridge: "Du sprichst ja schon gut Deutsch!", direction: "hear", source: "idiotikon" },
        { target: "Ich bi sit zwei Jahr da.", bridge: "Ich bin seit zwei Jahren hier.", direction: "say", source: "idiotikon" },
        { target: "Chasch bitte ächli langsamer rede?", bridge: "Kannst du bitte etwas langsamer sprechen?", direction: "say", source: "idiotikon", skill: "clarify" },
      ],
    },

    {
      /**
       * The apéro — after work, after a meeting, in a courtyard once a year —
       * which is where a Zurich acquaintance actually starts. A glass in the
       * hand, nobody obliged to stay, and everybody in dialect, because nothing
       * here is official enough for Standard German.
       *
       * One line is here for what it does NOT mean. «Mer sött emal öppis zäme
       * mache» is warm and sincere and is not an invitation; the learner who
       * takes out a diary has misread the room. `indirect-no` is the whole
       * scene about that habit.
       */
      id: "apero",
      reasons: ["work", "family"],
      phrases: [
        { target: "Schön, dass Sie cho sind.", bridge: "Schön, dass Sie gekommen sind.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Nämed Sie sich es Glas.", bridge: "Nehmen Sie sich ein Glas.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Wiiss oder rot?", bridge: "Weiss oder rot?", direction: "hear", source: "idiotikon" },
        { target: "Für mich lieber öppis ohni Alkohol.", bridge: "Für mich lieber etwas ohne Alkohol.", direction: "say", source: "idiotikon" },
        { target: "Proscht zäme!", bridge: "Prost zusammen!", direction: "hear", source: "idiotikon" },
        { target: "Mir händ eus no nöd kännegleert.", bridge: "Wir haben uns noch nicht kennengelernt.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ich bi de Reto.", bridge: "Ich bin Reto.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mich au, freut mi.", bridge: "Mich auch, freut mich.", direction: "say", source: "idiotikon" },
        { target: "Duzed mer eus?", bridge: "Duzen wir uns?", direction: "hear", source: "idiotikon" },
        { target: "Ich bi d Nachberin vom zweite Stock.", bridge: "Ich bin die Nachbarin aus dem zweiten Stock.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Ah, Sie sind die mit em Velo.", bridge: "Ah, Sie sind die mit dem Velo.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Was mached Sie beruflich?", bridge: "Was machen Sie beruflich?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Wie gfallt s Ihne z Züri?", bridge: "Wie gefällt es Ihnen in Zürich?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Sehr guet, nur d Sprooch isch no schwirig.", bridge: "Sehr gut, nur die Sprache ist noch schwierig.", direction: "say", source: "idiotikon" },
        { target: "Das chunt scho, gäll.", bridge: "Das kommt schon, nicht wahr.", direction: "hear", grammar: "modal-particles", source: "idiotikon" },
        { target: "Probiered Sie emal die Chüechli.", bridge: "Probieren Sie einmal diese Küchlein.", direction: "hear", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Die sind sälber gmacht.", bridge: "Die sind selbst gemacht.", direction: "hear", source: "idiotikon" },
        { target: "Chunnsch nöchscht Wuche au as Quartierfescht?", bridge: "Kommst du nächste Woche auch ans Quartierfest?", direction: "hear", source: "idiotikon" },
        { target: "Mer sött emal öppis zäme mache.", bridge: "Man sollte einmal etwas zusammen machen.", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Gärn, das wär schön.", bridge: "Gerne, das wäre schön.", direction: "say", grammar: "subjunctive", source: "idiotikon" },
        { target: "Ich mues langsam gah.", bridge: "Ich muss langsam gehen.", direction: "say", source: "idiotikon" },
        { target: "Chumm guet hei!", bridge: "Komm gut nach Hause!", direction: "hear", grammar: "imperative", source: "idiotikon" },
      ],
    },

    {
      /**
       * When no does not sound like no.
       *
       * Every line here is grammatically transparent and still misread, which
       * is why this is a scene rather than a vocabulary entry: «Das isch ächli
       * schwierig» has no hard word in it. What a learner lacks is the
       * convention that a Zurich refusal is usually delivered as a difficulty,
       * a postponement or an intention to think — and the German reader, who
       * takes each at its word, waits for an answer that was already given.
       *
       * The bridges translate the words, not the meaning, on purpose. A gloss
       * reading "no" would teach the convention as a rule, and it is not one:
       * sometimes «mer luegt» really does mean the speaker will look. The
       * scene's own page says what the lines usually carry; the lines say what
       * was said.
       */
      id: "indirect-no",
      reasons: ["work"],
      phrases: [
        { target: "Mer chönnt sich das überlegge.", bridge: "Man könnte sich das überlegen.", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Das isch ächli schwirig.", bridge: "Das ist etwas schwierig.", direction: "hear", source: "idiotikon" },
        { target: "Das müesst mer no aaluege.", bridge: "Das müsste man noch anschauen.", direction: "hear", source: "idiotikon" },
        { target: "Ich weiss nöd, öb das gaht.", bridge: "Ich weiss nicht, ob das geht.", direction: "hear", source: "idiotikon" },
        { target: "Das isch nöd ganz eifach.", bridge: "Das ist nicht ganz einfach.", direction: "hear", source: "idiotikon" },
        { target: "Das chunt drufaa.", bridge: "Das kommt darauf an.", direction: "hear", source: "idiotikon" },
        { target: "Mer luegt dänn.", bridge: "Man schaut dann.", direction: "hear", source: "idiotikon" },
        { target: "Ja, ja, mal luege.", bridge: "Ja, ja, mal schauen.", direction: "hear", source: "idiotikon" },
        { target: "Das isch sicher e gueti Idee, aber …", bridge: "Das ist sicher eine gute Idee, aber …", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ich mues das no mit em Team bespräche.", bridge: "Ich muss das noch mit dem Team besprechen.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Das isch im Momänt grad nöd so günschtig.", bridge: "Das ist im Moment gerade nicht so günstig.", direction: "hear", source: "idiotikon" },
        { target: "Mir händ das früener au scho probiert.", bridge: "Wir haben das früher auch schon versucht.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Das wär dänn scho no ächli vill.", bridge: "Das wäre dann schon noch ein bisschen viel.", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Ich wett nöd unhöflich si, aber …", bridge: "Ich möchte nicht unhöflich sein, aber …", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Villicht es anders Mal.", bridge: "Vielleicht ein andermal.", direction: "hear", source: "idiotikon" },
        { target: "Heisst das eher Nei?", bridge: "Heisst das eher Nein?", direction: "say", source: "idiotikon" },
        { target: "Ich verstah. Wänn chönnt s dänn gah?", bridge: "Ich verstehe. Wann könnte es dann gehen?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Das wär mir leider ächli z vill.", bridge: "Das wäre mir leider etwas zu viel.", direction: "say", grammar: "subjunctive", source: "idiotikon" },
        { target: "Ich überlegg mer s no.", bridge: "Ich überlege es mir noch.", direction: "say", source: "idiotikon" },
        { target: "Merci, aber ich lah s lieber.", bridge: "Danke, aber ich lasse es lieber.", direction: "say", source: "idiotikon" },
        { target: "Kei Stress, es pressiert nöd.", bridge: "Kein Stress, es eilt nicht.", direction: "hear", source: "idiotikon" },
        { target: "Mer chönd s ja emal probiere.", bridge: "Wir können es ja einmal versuchen.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * The kindergarten, and the reason it is on this list rather than on a
       * roadmap.
       *
       * Kindergarten in the canton of Zurich is conducted in DIALECT — the
       * electorate decided that in 2011 — so a parent who learned Standard
       * German cannot follow their own child's school language, and discovers
       * it at the parents' evening in front of everybody. That is the
       * `schools` row on `/organisations`, and it aims at the parents rather
       * than the children for the same reason.
       */
      id: "school-parents",
      reasons: ["family"],
      beats: [10],
      phrases: [
        { target: "De Kindsgi fangt am achti aa.", bridge: "Der Kindergarten fängt um acht an.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Mir händ am Zischtig en Elterenaabig.", bridge: "Wir haben am Dienstag einen Elternabend.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Bringed Sie bitte Finkeli mit.", bridge: "Bringen Sie bitte Hausschuhe mit.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "S Chind hät hüt ächli gweint.", bridge: "Das Kind hat heute ein bisschen geweint.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Im Kindsgi redt mer Mundart.", bridge: "Im Kindergarten spricht man Mundart.", direction: "hear", source: "idiotikon" },
        { target: "Häsch d Znüni-Box debii?", bridge: "Hast du die Znüni-Box dabei?", direction: "hear", source: "idiotikon" },
        { target: "Mir gsehnd eus am Elterenaabig.", bridge: "Wir sehen uns am Elternabend.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Chan s Chind hüt früener hei?", bridge: "Kann das Kind heute früher nach Hause?", direction: "say", source: "idiotikon" },
        { target: "Wänn isch de Uusflug?", bridge: "Wann ist der Ausflug?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Merci für d Rückmäldig.", bridge: "Danke für die Rückmeldung.", direction: "say", source: "idiotikon" },
        { target: "D Chind gönd hüt in Wald.", bridge: "Die Kinder gehen heute in den Wald.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Bitte gäbed Sie Rägechleider mit.", bridge: "Bitte geben Sie Regenkleider mit.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Si hät hüt schön mitgmacht.", bridge: "Sie hat heute schön mitgemacht.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "S Znüni sött gsund si.", bridge: "Das Znüni sollte gesund sein.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Es hät Lüüs im Kindsgi.", bridge: "Es gibt Läuse im Kindergarten.", direction: "hear", source: "idiotikon" },
        { target: "Er isch hüt ächli müed gsi.", bridge: "Er war heute ein bisschen müde.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Chönd Sie das bis am Friitig underschriibe?", bridge: "Können Sie das bis Freitag unterschreiben?", direction: "hear", source: "idiotikon" },
        { target: "D Chind lauffed elei hei.", bridge: "Die Kinder gehen allein nach Hause.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Wie gaht s ihm im Kindsgi?", bridge: "Wie geht es ihm im Kindergarten?", direction: "say", source: "idiotikon" },
        { target: "Ich hol si am zwölfi ab.", bridge: "Ich hole sie um zwölf ab.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The Badi — the public pool on the lake or the river, where a Zurich
       * summer is spent. At the till it is prices and lockers; on the lawn it is
       * strangers asking whether the place is free and a lifeguard saying what
       * is not allowed.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): Becki 4,1113.
       *
       * (Added 2026-11-26.)
       */
      id: "badi",
      reasons: ["everyday", "family"],
      beats: [10],
      phrases: [
        { target: "Grüezi, eimal Erwachseni und eis Chind.", bridge: "Guten Tag, einmal Erwachsene und ein Kind.", direction: "say", source: "idiotikon" },
        { target: "Wie alt isch s Chind?", bridge: "Wie alt ist das Kind?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Füf Jahr alt.", bridge: "Fünf Jahre alt.", direction: "say", source: "idiotikon" },
        { target: "Dänn zalt s no nüt.", bridge: "Dann zahlt es noch nichts.", direction: "hear", source: "idiotikon" },
        { target: "Das macht acht Franke.", bridge: "Das macht acht Franken.", direction: "hear", source: "idiotikon" },
        { target: "Wo sind d Garderobe?", bridge: "Wo sind die Garderoben?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Grad da hine, rächts.", bridge: "Gleich hier hinten, rechts.", direction: "hear", grammar: "directions", source: "idiotikon" },
        { target: "Für s Chäschtli bruuched Sie zwei Franke.", bridge: "Für das Kästchen brauchen Sie zwei Franken.", direction: "hear", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Isch s Wasser hüt warm?", bridge: "Ist das Wasser heute warm?", direction: "say", source: "idiotikon" },
        { target: "Zweiezwänzg Grad, es isch herrlich.", bridge: "Zweiundzwanzig Grad, es ist herrlich.", direction: "hear", source: "idiotikon" },
        { target: "Isch da no frei?", bridge: "Ist hier noch frei?", direction: "hear", source: "idiotikon" },
        { target: "Ja, hocked Sie nume ane.", bridge: "Ja, setzen Sie sich nur hin.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Chönd Sie churz uf mini Sache luege?", bridge: "Können Sie kurz auf meine Sachen schauen?", direction: "hear", source: "idiotikon" },
        { target: "Sicher, ich bi no lang da.", bridge: "Sicher, ich bin noch lange hier.", direction: "say", source: "idiotikon" },
        { target: "Da dörf mer nöd ine gumpe.", bridge: "Hier darf man nicht hineinspringen.", direction: "hear", source: "idiotikon" },
        { target: "D Chind müend bi de Eltere blibe.", bridge: "Die Kinder müssen bei den Eltern bleiben.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Exgüsi, das han ich nöd gseh.", bridge: "Entschuldigung, das habe ich nicht gesehen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Kei Problem, s Chinderbecki isch dört äne.", bridge: "Kein Problem, das Kinderbecken ist dort drüben.", direction: "hear", source: "idiotikon" },
        { target: "Wie tüüf isch s Wasser da?", bridge: "Wie tief ist das Wasser hier?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Da chan mer no stah.", bridge: "Hier kann man noch stehen.", direction: "hear", source: "idiotikon" },
        { target: "Am sibni mached mer zue.", bridge: "Um sieben schliessen wir.", direction: "hear", grammar: "clock-time", source: "idiotikon" },
      ],
    },

    {
      /**
       * A first evening at a club. The Verein is how people in a Swiss town come
       * to know each other, and its first rule is said in the first minute: here
       * everybody is «du». After that it is when, how much, and what you bring
       * to the summer party.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): Bītrag 14,429.
       *
       * (Added 2026-11-26.)
       */
      id: "verein",
      reasons: ["family", "everyday"],
      beats: [10],
      phrases: [
        { target: "Hoi, bisch du zum erschte Mal da?", bridge: "Hallo, bist du zum ersten Mal hier?", direction: "hear", source: "idiotikon" },
        { target: "Ja, ich wett emal cho luege.", bridge: "Ja, ich möchte einmal vorbeischauen.", direction: "say", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Schön, mir sind per Du da.", bridge: "Schön, wir sind hier per Du.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich bi d Vreni, ich mache d Kasse.", bridge: "Ich bin Vreni, ich mache die Kasse.", direction: "hear", grammar: "names-article", source: "idiotikon" },
        { target: "Freut mi, ich bi d Elena.", bridge: "Freut mich, ich bin Elena.", direction: "say", grammar: "names-article", source: "idiotikon" },
        { target: "Mir träffed eus jede Donnschtig am achti.", bridge: "Wir treffen uns jeden Donnerstag um acht.", direction: "hear", grammar: "clock-time", source: "idiotikon" },
        { target: "Nach em Training gömmer ame no öppis go trinke.", bridge: "Nach dem Training gehen wir normalerweise noch etwas trinken.", direction: "hear", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Was choschtet s, wänn mer mitmacht?", bridge: "Was kostet es, wenn man mitmacht?", direction: "say", source: "idiotikon" },
        { target: "De Jahresbiitrag isch achtzg Franke.", bridge: "Der Jahresbeitrag ist achtzig Franken.", direction: "hear", source: "idiotikon" },
        { target: "Chasch aber zerscht drüümal cho luege.", bridge: "Du kannst aber zuerst dreimal schauen kommen.", direction: "hear", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Mues ich öppis mitbringe?", bridge: "Muss ich etwas mitbringen?", direction: "say", source: "idiotikon" },
        { target: "Nur Turnschue und öppis z trinke.", bridge: "Nur Turnschuhe und etwas zu trinken.", direction: "hear", source: "idiotikon" },
        { target: "Im Summer mached mer es Grillfescht.", bridge: "Im Sommer machen wir ein Grillfest.", direction: "hear", source: "idiotikon" },
        { target: "Da bringt jede öppis mit.", bridge: "Da bringt jeder etwas mit.", direction: "hear", source: "idiotikon" },
        { target: "Ich cha en Salat mache.", bridge: "Ich kann einen Salat machen.", direction: "say", source: "idiotikon" },
        { target: "Mir sueched no öpper für s Buffet.", bridge: "Wir suchen noch jemanden für das Buffet.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Hilfsch au mit bim Ufstelle?", bridge: "Hilfst du auch beim Aufstellen mit?", direction: "hear", source: "idiotikon" },
        { target: "Gärn, wänn fanged mer aa?", bridge: "Gern, wann fangen wir an?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Am Samschtig am zwei bim Schuelhuus.", bridge: "Am Samstag um zwei beim Schulhaus.", direction: "hear", grammar: "clock-time", source: "idiotikon" },
        { target: "Guet, ich bi debii.", bridge: "Gut, ich bin dabei.", direction: "say", source: "idiotikon" },
        { target: "Super, dänn bis am Donnschtig!", bridge: "Super, dann bis Donnerstag!", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * STOPPED BY THE POLICE, from the side of the person stopped: the
       * papers, where you live, since when, and the sentence that matters
       * most, that you did not understand and need it said again.
       *
       * SAFETY-CRITICAL (`safety`): a misunderstanding here costs more than
       * anywhere else in the course. No speaker of the variety has read these
       * lines; the scene says so above its first line.
       *
       * Every word but one is said in another scene of the course already.
       * Checked in the Idiotikon register (2026-12-03): Polizī 4,1184.
       */
      id: "police-stop",
      reasons: ["everyday", "moving"],
      safety: true,
      phrases: [
        { target: "Grüezi, Polizei. Händ Sie en Uuswiis debii?", bridge: "Guten Tag, Polizei. Haben Sie einen Ausweis dabei?", direction: "hear", source: "idiotikon" },
        { target: "Ja, da isch mini ID.", bridge: "Ja, hier ist meine ID.", direction: "say", source: "idiotikon" },
        { target: "Wo sind Sie deheim?", bridge: "Wo sind Sie zu Hause?", direction: "hear", source: "idiotikon" },
        { target: "Ich wohne z Züri.", bridge: "Ich wohne in Zürich.", direction: "say", source: "idiotikon" },
        { target: "Wie lang sind Sie scho i de Schwiiz?", bridge: "Wie lange sind Sie schon in der Schweiz?", direction: "hear", source: "idiotikon" },
        { target: "Ich bi sit zwei Jahr da.", bridge: "Ich bin seit zwei Jahren hier.", direction: "say", source: "idiotikon" },
        { target: "Was mached Sie da?", bridge: "Was machen Sie hier?", direction: "hear", source: "idiotikon" },
        { target: "Ich bi am warte uf min Maa.", bridge: "Ich warte auf meinen Mann.", direction: "say", source: "idiotikon" },
        { target: "Ich verstah Sie nöd guet.", bridge: "Ich verstehe Sie nicht gut.", direction: "say", source: "idiotikon" },
        { target: "Chönd Sie das bitte langsamer säge?", bridge: "Können Sie das bitte langsamer sagen?", direction: "say", source: "idiotikon", skill: "clarify" },
        { target: "Kei Problem. Händ Sie öppis gseh?", bridge: "Kein Problem. Haben Sie etwas gesehen?", direction: "hear", source: "idiotikon" },
        { target: "Nei, ich ha nüt gseh.", bridge: "Nein, ich habe nichts gesehen.", direction: "say", source: "idiotikon" },
        { target: "Chönd Sie mir Ihri Nummere gä?", bridge: "Können Sie mir Ihre Nummer geben?", direction: "hear", source: "idiotikon" },
        { target: "Mues ich no öppis underschriibe?", bridge: "Muss ich noch etwas unterschreiben?", direction: "say", source: "idiotikon" },
        { target: "Nei, das isch alles. Merci, en schöne Tag.", bridge: "Nein, das ist alles. Danke, einen schönen Tag.", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * CALLING 144, from the side of the caller: where, what happened,
       * whether the person is awake and breathing, and staying on the line.
       * The order is the dispatcher's, who asks where before what.
       *
       * SAFETY-CRITICAL, and unread by a speaker of the variety, like
       * `police-stop`. The scene also says the one thing that matters more
       * than any line: in a real emergency, call and speak whatever language
       * you have.
       *
       * Words outside the course checked in the Idiotikon register
       * (2026-12-03): Nōtfall 1,742; Antwort 16,1693; ātmeⁿ 1,588; Telefōn
       * 12,1438. «Ambulanz» is not in the register: a modern word, written as
       * in Swiss Standard German.
       */
      id: "emergency-call",
      reasons: ["everyday", "moving"],
      safety: true,
      phrases: [
        { target: "Grüezi, wo isch de Notfall?", bridge: "Guten Tag, wo ist der Notfall?", direction: "hear", source: "idiotikon" },
        { target: "Ich bi bim Bahnhof, bi de Apothek.", bridge: "Ich bin beim Bahnhof, bei der Apotheke.", direction: "say", source: "idiotikon" },
        { target: "Was isch passiert?", bridge: "Was ist passiert?", direction: "hear", source: "idiotikon" },
        { target: "En Maa isch umgheit und staht nüme uf.", bridge: "Ein Mann ist umgefallen und steht nicht mehr auf.", direction: "say", source: "idiotikon" },
        { target: "Isch er wach? Seit er öppis?", bridge: "Ist er wach? Sagt er etwas?", direction: "hear", source: "idiotikon" },
        { target: "Nei, er git kei Antwort.", bridge: "Nein, er gibt keine Antwort.", direction: "say", source: "idiotikon" },
        { target: "Atmet er no?", bridge: "Atmet er noch?", direction: "hear", source: "idiotikon" },
        { target: "Ja, er atmet no.", bridge: "Ja, er atmet noch.", direction: "say", source: "idiotikon" },
        { target: "Blibed Sie bi ihm. D Ambulanz chunt grad.", bridge: "Bleiben Sie bei ihm. Die Ambulanz kommt gleich.", direction: "hear", source: "idiotikon" },
        { target: "Wie lang gaht das öppe?", bridge: "Wie lange dauert das etwa?", direction: "say", source: "idiotikon" },
        { target: "Öppe zäh Minute. Wie heissed Sie?", bridge: "Etwa zehn Minuten. Wie heissen Sie?", direction: "hear", source: "idiotikon" },
        { target: "Min Name isch Novak.", bridge: "Mein Name ist Novak.", direction: "say", source: "idiotikon" },
        { target: "Und Ihri Nummere?", bridge: "Und Ihre Nummer?", direction: "hear", source: "idiotikon" },
        { target: "Blibed Sie am Telefon, bis d Ambulanz da isch.", bridge: "Bleiben Sie am Telefon, bis die Ambulanz da ist.", direction: "hear", source: "idiotikon" },
      ],
    },
    {
      /**
       * THE EMERGENCY DEPARTMENT AS THE PATIENT. The same exchange as the
       * hospital pack's `emergency`, line for line, with the roles turned
       * round: there the learner asks and the patient answers, here the
       * learner is the one who slipped on the stairs. No line is new, so no
       * word is either; what is new is which half the learner has to say.
       *
       * SAFETY-CRITICAL, and unread by a speaker of the variety.
       */
      id: "emergency-patient",
      reasons: ["everyday", "moving"],
      safety: true,
      beats: [10],
      phrases: [
        { target: "Grüezi, was isch passiert?", bridge: "Guten Tag, was ist passiert?", direction: "hear", source: "idiotikon" },
        { target: "Ich bi uf de Stäge usgrutscht.", bridge: "Ich bin auf der Treppe ausgerutscht.", direction: "say", source: "idiotikon" },
        { target: "Jetzt chan ich fascht nüme lauffe.", bridge: "Jetzt kann ich fast nicht mehr gehen.", direction: "say", source: "idiotikon" },
        { target: "Wo tuet s Ihne weh?", bridge: "Wo tut es Ihnen weh?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Da am Fuess. Er isch ganz gschwulle.", bridge: "Hier am Fuss. Er ist ganz geschwollen.", direction: "say", source: "idiotikon" },
        { target: "Sit wänn händ Sie die Schmerze?", bridge: "Seit wann haben Sie diese Schmerzen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Sit geschter am Aabig.", bridge: "Seit gestern Abend.", direction: "say", source: "idiotikon" },
        { target: "Ich han tänkt, es gaht vo sälber verbi.", bridge: "Ich habe gedacht, es geht von selbst vorbei.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Chönd Sie de Fuess bewege?", bridge: "Können Sie den Fuss bewegen?", direction: "hear", source: "idiotikon" },
        { target: "Nur ächli, susch tuet s z fescht weh.", bridge: "Nur ein bisschen, sonst tut es zu stark weh.", direction: "say", source: "idiotikon" },
        { target: "Händ Sie Ihri Versicherigscharte debii?", bridge: "Haben Sie Ihre Versicherungskarte dabei?", direction: "hear", source: "idiotikon" },
        { target: "Ja, si isch i de Täsche.", bridge: "Ja, sie ist in der Tasche.", direction: "say", source: "idiotikon" },
        { target: "Sind Sie uf öppis allergisch?", bridge: "Sind Sie auf etwas allergisch?", direction: "hear", source: "idiotikon" },
        { target: "Nöd dass ich wüsst.", bridge: "Nicht dass ich wüsste.", direction: "say", source: "idiotikon" },
        { target: "Mues ich lang warte?", bridge: "Muss ich lange warten?", direction: "say", source: "idiotikon" },
        { target: "Sie müend leider ächli warte.", bridge: "Sie müssen leider etwas warten.", direction: "hear", source: "idiotikon" },
        { target: "Wie lang gaht s öppe?", bridge: "Wie lange dauert es ungefähr?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Ich chan s nöd gnau säge, villicht e Stund.", bridge: "Ich kann es nicht genau sagen, vielleicht eine Stunde.", direction: "hear", source: "idiotikon" },
        { target: "Mini Frau chunt grad no.", bridge: "Meine Frau kommt gleich noch.", direction: "say", source: "idiotikon" },
        { target: "Bitte mälded Sie sich, wänn s schlächter wird.", bridge: "Bitte melden Sie sich, wenn es schlimmer wird.", direction: "hear", source: "idiotikon" },
      ],
    },
  ],
};
