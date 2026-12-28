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
  it: {
    "sein-haben": {
      title: "sein e haben: essere e avere",
      rule: "ich bin, du bist, er/sie ist, wir sind, ihr seid, sie/Sie sind. ich habe, du hast, er/sie hat, wir haben, ihr habt, sie/Sie haben.",
      watch: "Come in italiano, si ha fame e sete: «Ich habe Hunger», «Ich habe Durst». E si è stanchi: «Ich bin müde».",
    },
    "present-tense": {
      title: "Il presente: una desinenza per persona",
      rule: "Si toglie -en e si aggiunge: ich -e, du -st, er/sie -t, wir -en, ihr -t, sie/Sie -en. wohnen: ich wohne, du wohnst, sie wohnt.",
      watch: "Alcuni verbi comuni cambiano vocale con du e er/sie: sprechen, du sprichst; fahren, sie fährt; nehmen, er nimmt.",
    },
    articles: {
      title: "der, die, das e ein, eine",
      rule: "Ogni nome è der, die o das. «Un, una» si dice ein per i nomi in der e das, eine per i nomi in die. Il plurale è sempre die.",
      watch: "Il genere non è quello dell'italiano: die Sonne (il sole), der Mond (la luna), das Mädchen (la ragazza). Ogni nome si impara con il suo articolo.",
    },
    "verb-second": {
      title: "Il verbo è al secondo posto",
      rule: "In una frase affermativa il verbo è sempre il secondo elemento. Se la frase comincia con il tempo o il luogo, il soggetto passa dopo il verbo.",
      watch: "«Heute ich arbeite» segue l'ordine dell'italiano ed è sbagliato. Si dice «Heute arbeite ich».",
    },
    questions: {
      title: "Fare una domanda",
      rule: "wo, wann, wie, was, wer, warum, woher, wohin vengono per primi, poi il verbo. Una domanda da sì o no comincia con il verbo: «Kommen Sie morgen?»",
      watch: "«Wer» vuol dire chi, «wo» vuol dire dove. In italiano basta l'intonazione; in tedesco il verbo va all'inizio.",
    },
    negation: {
      title: "nicht e kein",
      rule: "kein si mette davanti a un nome che avrebbe ein o nessun articolo: «kein Auto», «keine Zeit». nicht nega tutto il resto.",
      watch: "«Ich habe nicht Zeit» è sbagliato: si dice «Ich habe keine Zeit». nicht sta spesso verso la fine: «Ich verstehe das nicht».",
    },
    accusative: {
      title: "den e einen: quello che si ha, si prende o si cerca",
      rule: "Cambiano solo i nomi in der: der diventa den, ein diventa einen. die, das e eine restano uguali.",
      watch: "L'errore che non si sente da soli: «Ich habe ein Bruder». Si dice «einen Bruder», «einen Termin», «den Bus».",
    },
    "modal-verbs": {
      title: "können, müssen, dürfen, wollen, sollen, möchte",
      rule: "Il verbo modale è al secondo posto e si coniuga; l'altro verbo va in fondo alla frase, all'infinito: «Ich kann morgen kommen».",
      watch: "ich e er/sie hanno la stessa forma, senza desinenza: ich kann, sie kann; ich muss, er muss. Mai «er kannt».",
    },
    "separable-verbs": {
      title: "I verbi che si separano: anrufen, einkaufen, aufstehen",
      rule: "La piccola prima parte va alla fine della frase: anrufen, «Ich rufe Sie morgen an».",
      watch: "L'ultima parola cambia il senso, bisogna ascoltare fino in fondo: «Der Zug kommt … an» arriva, «Ich komme … mit» vengo anch'io.",
    },
    perfect: {
      title: "Il passato nel parlato: haben o sein con ge-",
      rule: "haben o sein al secondo posto, il participio alla fine: «Ich habe gearbeitet». Uno spostamento da un luogo a un altro prende sein: «Ich bin gefahren».",
      watch: "I verbi che cominciano con be-, ver- o er- non prendono ge-: bekommen, vergessen. Un verbo che si separa mette ge- in mezzo: angerufen.",
    },
  },
  ru: {
    "sein-haben": {
      title: "sein и haben: быть и иметь",
      rule: "ich bin, du bist, er/sie ist, wir sind, ihr seid, sie/Sie sind. ich habe, du hast, er/sie hat, wir haben, ihr habt, sie/Sie haben.",
      watch: "По-немецки голод и жажду «имеют»: «Ich habe Hunger», «Ich habe Durst». А усталым «бывают»: «Ich bin müde». Глагол в настоящем времени не пропускают: «Ich bin müde», а не «Ich müde».",
    },
    "present-tense": {
      title: "Настоящее время: своё окончание у каждого лица",
      rule: "Убери -en и добавь: ich -e, du -st, er/sie -t, wir -en, ihr -t, sie/Sie -en. wohnen: ich wohne, du wohnst, sie wohnt.",
      watch: "У нескольких частых глаголов с du и er/sie меняется гласная: sprechen, du sprichst; fahren, sie fährt; nehmen, er nimmt.",
    },
    articles: {
      title: "der, die, das и ein, eine",
      rule: "У каждого существительного свой артикль: der, die или das. Неопределённый артикль: ein для слов с der и das, eine для слов с die. Во множественном числе всегда die.",
      watch: "Род не совпадает с русским: das Mädchen (девочка) среднего рода, die Sonne (солнце) женского, der Mond (луна) мужского. Учи каждое слово сразу с артиклем.",
    },
    "verb-second": {
      title: "Глагол стоит на втором месте",
      rule: "В утвердительном предложении глагол всегда второй. Если начать со времени или места, подлежащее уходит за глагол.",
      watch: "«Heute ich arbeite» построено по-русски и неверно. Правильно: «Heute arbeite ich».",
    },
    questions: {
      title: "Как задать вопрос",
      rule: "wo, wann, wie, was, wer, warum, woher, wohin стоят первыми, за ними глагол. Вопрос, на который отвечают «да» или «нет», начинается с глагола: «Kommen Sie morgen?»",
      watch: "«Wer» значит «кто», «wo» значит «где». Одной интонации мало: глагол должен встать в начало.",
    },
    negation: {
      title: "nicht и kein",
      rule: "kein ставится перед существительным, у которого был бы ein или не было бы артикля: «kein Auto», «keine Zeit». Всё остальное отрицает nicht.",
      watch: "«Ich habe nicht Zeit» поймут, но это ошибка: правильно «Ich habe keine Zeit». nicht обычно стоит ближе к концу: «Ich verstehe das nicht».",
    },
    accusative: {
      title: "den и einen: то, что у тебя есть, что берёшь или что нужно",
      rule: "Меняются только слова с der: der становится den, ein становится einen. die, das и eine остаются как есть.",
      watch: "Ошибка, которую сам не слышишь: «Ich habe ein Bruder». Правильно: «einen Bruder», «einen Termin», «den Bus».",
    },
    "modal-verbs": {
      title: "können, müssen, dürfen, wollen, sollen, möchte",
      rule: "Модальный глагол стоит вторым и изменяется по лицам; другой глагол уходит в самый конец и не меняется: «Ich kann morgen kommen».",
      watch: "У ich и er/sie форма одна, без окончания: ich kann, sie kann; ich muss, er muss. Никогда «er kannt».",
    },
    "separable-verbs": {
      title: "Глаголы, которые разделяются: anrufen, einkaufen, aufstehen",
      rule: "Короткая первая часть уходит в конец предложения: anrufen, «Ich rufe Sie morgen an».",
      watch: "Последнее слово меняет смысл, поэтому слушай до конца: «Der Zug kommt … an» прибывает, «Ich komme … mit» иду с вами.",
    },
    perfect: {
      title: "Прошедшее в разговоре: haben или sein и ge-",
      rule: "haben или sein на втором месте, причастие в конце: «Ich habe gearbeitet». Движение из одного места в другое требует sein: «Ich bin gefahren».",
      watch: "Глаголы на be-, ver- и er- не получают ge-: bekommen, vergessen. У разделяемого глагола ge- встаёт в середину: angerufen.",
    },
  },
};
