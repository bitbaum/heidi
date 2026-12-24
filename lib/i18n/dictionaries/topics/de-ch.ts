import type { CourseTopics } from "../course-topics.ts";

/** The Swiss Standard German course's grammar topics in words (`course-topics.ts`). The topics: `variety/packs/de-ch-grammar.ts`. */
export const DE_CH_TOPICS: CourseTopics = {
  en: {
    "sein-haben": {
      title: "sein and haben: to be and to have",
      rule: "ich bin, du bist, er/sie ist, wir sind, ihr seid, sie/Sie sind. ich habe, du hast, er/sie hat, wir haben, ihr habt, sie/Sie haben.",
      watch: "German has hunger and thirst, it is not hungry: «Ich habe Hunger», «Ich habe Durst». And you are tired, you do not have it: «Ich bin müde».",
    },
    "present-tense": {
      title: "The present: one ending per person",
      rule: "Take -en off the verb and add: ich -e, du -st, er/sie -t, wir -en, ihr -t, sie/Sie -en. wohnen: ich wohne, du wohnst, sie wohnt.",
      watch: "A few common verbs change their vowel with du and er/sie: sprechen, du sprichst; fahren, sie fährt; nehmen, er nimmt.",
    },
    articles: {
      title: "der, die, das and ein, eine",
      rule: "Every noun is der, die or das. «A» is ein for der and das words, eine for die words. More than one is always die.",
      watch: "The gender is rarely logical: das Mädchen, die Sonne, der Mond. Learn each noun with its article, as one word.",
    },
    "verb-second": {
      title: "The verb comes second",
      rule: "In a statement the verb is always the second element. Start with the time or the place and the subject moves behind the verb.",
      watch: "«Heute ich arbeite» follows English and is wrong. It is «Heute arbeite ich».",
    },
    questions: {
      title: "Asking: question words and yes or no",
      rule: "wo, wann, wie, was, wer, warum, woher, wohin come first, then the verb. A yes-or-no question simply starts with the verb: «Kommen Sie morgen?»",
      watch: "«Wer» is who, not where. «Wo» is where. They look swapped if you come from English.",
    },
    negation: {
      title: "nicht and kein",
      rule: "kein goes in front of a noun that would have ein or no article: «kein Auto», «keine Zeit». nicht negates everything else.",
      watch: "«Ich habe nicht Zeit» is understood and wrong: it is «Ich habe keine Zeit». nicht usually stands late in the sentence: «Ich verstehe das nicht».",
    },
    accusative: {
      title: "den and einen: the thing you have, take or need",
      rule: "Only der words change: der becomes den, ein becomes einen. die, das and eine stay as they are.",
      watch: "The mistake nobody hears themselves make: «Ich habe ein Bruder». It is «einen Bruder», «einen Termin», «den Bus».",
    },
    "modal-verbs": {
      title: "können, müssen, dürfen, wollen, sollen, möchte",
      rule: "The modal verb is second and takes the person; the other verb goes to the very end, unchanged: «Ich kann morgen kommen».",
      watch: "ich and er/sie have the same form and no ending: ich kann, sie kann; ich muss, er muss. Never «er kannt».",
    },
    "separable-verbs": {
      title: "Verbs that split: anrufen, einkaufen, aufstehen",
      rule: "The small first part goes to the end of the sentence: anrufen, «Ich rufe Sie morgen an».",
      watch: "The last word changes the meaning, so listen to the end: «Der Zug kommt … an» arrives, «Ich komme … mit» come along.",
    },
    perfect: {
      title: "The past in speech: haben or sein with ge-",
      rule: "haben or sein in second place, the participle at the end: «Ich habe gearbeitet». Movement from one place to another takes sein: «Ich bin gefahren».",
      watch: "Verbs that begin with be-, ver- or er- take no ge-: bekommen, vergessen. A verb that splits takes ge- in the middle: angerufen.",
    },
  },
  de: {
    "sein-haben": {
      title: "sein und haben",
      rule: "ich bin, du bist, er/sie ist, wir sind, ihr seid, sie/Sie sind. ich habe, du hast, er/sie hat, wir haben, ihr habt, sie/Sie haben.",
      watch: "Hunger und Durst hat man: «Ich habe Hunger». Müde ist man: «Ich bin müde».",
    },
    "present-tense": {
      title: "Die Gegenwart: eine Endung pro Person",
      rule: "Vom Verb -en wegnehmen und anhängen: ich -e, du -st, er/sie -t, wir -en, ihr -t, sie/Sie -en. wohnen: ich wohne, du wohnst, sie wohnt.",
      watch: "Einige häufige Verben ändern bei du und er/sie den Vokal: sprechen, du sprichst; fahren, sie fährt; nehmen, er nimmt.",
    },
    articles: {
      title: "der, die, das und ein, eine",
      rule: "Jedes Nomen ist der, die oder das. Bei der- und das-Wörtern heisst es ein, bei die-Wörtern eine. Die Mehrzahl ist immer die.",
      watch: "Das Geschlecht ist selten logisch: das Mädchen, die Sonne, der Mond. Jedes Nomen mit seinem Artikel lernen, wie ein Wort.",
    },
    "verb-second": {
      title: "Das Verb steht an zweiter Stelle",
      rule: "Im Aussagesatz steht das Verb immer an zweiter Stelle. Beginnt der Satz mit der Zeit oder dem Ort, rückt das Subjekt hinter das Verb.",
      watch: "«Heute ich arbeite» ist falsch. Es heisst «Heute arbeite ich».",
    },
    questions: {
      title: "Fragen: mit Fragewort und mit Ja oder Nein",
      rule: "wo, wann, wie, was, wer, warum, woher, wohin stehen am Anfang, dann kommt das Verb. Eine Ja-Nein-Frage beginnt mit dem Verb: «Kommen Sie morgen?»",
      watch: "«Wer» fragt nach der Person, «wo» nach dem Ort. Wer vom Englischen kommt, verwechselt die beiden leicht.",
    },
    negation: {
      title: "nicht und kein",
      rule: "kein steht vor einem Nomen, das ein oder keinen Artikel hätte: «kein Auto», «keine Zeit». Alles andere verneint nicht.",
      watch: "«Ich habe nicht Zeit» ist falsch: Es heisst «Ich habe keine Zeit». nicht steht meist weit hinten: «Ich verstehe das nicht».",
    },
    accusative: {
      title: "den und einen: was man hat, nimmt oder braucht",
      rule: "Nur der-Wörter ändern sich: der wird den, ein wird einen. die, das und eine bleiben gleich.",
      watch: "Der Fehler, den man selbst nicht hört: «Ich habe ein Bruder». Es heisst «einen Bruder», «einen Termin», «den Bus».",
    },
    "modal-verbs": {
      title: "können, müssen, dürfen, wollen, sollen, möchte",
      rule: "Das Modalverb steht an zweiter Stelle und richtet sich nach der Person; das andere Verb steht unverändert ganz am Ende: «Ich kann morgen kommen».",
      watch: "ich und er/sie haben dieselbe Form ohne Endung: ich kann, sie kann; ich muss, er muss. Nie «er kannt».",
    },
    "separable-verbs": {
      title: "Trennbare Verben: anrufen, einkaufen, aufstehen",
      rule: "Der kleine erste Teil steht am Satzende: anrufen, «Ich rufe Sie morgen an».",
      watch: "Das letzte Wort ändert die Bedeutung, also bis zum Ende zuhören: «Der Zug kommt … an», «Ich komme … mit».",
    },
    perfect: {
      title: "Die Vergangenheit beim Sprechen: haben oder sein mit ge-",
      rule: "haben oder sein an zweiter Stelle, das Partizip am Ende: «Ich habe gearbeitet». Bewegung von einem Ort zum anderen braucht sein: «Ich bin gefahren».",
      watch: "Verben mit be-, ver- oder er- bekommen kein ge-: bekommen, vergessen. Bei trennbaren Verben steht ge- in der Mitte: angerufen.",
    },
  },
  fr: {
    "sein-haben": {
      title: "sein et haben : être et avoir",
      rule: "ich bin, du bist, er/sie ist, wir sind, ihr seid, sie/Sie sind. ich habe, du hast, er/sie hat, wir haben, ihr habt, sie/Sie haben.",
      watch: "Comme en français, on a faim : «Ich habe Hunger». Mais on est fatigué : «Ich bin müde».",
    },
    "present-tense": {
      title: "Le présent : une terminaison par personne",
      rule: "On enlève -en et on ajoute : ich -e, du -st, er/sie -t, wir -en, ihr -t, sie/Sie -en. wohnen : ich wohne, du wohnst, sie wohnt.",
      watch: "Quelques verbes courants changent de voyelle avec du et er/sie : sprechen, du sprichst ; fahren, sie fährt ; nehmen, er nimmt.",
    },
    articles: {
      title: "der, die, das et ein, eine",
      rule: "Chaque nom est der, die ou das. «Un, une» se dit ein pour les mots en der et das, eine pour les mots en die. Le pluriel est toujours die.",
      watch: "Le genre n'est pas celui du français : die Sonne (le soleil), der Mond (la lune), das Mädchen (la fille). On apprend chaque nom avec son article.",
    },
    "verb-second": {
      title: "Le verbe est en deuxième position",
      rule: "Dans une phrase affirmative, le verbe est toujours le deuxième élément. Si la phrase commence par le moment ou le lieu, le sujet passe derrière le verbe.",
      watch: "«Heute ich arbeite» suit l'ordre du français et c'est faux. On dit «Heute arbeite ich».",
    },
    questions: {
      title: "Poser une question",
      rule: "wo, wann, wie, was, wer, warum, woher, wohin viennent en premier, puis le verbe. Une question par oui ou non commence par le verbe : «Kommen Sie morgen?»",
      watch: "«Wer» veut dire qui, «wo» veut dire où. Il n'y a pas d'équivalent de «est-ce que».",
    },
    negation: {
      title: "nicht et kein",
      rule: "kein se met devant un nom qui aurait ein ou pas d'article : «kein Auto», «keine Zeit». nicht nie tout le reste.",
      watch: "«Ich habe nicht Zeit» est faux : on dit «Ich habe keine Zeit». nicht se place souvent vers la fin : «Ich verstehe das nicht».",
    },
    accusative: {
      title: "den et einen : ce qu'on a, prend ou cherche",
      rule: "Seuls les mots en der changent : der devient den, ein devient einen. die, das et eine ne changent pas.",
      watch: "L'erreur qu'on n'entend pas soi-même : «Ich habe ein Bruder». On dit «einen Bruder», «einen Termin», «den Bus».",
    },
    "modal-verbs": {
      title: "können, müssen, dürfen, wollen, sollen, möchte",
      rule: "Le verbe de modalité est en deuxième position et s'accorde ; l'autre verbe va tout à la fin, à l'infinitif : «Ich kann morgen kommen».",
      watch: "ich et er/sie ont la même forme, sans terminaison : ich kann, sie kann ; ich muss, er muss.",
    },
    "separable-verbs": {
      title: "Les verbes qui se séparent : anrufen, einkaufen, aufstehen",
      rule: "La petite première partie va à la fin de la phrase : anrufen, «Ich rufe Sie morgen an».",
      watch: "Le dernier mot change le sens, il faut écouter jusqu'au bout : «Der Zug kommt … an» arrive, «Ich komme … mit» je viens aussi.",
    },
    perfect: {
      title: "Le passé à l'oral : haben ou sein avec ge-",
      rule: "haben ou sein en deuxième position, le participe à la fin : «Ich habe gearbeitet». Un déplacement prend sein : «Ich bin gefahren».",
      watch: "Les verbes en be-, ver- ou er- ne prennent pas ge- : bekommen, vergessen. Un verbe qui se sépare met ge- au milieu : angerufen.",
    },
  },
};
