import type { SituationPack } from "../pack.ts";

/**
 * Care and nursing homes, in Zurich German.
 *
 * WHY THIS DOMAIN FIRST, out of the six on `/organisations`.
 *
 * Because it is the one where the gap is not an inconvenience. A resident with
 * dementia loses her second languages first, and what is left is the Zurich
 * German of her childhood; the carer on the late shift arrived two years ago
 * and learned Standard German, which is the variety nobody on that corridor is
 * speaking. Somebody who is not understood is not merely uncomfortable — they
 * are misread. Pain becomes agitation. A request becomes resistance.
 *
 * That is also why the page carrying these lines had to come before the page
 * selling them: `sectors.ts` already told a Heimleitung that Heidi "practises
 * the sentences that are actually said on your ward", and until this file
 * existed there were forty-eight words in the product and not one of them was
 * said on a ward. A claim with nothing behind it is the §8 failure, and it was
 * ours.
 *
 * WHAT IS IN HERE AND WHAT IS NOT.
 *
 * These are ordinary shift sentences, written for this product in the house
 * spelling, using the vocabulary and the structures the variety pack already
 * teaches. They are not transcribed from a ward, not lifted from a phrasebook,
 * and not a corpus. Every one of them passes the deterministic gate — the
 * contract test runs `check()` over all of them, so a Bernese vowel or a
 * Bernese negation fails the build rather than reaching somebody who could
 * not detect it.
 *
 * What they have NOT had is a native speaker's eye, and `provenance` says so
 * in the data rather than in a comment, so the page says it too. Every line
 * here is defensible; "defensible" is not the same word as "checked", and the
 * one population that cannot tell the difference is the one this file is for.
 *
 * WHAT IS DELIBERATELY ABSENT. No clinical vocabulary, no medication names, no
 * symptom lists, no anything that would read as instruction about care. Heidi
 * teaches a language. The professional judgement in this room belongs to the
 * person holding it, and a language product that starts annotating what a
 * symptom means has quietly become a medical device with none of the duties.
 */
export const CARE: SituationPack = {
  id: "care",
  variety: "gsw-u-sd-chzh",

  /**
   * Not yet read by a speaker of this variety, and the page prints that.
   *
   * The honest sequence is: write it, gate it, ship it saying what it is, and
   * flip this the day a named person has read every line. Shipping it silent
   * would be the cheaper order and it would make the product's central promise
   * — that you can trust the variety because you cannot check it yourself —
   * into something we say rather than something we do.
   */
  provenance: { nativeReviewed: false },

  situations: [
    {
      /**
       * The handover, which is the only one of these a learner can prepare for
       * and the one that decides the whole shift. It is also the fastest
       * speech on the ward: colleague to colleague, nothing slowed down for
       * anybody, and no resident present whose presence would make somebody
       * switch to Standard German. §2's trap, in its purest form.
       */
      id: "handover",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Si hät d Nacht guet gschlafe.", bridge: "Sie hat die Nacht gut geschlafen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Er isch am Morge scho wach gsi.", bridge: "Er war am Morgen schon wach.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Mir händ em Herr Meier s Zmorge scho brocht.", bridge: "Wir haben Herrn Meier das Frühstück schon gebracht.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "D Frau Keller hät geschter fascht nüt gesse.", bridge: "Frau Keller hat gestern fast nichts gegessen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Si isch am warte uf d Tochter.", bridge: "Sie wartet auf die Tochter.", direction: "hear", grammar: "am-progressive", source: "idiotikon" },
        { target: "De Dokter chunt am zähni.", bridge: "Der Arzt kommt um zehn.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Chasch du hüt Namittag bi ere verbiluege?", bridge: "Kannst du heute Nachmittag bei ihr vorbeischauen?", direction: "hear", grammar: "pronoun-clitics", source: "idiotikon" },
        // `geschter`, not `gschtern`: the pack's own grammar examples spell it
        // that way («Ich bi geschter hei gange»), and the orthography note
        // promises a learner meets the same word the same way twice. There is
        // no standard to be wrong against here, which is exactly why the house
        // spelling has to be kept by hand.
        { target: "S Zimmer, wo mir geschter gruumt händ, isch parat.", bridge: "Das Zimmer, das wir gestern geräumt haben, ist bereit.", direction: "hear", grammar: "wo-relative", source: "idiotikon" },
        { target: "Häsch das scho ufgschriebe?", bridge: "Hast du das schon aufgeschrieben?", direction: "hear", source: "idiotikon" },
        { target: "Ich gang go luege.", bridge: "Ich gehe nachschauen.", direction: "say", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "D Frau Keller hät i de Nacht zweimal glütet.", bridge: "Frau Keller hat in der Nacht zweimal geläutet.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Er isch hüt ächli verwirrt.", bridge: "Er ist heute etwas verwirrt.", direction: "hear", source: "idiotikon" },
        { target: "D Tochter chunt am Namittag verbi.", bridge: "Die Tochter kommt am Nachmittag vorbei.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Si hät gseit, si well hüt nöd dusche.", bridge: "Sie hat gesagt, sie wolle heute nicht duschen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Mir sind hüt nur zu dritt.", bridge: "Wir sind heute nur zu dritt.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Chasch du s Zimmer vieri überneh?", bridge: "Kannst du Zimmer vier übernehmen?", direction: "hear", source: "idiotikon" },
        { target: "D Familie isch informiert.", bridge: "Die Familie ist informiert.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Si isch geschter fascht umgheit.", bridge: "Sie wäre gestern fast gestürzt.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Isch no öppis Bsunders?", bridge: "Gibt es noch etwas Besonderes?", direction: "say", source: "idiotikon" },
        { target: "Guet, das mach ich.", bridge: "Gut, das mache ich.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The morning. Short sentences said while both hands are busy, which is
       * why so many of them are `say`: this is the scene where replying in
       * Standard German is not the neutral option §1 describes, because the
       * person being washed is frightened and a switch of language reads as a
       * switch of person.
       */
      id: "morning-care",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Guete Morge, sind Sie scho wach?", bridge: "Guten Morgen, sind Sie schon wach?", direction: "say", source: "idiotikon" },
        { target: "Chömed Sie, ich hilf Ihne uf.", bridge: "Kommen Sie, ich helfe Ihnen auf.", direction: "say", source: "idiotikon" },
        { target: "Wänd Sie hüt dusche oder lieber nume wäsche?", bridge: "Möchten Sie heute duschen oder lieber nur waschen?", direction: "say", source: "idiotikon" },
        { target: "Langsam, mir händ Ziit.", bridge: "Langsam, wir haben Zeit.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich bi grad am Bett mache.", bridge: "Ich mache gerade das Bett.", direction: "say", grammar: "am-progressive", source: "idiotikon" },
        { target: "Tuet das weh?", bridge: "Tut das weh?", direction: "say", source: "idiotikon" },
        { target: "Ich mag hüt nöd ufstah.", bridge: "Ich mag heute nicht aufstehen.", direction: "hear", source: "idiotikon" },
        { target: "S Wasser isch z chalt.", bridge: "Das Wasser ist zu kalt.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Wo isch mis Chleidli?", bridge: "Wo ist mein Kleidchen?", direction: "hear", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Ich chume grad zrugg.", bridge: "Ich komme gleich zurück.", direction: "say", source: "idiotikon" },
        { target: "Händ Sie guet gschlafe?", bridge: "Haben Sie gut geschlafen?", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Nei, gar nöd.", bridge: "Nein, überhaupt nicht.", direction: "hear", source: "idiotikon" },
        { target: "Ich mach s Fänschter ächli uf.", bridge: "Ich mache das Fenster ein bisschen auf.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Mir isch chalt.", bridge: "Mir ist kalt.", direction: "hear", source: "idiotikon" },
        { target: "Wele Pulli wänd Sie hüt aalege?", bridge: "Welchen Pullover möchten Sie heute anziehen?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Dä blau, bitte.", bridge: "Den blauen, bitte.", direction: "hear", source: "idiotikon" },
        { target: "Ich cha das sälber.", bridge: "Ich kann das selber.", direction: "hear", source: "idiotikon" },
        { target: "Guet, mached Sie nume.", bridge: "Gut, machen Sie nur.", direction: "say", source: "idiotikon" },
        { target: "Wo isch mini Brülle?", bridge: "Wo ist meine Brille?", direction: "hear", source: "idiotikon" },
        { target: "Si liit uf em Nachttischli.", bridge: "Sie liegt auf dem Nachttisch.", direction: "say", grammar: "diminutive-li", source: "idiotikon" },
      ],
    },

    {
      /**
       * Washing and dressing, with the asking in it. The morning scene has the
       * sentences said while both hands are busy; this one has the ones said
       * before a hand is laid on anybody: may I, is this right, tell me when to
       * stop. And it has what a person says who wants to do the last button
       * herself.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): Strǟl 11,2215; Wäschlumpeⁿ 3,1281; Hemd 2,1297; pīnlich 4,1308.
       *
       * (Added 2026-11-26.)
       */
      id: "washing-dressing",
      reasons: ["care"],
      beats: [12],
      phrases: [
        { target: "Dörf ich Ihne bim Wäsche hälfe?", bridge: "Darf ich Ihnen beim Waschen helfen?", direction: "say", source: "idiotikon" },
        { target: "Ja, de Rugge chan ich nüme sälber wäsche.", bridge: "Ja, den Rücken kann ich nicht mehr selbst waschen.", direction: "hear", source: "idiotikon" },
        { target: "Ich mach zerscht d Tür zue.", bridge: "Ich mache zuerst die Tür zu.", direction: "say", source: "idiotikon" },
        { target: "Isch s Wasser eso rächt?", bridge: "Ist das Wasser so recht?", direction: "say", source: "idiotikon" },
        { target: "Es dörf no ächli wärmer si.", bridge: "Es darf noch etwas wärmer sein.", direction: "hear", source: "idiotikon" },
        { target: "Ich wäsche Ihne jetzt de Rugge.", bridge: "Ich wasche Ihnen jetzt den Rücken.", direction: "say", source: "idiotikon" },
        { target: "S Gsicht wäsch ich sälber.", bridge: "Das Gesicht wasche ich selbst.", direction: "hear", source: "idiotikon" },
        { target: "Guet, da isch de Wäschlumpe.", bridge: "Gut, hier ist der Waschlappen.", direction: "say", source: "idiotikon" },
        { target: "Gänd Sie mer bitte s Tuech.", bridge: "Geben Sie mir bitte das Tuch.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Ich decke Sie grad zue.", bridge: "Ich decke Sie gleich zu.", direction: "say", source: "idiotikon" },
        { target: "Das isch mer ächli piinlich.", bridge: "Das ist mir etwas peinlich.", direction: "hear", source: "idiotikon" },
        { target: "Das mues Ihne nöd piinlich si.", bridge: "Das muss Ihnen nicht peinlich sein.", direction: "say", source: "idiotikon" },
        { target: "Säged Sie s, wänn ich söll ufhöre.", bridge: "Sagen Sie es, wenn ich aufhören soll.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Nei, es isch scho rächt eso.", bridge: "Nein, es ist schon recht so.", direction: "hear", source: "idiotikon" },
        { target: "Wänd Sie s Hämp oder de Pulli?", bridge: "Möchten Sie das Hemd oder den Pullover?", direction: "say", source: "idiotikon" },
        { target: "S Hämp mit de Chnöpf, bitte.", bridge: "Das Hemd mit den Knöpfen, bitte.", direction: "hear", source: "idiotikon" },
        { target: "D Chnöpf chan ich nüme sälber zuemache.", bridge: "Die Knöpfe kann ich nicht mehr selbst zumachen.", direction: "hear", source: "idiotikon" },
        { target: "Die mach ich Ihne gärn zue.", bridge: "Die mache ich Ihnen gern zu.", direction: "say", source: "idiotikon" },
        { target: "D Schue leg ich aber sälber aa.", bridge: "Die Schuhe ziehe ich aber selbst an.", direction: "hear", source: "idiotikon" },
        { target: "Sicher, ich bi da, wänn Sie mich bruuched.", bridge: "Sicher, ich bin da, wenn Sie mich brauchen.", direction: "say", source: "idiotikon" },
        { target: "Wo isch min Strähl?", bridge: "Wo ist mein Kamm?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Merci, Sie mached das guet.", bridge: "Danke, Sie machen das gut.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * Meals — the scene a learner meets most often and prepares for least,
       * because it sounds like the easy one. It is where the pack's own
       * everyday nouns finally do some work: `Zmorge`, `Zvieri`, `Rüebli` and
       * `Poulet` are on the vocabulary page as words, and this is the sentence
       * they arrive in.
       */
      id: "meals",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Händ Sie Hunger?", bridge: "Haben Sie Hunger?", direction: "say", source: "idiotikon" },
        { target: "Hüt git s Poulet mit Rüebli.", bridge: "Heute gibt es Poulet mit Karotten.", direction: "say", source: "idiotikon" },
        { target: "S Zmorge chunt grad.", bridge: "Das Frühstück kommt gleich.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Ich mag hüt nüt.", bridge: "Ich möchte heute nichts.", direction: "hear", source: "idiotikon" },
        { target: "Nur ächli, bitte.", bridge: "Nur ein bisschen, bitte.", direction: "hear", source: "idiotikon" },
        { target: "Wänd Sie no es Glas Wasser?", bridge: "Möchten Sie noch ein Glas Wasser?", direction: "say", source: "idiotikon" },
        { target: "Hät s gschmöckt?", bridge: "Hat es geschmeckt?", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Z Mittag han i scho gesse.", bridge: "Zu Mittag habe ich schon gegessen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Am Zvieri git s es Güetzi.", bridge: "Zum Zvieri gibt es ein Guetzli.", direction: "say", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Chömed Sie cho ässe.", bridge: "Kommen Sie essen.", direction: "say", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Wänd Sie Kafi oder Tee?", bridge: "Möchten Sie Kaffee oder Tee?", direction: "say", source: "idiotikon" },
        { target: "Es Kafi mit Milch, bitte.", bridge: "Einen Kaffee mit Milch, bitte.", direction: "hear", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Das isch mer z heiss.", bridge: "Das ist mir zu heiss.", direction: "hear", source: "idiotikon" },
        { target: "Ich ha kei Hunger.", bridge: "Ich habe keinen Hunger.", direction: "hear", source: "idiotikon" },
        { target: "Nur es paar Löffeli?", bridge: "Nur ein paar Löffelchen?", direction: "say", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Gänd Sie mer no ächli Brot?", bridge: "Geben Sie mir noch etwas Brot?", direction: "hear", source: "idiotikon" },
        { target: "Das han ich früener au gchochet.", bridge: "Das habe ich früher auch gekocht.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Söll ich Ihne s Fleisch schniide?", bridge: "Soll ich Ihnen das Fleisch schneiden?", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Es isch scho guet, ich bi satt.", bridge: "Es ist schon gut, ich bin satt.", direction: "hear", source: "idiotikon" },
        { target: "Morn git s Älplermagerone.", bridge: "Morgen gibt es Älplermagronen.", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * The medication round. Nothing here names a medicine or says what one is
       * for beyond what a resident asks at the bedside: which one is this, have
       * I not had it already, must I take them all. The refusal is in it because
       * it happens, and the line that answers it passes it on.
       *
       * (Added 2026-11-26.)
       */
      id: "medication-round",
      reasons: ["care"],
      beats: [12],
      phrases: [
        { target: "Grüezi Herr Meier, ich bring Ihne d Tablette.", bridge: "Guten Tag Herr Meier, ich bringe Ihnen die Tabletten.", direction: "say", source: "idiotikon" },
        { target: "Scho wider Tablette?", bridge: "Schon wieder Tabletten?", direction: "hear", source: "idiotikon" },
        { target: "Was isch das für eini?", bridge: "Was ist das für eine?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Das isch die für s Herz, wie jede Morge.", bridge: "Das ist die für das Herz, wie jeden Morgen.", direction: "say", source: "idiotikon" },
        { target: "Die wiiss han ich doch scho gno.", bridge: "Die weisse habe ich doch schon genommen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Nei, die händ Sie hüt no nöd gno.", bridge: "Nein, die haben Sie heute noch nicht genommen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ich mag die grosse nöd schlucke.", bridge: "Ich mag die grossen nicht schlucken.", direction: "hear", source: "idiotikon" },
        { target: "Nämed Sie en Schluck Wasser dezue.", bridge: "Nehmen Sie einen Schluck Wasser dazu.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Mues ich die alli neh?", bridge: "Muss ich die alle nehmen?", direction: "hear", source: "idiotikon" },
        { target: "Ja, drüü am Morge und eini am Aabig.", bridge: "Ja, drei am Morgen und eine am Abend.", direction: "say", source: "idiotikon" },
        { target: "Vo dene wird s mer schwindlig.", bridge: "Von denen wird mir schwindlig.", direction: "hear", source: "idiotikon" },
        { target: "Das säg ich em Dokter.", bridge: "Das sage ich dem Arzt.", direction: "say", source: "idiotikon" },
        { target: "Ich wott hüt kei Tablette.", bridge: "Ich will heute keine Tabletten.", direction: "hear", source: "idiotikon" },
        { target: "Probiered mer s nach em Zmorge no emal?", bridge: "Versuchen wir es nach dem Frühstück noch einmal?", direction: "say", source: "idiotikon" },
        { target: "Ja, nach em Ässe gaht s besser.", bridge: "Ja, nach dem Essen geht es besser.", direction: "hear", source: "idiotikon" },
        { target: "Händ Sie mer öppis zum Schlafe?", bridge: "Haben Sie mir etwas zum Schlafen?", direction: "hear", source: "idiotikon" },
        { target: "Das chunt am Aabig, vor em Schlafe.", bridge: "Das kommt am Abend, vor dem Schlafen.", direction: "say", source: "idiotikon" },
        { target: "Und d Tröpfli für d Auge?", bridge: "Und die Tropfen für die Augen?", direction: "hear", grammar: "diminutive-li", source: "idiotikon" },
        { target: "Die gib ich Ihne grad jetzt.", bridge: "Die gebe ich Ihnen gleich jetzt.", direction: "say", source: "idiotikon" },
        { target: "Lueged Sie bitte ufe.", bridge: "Schauen Sie bitte nach oben.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Merci, jetzt isch guet.", bridge: "Danke, jetzt ist es gut.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * Pain, which is the situation with the highest cost of being
       * misunderstood and the one where dialect is least avoidable: pain does
       * not speak a second language, and somebody reporting it is not
       * composing.
       *
       * Note what these lines do NOT do. None of them names a body part in
       * order to teach anatomy, and none suggests what any of it means. They
       * are the sentences in which the subject arrives.
       */
      id: "pain",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Wo tuet s weh?", bridge: "Wo tut es weh?", direction: "say", source: "idiotikon" },
        { target: "Mir tuet de Chopf weh.", bridge: "Mir tut der Kopf weh.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Es zieht mer im Rugge.", bridge: "Es zieht mir im Rücken.", direction: "hear", source: "idiotikon" },
        { target: "Ich mag nüme.", bridge: "Ich kann nicht mehr.", direction: "hear", source: "idiotikon" },
        { target: "Isch Ihne schwindlig?", bridge: "Ist Ihnen schwindlig?", direction: "say", source: "idiotikon" },
        { target: "Sit wänn isch das so?", bridge: "Seit wann ist das so?", direction: "say", source: "idiotikon" },
        { target: "Sit geschter Aabig scho.", bridge: "Seit gestern Abend schon.", direction: "hear", source: "idiotikon" },
        { target: "Ich hol Ihne öppis degege.", bridge: "Ich hole Ihnen etwas dagegen.", direction: "say", source: "idiotikon" },
        { target: "Jetzt isch es nüme so schlimm.", bridge: "Jetzt ist es nicht mehr so schlimm.", direction: "hear", source: "idiotikon" },
        { target: "Ich säge em Dokter Bscheid.", bridge: "Ich sage dem Arzt Bescheid.", direction: "say", source: "idiotikon" },
        { target: "Es sticht da vorne.", bridge: "Es sticht hier vorne.", direction: "hear", source: "idiotikon" },
        { target: "Chönd Sie mer zeige, wo?", bridge: "Können Sie mir zeigen, wo?", direction: "say", source: "idiotikon", skill: "clarify" },
        { target: "Da, am Arm.", bridge: "Hier, am Arm.", direction: "hear", source: "idiotikon" },
        { target: "Isch es schlimmer worde?", bridge: "Ist es schlimmer geworden?", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Es isch wie geschter.", bridge: "Es ist wie gestern.", direction: "hear", source: "idiotikon" },
        { target: "Ich ha d Nacht nöd chönne schlafe.", bridge: "Ich konnte in der Nacht nicht schlafen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ligged Sie eso besser?", bridge: "Liegen Sie so besser?", direction: "say", source: "idiotikon" },
        { target: "Nei, lönd Sie mich.", bridge: "Nein, lassen Sie mich.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Ich hol grad öpper.", bridge: "Ich hole gleich jemanden.", direction: "say", source: "idiotikon" },
        { target: "Es gaht scho, merci.", bridge: "Es geht schon, danke.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * Pain, a second time and further in: where exactly, what kind, since
       * when, how strong. The first pain scene is the moment it is reported;
       * this is the conversation after it, in which the carer asks and has to
       * follow the answer. The lines ask and listen. None of them says what an
       * answer means.
       *
       * (Added 2026-11-26.)
       */
      id: "pain-detail",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Zeiged Sie mer, wo s weh tuet.", bridge: "Zeigen Sie mir, wo es weh tut.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Da une im Buuch.", bridge: "Hier unten im Bauch.", direction: "hear", source: "idiotikon" },
        { target: "Es zieht bis in Rugge.", bridge: "Es zieht bis in den Rücken.", direction: "hear", source: "idiotikon" },
        { target: "Sticht s oder druckt s eher?", bridge: "Sticht es oder drückt es eher?", direction: "say", source: "idiotikon" },
        { target: "Es druckt, und mängisch sticht s au.", bridge: "Es drückt, und manchmal sticht es auch.", direction: "hear", source: "idiotikon" },
        { target: "Sit wänn tuet s weh?", bridge: "Seit wann tut es weh?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Sit hüt am Morge früe.", bridge: "Seit heute früh am Morgen.", direction: "hear", source: "idiotikon" },
        { target: "I de Nacht isch es no guet gsi.", bridge: "In der Nacht war es noch gut.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Isch es immer gliich oder chunt s und gaht s?", bridge: "Ist es immer gleich oder kommt und geht es?", direction: "say", source: "idiotikon" },
        { target: "Es chunt und gaht.", bridge: "Es kommt und geht.", direction: "hear", source: "idiotikon" },
        { target: "Wie fescht tuet s weh, vo eis bis zäh?", bridge: "Wie stark tut es weh, von eins bis zehn?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Jetzt grad öppe sibe.", bridge: "Jetzt gerade etwa sieben.", direction: "hear", source: "idiotikon" },
        { target: "Wird s schlimmer, wänn Sie ufstönd?", bridge: "Wird es schlimmer, wenn Sie aufstehen?", direction: "say", source: "idiotikon" },
        { target: "Ja, bim Ufstah isch es am schlimmschte.", bridge: "Ja, beim Aufstehen ist es am schlimmsten.", direction: "hear", source: "idiotikon" },
        { target: "Wänn ich ruehig ligge, gaht s.", bridge: "Wenn ich ruhig liege, geht es.", direction: "hear", source: "idiotikon" },
        { target: "Isch es Ihne au schlächt?", bridge: "Ist Ihnen auch übel?", direction: "say", source: "idiotikon" },
        { target: "Ja, mir isch ächli schlächt.", bridge: "Ja, mir ist etwas übel.", direction: "hear", source: "idiotikon" },
        { target: "Ich ha das scho emal gha.", bridge: "Ich hatte das schon einmal.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ich lueg no schnäll, öb Sie Fieber händ.", bridge: "Ich schaue noch schnell, ob Sie Fieber haben.", direction: "say", source: "idiotikon" },
        { target: "Blibed Sie ligge, ich hol d Kollegin.", bridge: "Bleiben Sie liegen, ich hole die Kollegin.", direction: "say", grammar: "imperative", source: "idiotikon" },
      ],
    },

    {
      /**
       * The doctor's round, where the carer is the one who was there in the
       * night. The doctor asks fast and in dialect, colleague to colleague, and
       * the answers are short facts in the perfect tense: slept badly, had pain,
       * was given something at ten.
       *
       * (Added 2026-11-26.)
       */
      id: "doctor-rounds",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Guete Morge, wie isch d Nacht gsi?", bridge: "Guten Morgen, wie war die Nacht?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "D Frau Keller hät schlächt gschlafe.", bridge: "Frau Keller hat schlecht geschlafen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Hät si Schmerze gha?", bridge: "Hatte sie Schmerzen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ja, im Rugge, sit geschter Aabig.", bridge: "Ja, im Rücken, seit gestern Abend.", direction: "say", source: "idiotikon" },
        { target: "Händ ihr ere öppis gä?", bridge: "Habt ihr ihr etwas gegeben?", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ja, am zähni e Tablette.", bridge: "Ja, um zehn eine Tablette.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "Und hät s gnützt?", bridge: "Und hat es genützt?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Nur ächli, si isch am zwei wider wach gsi.", bridge: "Nur ein bisschen, sie war um zwei wieder wach.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Wie isch s Fieber hüt am Morge?", bridge: "Wie ist das Fieber heute Morgen?", direction: "hear", source: "idiotikon" },
        { target: "Si hät kei Fieber meh.", bridge: "Sie hat kein Fieber mehr.", direction: "say", source: "idiotikon" },
        { target: "Hät si hüt scho öppis trunke?", bridge: "Hat sie heute schon etwas getrunken?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Nur es halbs Glas Tee.", bridge: "Nur ein halbes Glas Tee.", direction: "say", source: "idiotikon" },
        { target: "Das isch z wenig, lueged bitte druf.", bridge: "Das ist zu wenig, achtet bitte darauf.", direction: "hear", source: "idiotikon" },
        { target: "Mir nämed ere hüt no Bluet.", bridge: "Wir nehmen ihr heute noch Blut.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Chasch du si am nüüni parat mache?", bridge: "Kannst du sie um neun bereit machen?", direction: "hear", grammar: "clock-time", source: "idiotikon" },
        { target: "Am nüüni isch si parat.", bridge: "Um neun ist sie bereit.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "D Tablette am Aabig bruucht si nüme.", bridge: "Die Tablette am Abend braucht sie nicht mehr.", direction: "hear", source: "idiotikon" },
        { target: "Guet, ich schriib s uf.", bridge: "Gut, ich schreibe es auf.", direction: "say", source: "idiotikon" },
        { target: "Hät sich d Familie scho gmäldet?", bridge: "Hat sich die Familie schon gemeldet?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "D Tochter lüt hüt Namittag aa.", bridge: "Die Tochter ruft heute Nachmittag an.", direction: "say", source: "idiotikon" },
        { target: "Säg ere, si söll sich bi mir mälde.", bridge: "Sag ihr, sie soll sich bei mir melden.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Das säg ich ere.", bridge: "Das sage ich ihr.", direction: "say", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Chasch no schnäll bim Herr Meier ine luege?", bridge: "Kannst du noch schnell bei Herrn Meier hineinschauen?", direction: "say", source: "idiotikon" },
      ],
    },

    {
      /**
       * Visitors, which is where the learner is suddenly the institution. A
       * daughter arriving at four on a Sunday is judging the home by whether
       * the person at the door followed her, and she will not switch to
       * Standard German for long — she is not there to accommodate staff.
       */
      id: "visitors",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Grüezi, chömed Sie doch ine.", bridge: "Guten Tag, kommen Sie doch herein.", direction: "say", source: "idiotikon" },
        { target: "Sind Sie d Tochter vom Herr Meier?", bridge: "Sind Sie die Tochter von Herrn Meier?", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Em Herr Meier sis Zimmer isch dört äne.", bridge: "Herrn Meiers Zimmer ist dort drüben.", direction: "say", grammar: "possessive-dative", source: "idiotikon" },
        { target: "Si hät hüt en guete Tag.", bridge: "Sie hat heute einen guten Tag.", direction: "say", source: "idiotikon" },
        { target: "Mir händ hüt am Morge mit ere gredt.", bridge: "Wir haben heute Morgen mit ihr gesprochen.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Wie gaht s ere hüt?", bridge: "Wie geht es ihr heute?", direction: "hear", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Sie chönd gärn no blibe.", bridge: "Sie können gerne noch bleiben.", direction: "say", source: "idiotikon" },
        { target: "De Anna ihri Schwöschter chunt au no.", bridge: "Annas Schwester kommt auch noch.", direction: "hear", grammar: "possessive-dative", source: "idiotikon" },
        { target: "Ich chan ere s säge.", bridge: "Ich kann es ihr sagen.", direction: "say", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Merci vilmal, ade.", bridge: "Vielen Dank, auf Wiedersehen.", direction: "hear", source: "idiotikon" },
        { target: "Isch si i ihrem Zimmer?", bridge: "Ist sie in ihrem Zimmer?", direction: "hear", source: "idiotikon" },
        { target: "Si isch grad im Ufenthaltsruum.", bridge: "Sie ist gerade im Aufenthaltsraum.", direction: "say", source: "idiotikon" },
        { target: "Hät si hüt öppis gesse?", bridge: "Hat sie heute etwas gegessen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Mir händ ere Blueme mitbrocht.", bridge: "Wir haben ihr Blumen mitgebracht.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Ich hol grad e Vase.", bridge: "Ich hole gleich eine Vase.", direction: "say", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Dörf ich mit ere go spaziere?", bridge: "Darf ich mit ihr spazieren gehen?", direction: "hear", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "Sie müend sich nur am Empfang abmälde.", bridge: "Sie müssen sich nur am Empfang abmelden.", direction: "say", source: "idiotikon" },
        { target: "Wer isch hüt für si zueständig?", bridge: "Wer ist heute für sie zuständig?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Mini Kollegin chunt grad.", bridge: "Meine Kollegin kommt gleich.", direction: "say", source: "idiotikon" },
        { target: "Mir chömed am nöchschte Sunntig wider.", bridge: "Wir kommen nächsten Sonntag wieder.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
      ],
    },

    {
      /**
       * A relative on the phone. No face, no gesture and no slowing down: a
       * daughter who rings at ten asks in the language she speaks to her mother,
       * and what she is told is all she has of the day. What the doctor said is
       * the doctor's to say, and the scene's own line says so.
       *
       * (Added 2026-11-26.)
       */
      id: "relative-phone",
      reasons: ["care"],
      beats: [9],
      phrases: [
        { target: "Grüezi, da isch d Frau Baumann.", bridge: "Guten Tag, hier ist Frau Baumann.", direction: "hear", source: "idiotikon" },
        { target: "Ich bi d Tochter vo de Frau Keller.", bridge: "Ich bin die Tochter von Frau Keller.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Grüezi Frau Baumann, was chan ich für Sie mache?", bridge: "Guten Tag Frau Baumann, was kann ich für Sie machen?", direction: "say", source: "idiotikon" },
        { target: "Wie gaht s de Mueter hüt?", bridge: "Wie geht es der Mutter heute?", direction: "hear", source: "idiotikon" },
        { target: "Es gaht ere hüt guet.", bridge: "Es geht ihr heute gut.", direction: "say", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Hät si guet gschlafe?", bridge: "Hat sie gut geschlafen?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ja, si hät di ganz Nacht gschlafe.", bridge: "Ja, sie hat die ganze Nacht geschlafen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Trinkt si au gnueg?", bridge: "Trinkt sie auch genug?", direction: "hear", source: "idiotikon" },
        { target: "Mir lueged, dass si gnueg trinkt.", bridge: "Wir schauen, dass sie genug trinkt.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Chan ich mit ere rede?", bridge: "Kann ich mit ihr sprechen?", direction: "hear", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Si isch grad am Zmittag ässe.", bridge: "Sie isst gerade zu Mittag.", direction: "say", grammar: "am-progressive", source: "idiotikon" },
        { target: "Chönd Sie spööter no aalüte?", bridge: "Können Sie später noch anrufen?", direction: "say", source: "idiotikon" },
        { target: "Wänn isch es am beschte?", bridge: "Wann ist es am besten?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Am Namittag, öppe am drüü.", bridge: "Am Nachmittag, etwa um drei.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "Ich chume am Samschtig verbi.", bridge: "Ich komme am Samstag vorbei.", direction: "hear", source: "idiotikon" },
        { target: "Bruucht si no öppis?", bridge: "Braucht sie noch etwas?", direction: "hear", source: "idiotikon" },
        { target: "Si bruucht no warmi Finke.", bridge: "Sie braucht noch warme Hausschuhe.", direction: "say", source: "idiotikon" },
        { target: "Guet, die bring ich mit.", bridge: "Gut, die bringe ich mit.", direction: "hear", source: "idiotikon" },
        { target: "Isch de Dokter scho da gsi?", bridge: "War der Arzt schon da?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ja, er isch geschter cho.", bridge: "Ja, er ist gestern gekommen.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Was hät er gseit?", bridge: "Was hat er gesagt?", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Das mues Ihne de Dokter sälber säge.", bridge: "Das muss Ihnen der Arzt selbst sagen.", direction: "say", source: "idiotikon" },
        { target: "Ich säg ere en Gruess vo Ihne.", bridge: "Ich richte ihr einen Gruss von Ihnen aus.", direction: "say", grammar: "pronoun-clitics", source: "idiotikon" },
        { target: "Merci vilmal, das isch lieb.", bridge: "Vielen Dank, das ist lieb.", direction: "hear", source: "idiotikon" },
        { target: "Ade, bis am Samschtig.", bridge: "Auf Wiedersehen, bis Samstag.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * A new resident's first day. Everything she asks is small — which room,
       * where the bathroom is, when supper is — and all of it is the larger
       * question of whether she has to stay. The replies are the ones that
       * answer the small question properly.
       *
       * Words outside the pack checked in the Idiotikon register
       * (2026-11-26): Chasteⁿ 3,535.
       *
       * (Added 2026-11-26.)
       */
      id: "first-day",
      reasons: ["care"],
      beats: [11],
      phrases: [
        { target: "Grüezi Frau Keller, herzlich willkomme bi eus.", bridge: "Guten Tag Frau Keller, herzlich willkommen bei uns.", direction: "say", source: "idiotikon" },
        { target: "Ich bi vo de Pflege und zeig Ihne s Zimmer.", bridge: "Ich bin von der Pflege und zeige Ihnen das Zimmer.", direction: "say", source: "idiotikon" },
        { target: "Isch das jetzt mis Zimmer?", bridge: "Ist das jetzt mein Zimmer?", direction: "hear", source: "idiotikon" },
        { target: "Ja, und vo da gsehnd Sie in Garte.", bridge: "Ja, und von hier sehen Sie in den Garten.", direction: "say", source: "idiotikon" },
        { target: "Das Zimmer isch aber chli.", bridge: "Dieses Zimmer ist aber klein.", direction: "hear", source: "idiotikon" },
        { target: "Wo isch s Bad?", bridge: "Wo ist das Bad?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "S Bad isch grad da, hinder dere Tür.", bridge: "Das Bad ist gleich hier, hinter dieser Tür.", direction: "say", source: "idiotikon" },
        { target: "Und wo chömed mini Sache ane?", bridge: "Und wohin kommen meine Sachen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Die chönd Sie da in Chaschte tue.", bridge: "Die können Sie hier in den Schrank tun.", direction: "say", source: "idiotikon" },
        { target: "Wänn git s da Znacht?", bridge: "Wann gibt es hier Abendessen?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Znacht git s am halbi sächsi.", bridge: "Abendessen gibt es um halb sechs.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "Ich känne da niemer.", bridge: "Ich kenne hier niemanden.", direction: "hear", source: "idiotikon" },
        { target: "Ich stell Ihne nachher d Nachberin vor.", bridge: "Ich stelle Ihnen nachher die Nachbarin vor.", direction: "say", source: "idiotikon" },
        { target: "Chunt mini Tochter hüt no?", bridge: "Kommt meine Tochter heute noch?", direction: "hear", source: "idiotikon" },
        { target: "Ja, si hät gseit, si chunt am vieri.", bridge: "Ja, sie hat gesagt, sie komme um vier.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "Ich wär lieber deheim blibe.", bridge: "Ich wäre lieber zu Hause geblieben.", direction: "hear", grammar: "subjunctive", source: "idiotikon" },
        { target: "Das verstah ich guet.", bridge: "Das verstehe ich gut.", direction: "say", source: "idiotikon" },
        { target: "Am Aafang isch alles nöi.", bridge: "Am Anfang ist alles neu.", direction: "say", source: "idiotikon" },
        { target: "Dörf ich mini Bilder ufhänke?", bridge: "Darf ich meine Bilder aufhängen?", direction: "hear", source: "idiotikon" },
        { target: "Sicher, mir hälfed Ihne debii.", bridge: "Sicher, wir helfen Ihnen dabei.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Und wänn ich znacht öppis bruuche?", bridge: "Und wenn ich nachts etwas brauche?", direction: "hear", source: "idiotikon" },
        { target: "Dänn drucked Sie da uf de Chnopf.", bridge: "Dann drücken Sie hier auf den Knopf.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Guet, dänn probier ich s emal.", bridge: "Gut, dann versuche ich es einmal.", direction: "hear", source: "idiotikon" },
      ],
    },

    {
      /**
       * The evening, and the hardest one to be new for. These are the lines a
       * carer hears when somebody is trying to leave for a home that has not
       * existed for forty years — and the reply that works is short, present
       * tense and in the language the person is thinking in. That is the whole
       * argument for this domain existing in a comprehension-first product:
       * here, comprehension alone is not enough, and the pack says so by
       * marking the replies `say`.
       */
      id: "evening-unrest",
      reasons: ["care"],
      beats: [10],
      phrases: [
        { target: "Ich wott hei.", bridge: "Ich will nach Hause.", direction: "hear", source: "idiotikon" },
        { target: "Wo isch mini Mueter?", bridge: "Wo ist meine Mutter?", direction: "hear", source: "idiotikon" },
        { target: "Ich mues no öppis mache.", bridge: "Ich muss noch etwas erledigen.", direction: "hear", source: "idiotikon" },
        { target: "Es isch scho spaat.", bridge: "Es ist schon spät.", direction: "say", source: "idiotikon" },
        { target: "Ich bi da.", bridge: "Ich bin da.", direction: "say", source: "idiotikon" },
        { target: "Blibed Sie no ächli da.", bridge: "Bleiben Sie noch ein bisschen da.", direction: "say", source: "idiotikon" },
        { target: "Chömed Sie, mir gönd zäme zrugg is Zimmer.", bridge: "Kommen Sie, wir gehen zusammen zurück ins Zimmer.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Sind Sie öppis am sueche?", bridge: "Suchen Sie etwas?", direction: "say", grammar: "am-progressive", source: "idiotikon" },
        { target: "De Maa, wo dört gsi isch, isch scho hei.", bridge: "Der Mann, der dort war, ist schon zu Hause.", direction: "hear", grammar: "wo-relative", source: "idiotikon" },
        { target: "Mir lueged morn wiiter.", bridge: "Wir schauen morgen weiter.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Mini Chind warted uf mich.", bridge: "Meine Kinder warten auf mich.", direction: "hear", grammar: "unified-plural", source: "idiotikon" },
        { target: "Verzelled Sie mer vo Ihrne Chind.", bridge: "Erzählen Sie mir von Ihren Kindern.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Ich mues doch go choche.", bridge: "Ich muss doch kochen gehen.", direction: "hear", grammar: "go-cho-infinitive", source: "idiotikon" },
        { target: "S Ässe isch scho parat.", bridge: "Das Essen ist schon bereit.", direction: "say", grammar: "articles", source: "idiotikon" },
        { target: "Wer bisch du?", bridge: "Wer bist du?", direction: "hear", source: "idiotikon" },
        { target: "Ich bi vo de Pflege, ich hilf Ihne.", bridge: "Ich bin von der Pflege, ich helfe Ihnen.", direction: "say", source: "idiotikon" },
        { target: "Ich han Angscht.", bridge: "Ich habe Angst.", direction: "hear", source: "idiotikon" },
        { target: "Sie sind nöd elei.", bridge: "Sie sind nicht allein.", direction: "say", source: "idiotikon" },
        { target: "Wänn chunt min Maa?", bridge: "Wann kommt mein Mann?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Mir trinked zerscht en Tee zäme.", bridge: "Wir trinken zuerst einen Tee zusammen.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
      ],
    },

    {
      /**
       * The door, by day. Coat on, handbag in hand, and the door is locked:
       * she has to go home, the train leaves now, the children come home from
       * school at four. The evening scene has the same wish at dusk, in a
       * corridor; this is the front door at noon, and the lines go with her —
       * where home was, what grew in the garden, the bag she is holding, a
       * coffee, a walk back through the garden. Nothing here argues with her
       * about where she lives until she asks.
       *
       * Words outside the pack checked in the Idiotikon register (2026-11-26):
       * Mantel 4,340; Handtäsch(eⁿ) 13,1872; prëssiereⁿ 5,787; Lust 3,1474;
       * Bōn 4,1310. «Wiedike» is the city district's own name in the dialect.
       *
       * (Added 2026-11-26.)
       */
      id: "at-the-door",
      reasons: ["care"],
      beats: [11],
      phrases: [
        { target: "Mached Sie mer bitte d Tür uf.", bridge: "Machen Sie mir bitte die Tür auf.", direction: "hear", grammar: "imperative", source: "idiotikon" },
        { target: "Grüezi Frau Keller, wo wänd Sie ane?", bridge: "Guten Tag Frau Keller, wohin möchten Sie?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Ich mues hei, min Zug fahrt grad.", bridge: "Ich muss nach Hause, mein Zug fährt gleich.", direction: "hear", source: "idiotikon" },
        { target: "Ich ha de Mantel scho aa.", bridge: "Ich habe den Mantel schon an.", direction: "hear", grammar: "articles", source: "idiotikon" },
        { target: "Wo wohned Sie dänn?", bridge: "Wo wohnen Sie denn?", direction: "say", grammar: "question-words", source: "idiotikon" },
        { target: "Z Wiedike, grad bi de Chile.", bridge: "In Wiedikon, gleich bei der Kirche.", direction: "hear", source: "idiotikon" },
        { target: "Wie isch es dört gsi?", bridge: "Wie war es dort?", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Mir händ es Huus mit eme Garte gha.", bridge: "Wir hatten ein Haus mit einem Garten.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "D Chind chömed am vieri vo de Schuel.", bridge: "Die Kinder kommen um vier von der Schule.", direction: "hear", grammar: "clock-time", source: "idiotikon" },
        { target: "Verzelled Sie mer vo Ihrem Garte.", bridge: "Erzählen Sie mir von Ihrem Garten.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Mir händ Rüebli und Bohne gha.", bridge: "Wir hatten Karotten und Bohnen.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Wo isch mini Handtäsche?", bridge: "Wo ist meine Handtasche?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Die händ Sie i de Hand.", bridge: "Die haben Sie in der Hand.", direction: "say", source: "idiotikon" },
        { target: "Ich ha doch kei Ziit.", bridge: "Ich habe doch keine Zeit.", direction: "hear", source: "idiotikon" },
        { target: "Es pressiert nöd, Sie händ Ziit.", bridge: "Es eilt nicht, Sie haben Zeit.", direction: "say", source: "idiotikon" },
        { target: "Händ Sie Luscht uf en Kafi?", bridge: "Haben Sie Lust auf einen Kaffee?", direction: "say", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ja, aber nur churz.", bridge: "Ja, aber nur kurz.", direction: "hear", source: "idiotikon" },
        { target: "Mir gönd zäme dur de Garte.", bridge: "Wir gehen zusammen durch den Garten.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
        { target: "Isch das mis Huus?", bridge: "Ist das mein Haus?", direction: "hear", source: "idiotikon" },
        { target: "Da wohned Sie jetzt, und ich bi au da.", bridge: "Hier wohnen Sie jetzt, und ich bin auch hier.", direction: "say", source: "idiotikon" },
        { target: "Ich bi so müed.", bridge: "Ich bin so müde.", direction: "hear", source: "idiotikon" },
        { target: "Dänn hocked mer churz ab.", bridge: "Dann setzen wir uns kurz hin.", direction: "say", grammar: "unified-plural", source: "idiotikon" },
      ],
    },

    {
      /**
       * The round at night. A door opened at two is a fright before it is a
       * visit, so the first line says who it is. After that it is the shortest
       * talk of the day: awake, too warm, something heard in the corridor, a bad
       * dream.
       *
       * (Added 2026-11-26.)
       */
      id: "night-check",
      reasons: ["care"],
      beats: [11],
      phrases: [
        { target: "Ich bi s nur, d Nachtwach.", bridge: "Ich bin es nur, die Nachtwache.", direction: "say", source: "idiotikon" },
        { target: "Wie spaat isch es?", bridge: "Wie spät ist es?", direction: "hear", grammar: "question-words", source: "idiotikon" },
        { target: "Es isch zwei i de Nacht.", bridge: "Es ist zwei Uhr in der Nacht.", direction: "say", grammar: "clock-time", source: "idiotikon" },
        { target: "Ich cha nöd schlafe.", bridge: "Ich kann nicht schlafen.", direction: "hear", source: "idiotikon" },
        { target: "Tuet Ihne öppis weh?", bridge: "Tut Ihnen etwas weh?", direction: "say", source: "idiotikon" },
        { target: "Nei, ich bi eifach wach.", bridge: "Nein, ich bin einfach wach.", direction: "hear", source: "idiotikon" },
        { target: "Ich ha öppis ghört im Gang.", bridge: "Ich habe im Gang etwas gehört.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Das isch nur d Kollegin gsi.", bridge: "Das war nur die Kollegin.", direction: "say", grammar: "no-preterite", source: "idiotikon" },
        { target: "Ich mues uf s WC.", bridge: "Ich muss aufs WC.", direction: "hear", source: "idiotikon" },
        { target: "Warted Sie, ich hilf Ihne.", bridge: "Warten Sie, ich helfe Ihnen.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Ich mach nur churz s Liecht aa.", bridge: "Ich mache nur kurz das Licht an.", direction: "say", source: "idiotikon" },
        { target: "Mir isch z warm.", bridge: "Mir ist zu warm.", direction: "hear", source: "idiotikon" },
        { target: "Söll ich d Decki ewäg neh?", bridge: "Soll ich die Decke wegnehmen?", direction: "say", source: "idiotikon" },
        { target: "Ja, und s Fänschter ächli uf.", bridge: "Ja, und das Fenster ein bisschen auf.", direction: "hear", source: "idiotikon" },
        { target: "Chan ich öppis z trinke ha?", bridge: "Kann ich etwas zu trinken haben?", direction: "hear", source: "idiotikon" },
        { target: "Ich hol Ihne es Glas Wasser.", bridge: "Ich hole Ihnen ein Glas Wasser.", direction: "say", grammar: "indefinite-article", source: "idiotikon" },
        { target: "Ich ha schlächt träumt.", bridge: "Ich habe schlecht geträumt.", direction: "hear", grammar: "no-preterite", source: "idiotikon" },
        { target: "Jetzt isch alles guet, ich bi da.", bridge: "Jetzt ist alles gut, ich bin da.", direction: "say", source: "idiotikon" },
        { target: "Blibed Sie no ächli bi mir?", bridge: "Bleiben Sie noch ein bisschen bei mir?", direction: "hear", source: "idiotikon" },
        { target: "Ja, ich blibe no en Momänt.", bridge: "Ja, ich bleibe noch einen Moment.", direction: "say", source: "idiotikon" },
        { target: "Lüted Sie, wänn öppis isch.", bridge: "Läuten Sie, wenn etwas ist.", direction: "say", grammar: "imperative", source: "idiotikon" },
        { target: "Guet Nacht, und merci.", bridge: "Gute Nacht, und danke.", direction: "hear", source: "idiotikon" },
      ],
    },
  ],
};
