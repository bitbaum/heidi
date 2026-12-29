import type { CourseTopics } from "../course-topics.ts";

/** The Swiss French course's grammar topics in words (`course-topics.ts`). The topics: `variety/packs/fr-ch-grammar.ts`. */
export const FR_CH_TOPICS: CourseTopics = {
  en: {
    "etre-avoir": {
      title: "être and avoir: to be and to have",
      rule: "je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. j'ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont.",
      watch: "French has hunger, cold and an age, it is not them: «J'ai faim», «J'ai froid», «J'ai trente ans».",
    },
    "present-tense": {
      title: "The present of verbs in -er",
      rule: "Take -er off and add: je -e, tu -es, il/elle -e, nous -ons, vous -ez, ils/elles -ent. parler: je parle, nous parlons, vous parlez.",
      watch: "parle, parles and parlent sound exactly the same. Only nous and vous are heard, so listen for the person in front.",
    },
    articles: {
      title: "le, la, les and un, une, des",
      rule: "Every noun is le or la; more than one is les. «A» is un or une, and «some» is des. Before a vowel le and la become l'.",
      watch: "A noun almost never stands without an article: «J'aime le café», where English says «I like coffee».",
    },
    negation: {
      title: "ne … pas: around the verb",
      rule: "ne goes before the verb and pas after it: «Je ne comprends pas». After a negation un, une, du and des become de: «Je n'ai pas de voiture».",
      watch: "In speech the ne is usually dropped: «Je sais pas». Understand it; write it with ne.",
    },
    questions: {
      title: "Asking: est-ce que and the question words",
      rule: "Put est-ce que in front of a statement and it is a question. Question words come first: où, quand, comment, combien, qui, pourquoi.",
      watch: "In speech the statement alone with a rising voice is a question too: «Vous parlez anglais ?»",
    },
    agreement: {
      title: "Adjectives agree: petit, petite, petits, petites",
      rule: "An adjective takes -e with a feminine noun and -s with more than one. Most stand after the noun; a few short ones stand before: petit, grand, bon, nouveau.",
      watch: "The -e is often what you hear: petit ends on the vowel, petite on the t. The -s is silent.",
    },
    partitive: {
      title: "du, de la, des: some of something",
      rule: "For an amount you do not count: du pain, de la monnaie, de l'eau, des légumes. After a negation it is always de: «pas de café».",
      watch: "English says nothing here: «I'll have bread». French needs the word: «Je prends du pain».",
    },
    contractions: {
      title: "au, aux, du, des: à and de with le and les",
      rule: "à + le is au, à + les is aux; de + le is du, de + les is des. With la and l' nothing changes: à la gare, de l'hôpital.",
      watch: "«à le» and «de le» are never said or written.",
    },
    "near-future": {
      title: "What is going to happen: aller + verb",
      rule: "aller in the present, then the verb unchanged: je vais, tu vas, il/elle va, nous allons, vous allez, ils/elles vont. «Je vais appeler demain».",
      watch: "ne … pas goes around aller, not around the second verb: «Je ne vais pas travailler».",
    },
    "passe-compose": {
      title: "The past in speech: avoir or être with the participle",
      rule: "Most verbs take avoir: «J'ai travaillé». Verbs of coming and going take être: «Je suis arrivé», «Elle est partie». Verbs in -er end in -é.",
      watch: "With être the participle agrees: «Elle est allée», «Nous sommes allés». And ne … pas goes around avoir or être: «Je n'ai pas compris».",
    },
  },
  ru: {
    "etre-avoir": {
      title: "être и avoir: быть и иметь",
      rule: "être: je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. avoir: j’ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont.",
      watch: "Голод, холод и возраст выражают через avoir: «J’ai faim», «J’ai froid», «J’ai trente ans».",
    },
    "present-tense": {
      title: "Настоящее время глаголов на -er",
      rule: "Убери -er и добавь окончание: je -e, tu -es, il/elle -e, nous -ons, vous -ez, ils/elles -ent. Например: je parle, nous parlons, vous parlez.",
      watch: "parle, parles и parlent звучат одинаково. Окончания при nous и vous слышны. В остальных случаях ориентируйся на подлежащее.",
    },
    articles: {
      title: "Артикли le, la, les и un, une, des",
      rule: "Определённые артикли: le для мужского рода, la для женского, les для множественного числа. Неопределённые: un, une и des. Перед гласной le и la сокращаются до l’.",
      watch: "Во французском существительное обычно употребляется с артиклем: «J’aime le café» — «Я люблю кофе».",
    },
    negation: {
      title: "Отрицание ne … pas",
      rule: "ne ставится перед глаголом, pas — после него: «Je ne comprends pas». После отрицания un, une, du и des обычно заменяются на de: «Je n’ai pas de voiture».",
      watch: "В разговоре ne часто опускают: «Je sais pas». В нейтральной письменной речи пиши ne.",
    },
    questions: {
      title: "Вопросы с est-ce que и вопросительными словами",
      rule: "Поставь est-ce que перед утверждением, чтобы получился вопрос. Вопросительное слово обычно ставится в начале: où, quand, comment, combien, qui, pourquoi.",
      watch: "В разговоре вопрос можно задать и без перестановки слов, повысив голос в конце: «Vous parlez anglais ?».",
    },
    agreement: {
      title: "Согласование прилагательных: petit, petite, petits, petites",
      rule: "У многих прилагательных женский род образуется с помощью -e, а множественное число — с помощью -s. Большинство ставится после существительного, но некоторые частые прилагательные, например petit, grand, bon и nouveau, обычно ставятся перед ним.",
      watch: "Буква -e часто меняет звучание: в petit конечное t не звучит, в petite звучит. Окончание -s обычно не произносится.",
    },
    partitive: {
      title: "Частичные артикли du, de la, de l’ и des",
      rule: "Так говорят, когда точное количество не указано: du pain, de la monnaie, de l’eau, des légumes. После отрицания обычно ставится de: «pas de café».",
      watch: "В русском можно сказать «Я возьму хлеба». Во французском здесь нужен артикль: «Je prends du pain».",
    },
    contractions: {
      title: "Слитные формы au, aux, du и des",
      rule: "à + le = au, à + les = aux, de + le = du, de + les = des. С la и l’ формы не сливаются: à la gare, de l’hôpital.",
      watch: "Перед определённым артиклем le используются слитные формы au и du: «au marché», «du marché».",
    },
    "near-future": {
      title: "Ближайшее будущее: aller + инфинитив",
      rule: "Поставь aller в настоящем времени, а за ним — смысловой глагол в инфинитиве: «Je vais appeler demain». Формы aller: je vais, tu vas, il/elle va, nous allons, vous allez, ils/elles vont.",
      watch: "Отрицание ne … pas ставится вокруг aller: «Je ne vais pas travailler».",
    },
    "passe-compose": {
      title: "Прошедшее время passé composé: avoir или être и причастие",
      rule: "Большинство глаголов образуют passé composé с avoir: «J’ai travaillé». Некоторые, например arriver и partir, используют être: «Je suis arrivé», «Elle est partie». У правильных глаголов на -er причастие оканчивается на -é.",
      watch: "С être причастие согласуется с подлежащим: «Elle est allée», «Nous sommes allés». Частицы ne … pas окружают вспомогательный глагол: «Je n’ai pas compris».",
    },
  },
  de: {
    "etre-avoir": {
      title: "être und avoir: sein und haben",
      rule: "je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. j'ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont.",
      watch: "Hunger und Kälte hat man auch auf Französisch, und das Alter ebenfalls: «J'ai faim», «J'ai froid», «J'ai trente ans».",
    },
    "present-tense": {
      title: "Die Gegenwart der Verben auf -er",
      rule: "-er wegnehmen und anhängen: je -e, tu -es, il/elle -e, nous -ons, vous -ez, ils/elles -ent. parler: je parle, nous parlons, vous parlez.",
      watch: "parle, parles und parlent klingen genau gleich. Nur nous und vous hört man, also auf die Person davor achten.",
    },
    articles: {
      title: "le, la, les und un, une, des",
      rule: "Jedes Nomen ist le oder la; die Mehrzahl ist les. Unbestimmt heisst es un oder une, in der Mehrzahl des. Vor einem Vokal werden le und la zu l'.",
      watch: "Das Geschlecht ist nicht das deutsche: le soleil (die Sonne), la lune (der Mond). Und ein Nomen steht fast nie ohne Artikel: «J'aime le café».",
    },
    negation: {
      title: "ne … pas: um das Verb herum",
      rule: "ne steht vor dem Verb und pas danach: «Je ne comprends pas». Nach einer Verneinung werden un, une, du und des zu de: «Je n'ai pas de voiture».",
      watch: "Beim Sprechen fällt das ne meist weg: «Je sais pas». Verstehen, aber mit ne schreiben.",
    },
    questions: {
      title: "Fragen: est-ce que und die Fragewörter",
      rule: "est-ce que vor einen Aussagesatz macht ihn zur Frage. Fragewörter stehen am Anfang: où, quand, comment, combien, qui, pourquoi.",
      watch: "Beim Sprechen ist auch der Aussagesatz mit steigender Stimme eine Frage: «Vous parlez anglais ?»",
    },
    agreement: {
      title: "Adjektive passen sich an: petit, petite, petits, petites",
      rule: "Ein Adjektiv bekommt -e bei einem weiblichen Nomen und -s in der Mehrzahl. Die meisten stehen nach dem Nomen; einige kurze davor: petit, grand, bon, nouveau.",
      watch: "Das -e hört man oft: petit endet auf dem Vokal, petite auf dem t. Das -s ist stumm.",
    },
    partitive: {
      title: "du, de la, des: etwas von etwas",
      rule: "Für eine Menge, die man nicht zählt: du pain, de la monnaie, de l'eau, des légumes. Nach einer Verneinung immer de: «pas de café».",
      watch: "Deutsch sagt hier nichts: «Ich nehme Brot». Französisch braucht das Wort: «Je prends du pain».",
    },
    contractions: {
      title: "au, aux, du, des: à und de mit le und les",
      rule: "à + le wird au, à + les wird aux; de + le wird du, de + les wird des. Bei la und l' ändert sich nichts: à la gare, de l'hôpital.",
      watch: "«à le» und «de le» sagt und schreibt man nie.",
    },
    "near-future": {
      title: "Was gleich passiert: aller + Verb",
      rule: "aller in der Gegenwart, dann das Verb unverändert: je vais, tu vas, il/elle va, nous allons, vous allez, ils/elles vont. «Je vais appeler demain».",
      watch: "ne … pas steht um aller, nicht um das zweite Verb: «Je ne vais pas travailler».",
    },
    "passe-compose": {
      title: "Die Vergangenheit beim Sprechen: avoir oder être mit Partizip",
      rule: "Die meisten Verben nehmen avoir: «J'ai travaillé». Verben des Kommens und Gehens nehmen être: «Je suis arrivé», «Elle est partie». Verben auf -er enden auf -é.",
      watch: "Mit être passt sich das Partizip an: «Elle est allée», «Nous sommes allés». Und ne … pas steht um avoir oder être: «Je n'ai pas compris».",
    },
  },
  fr: {
    "etre-avoir": {
      title: "être et avoir",
      rule: "je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. j'ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont.",
      watch: "On a faim, on a froid et on a un âge : «J'ai faim», «J'ai froid», «J'ai trente ans».",
    },
    "present-tense": {
      title: "Le présent des verbes en -er",
      rule: "On enlève -er et on ajoute : je -e, tu -es, il/elle -e, nous -ons, vous -ez, ils/elles -ent. parler : je parle, nous parlons, vous parlez.",
      watch: "parle, parles et parlent se prononcent pareil. Seuls nous et vous s'entendent : écoute la personne devant le verbe.",
    },
    articles: {
      title: "le, la, les et un, une, des",
      rule: "Chaque nom est le ou la ; au pluriel, les. L'article indéfini est un ou une, au pluriel des. Devant une voyelle, le et la deviennent l'.",
      watch: "Un nom n'est presque jamais sans article : «J'aime le café».",
    },
    negation: {
      title: "ne … pas : autour du verbe",
      rule: "ne se place devant le verbe et pas après : «Je ne comprends pas». Après une négation, un, une, du et des deviennent de : «Je n'ai pas de voiture».",
      watch: "À l'oral, le ne tombe souvent : «Je sais pas». Il faut le comprendre, et l'écrire avec ne.",
    },
    questions: {
      title: "Poser une question : est-ce que et les mots interrogatifs",
      rule: "est-ce que devant une phrase en fait une question. Les mots interrogatifs viennent en premier : où, quand, comment, combien, qui, pourquoi.",
      watch: "À l'oral, la phrase seule avec la voix qui monte est aussi une question : «Vous parlez anglais ?»",
    },
    agreement: {
      title: "L'accord de l'adjectif : petit, petite, petits, petites",
      rule: "L'adjectif prend -e au féminin et -s au pluriel. La plupart se placent après le nom ; quelques courts avant : petit, grand, bon, nouveau.",
      watch: "Le -e s'entend souvent : petit finit sur la voyelle, petite sur le t. Le -s est muet.",
    },
    partitive: {
      title: "du, de la, des : une partie de quelque chose",
      rule: "Pour une quantité qu'on ne compte pas : du pain, de la monnaie, de l'eau, des légumes. Après une négation, toujours de : «pas de café».",
      watch: "Beaucoup de langues ne mettent rien ici. Le français a besoin du mot : «Je prends du pain».",
    },
    contractions: {
      title: "au, aux, du, des : à et de avec le et les",
      rule: "à + le donne au, à + les donne aux ; de + le donne du, de + les donne des. Avec la et l', rien ne change : à la gare, de l'hôpital.",
      watch: "«à le» et «de le» ne se disent et ne s'écrivent jamais.",
    },
    "near-future": {
      title: "Ce qui va arriver : aller + verbe",
      rule: "aller au présent, puis le verbe à l'infinitif : je vais, tu vas, il/elle va, nous allons, vous allez, ils/elles vont. «Je vais appeler demain».",
      watch: "ne … pas entoure aller, pas le deuxième verbe : «Je ne vais pas travailler».",
    },
    "passe-compose": {
      title: "Le passé à l'oral : avoir ou être avec le participe",
      rule: "La plupart des verbes prennent avoir : «J'ai travaillé». Les verbes d'aller et venir prennent être : «Je suis arrivé», «Elle est partie». Les verbes en -er finissent en -é.",
      watch: "Avec être, le participe s'accorde : «Elle est allée», «Nous sommes allés». Et ne … pas entoure avoir ou être : «Je n'ai pas compris».",
    },
  },
};
