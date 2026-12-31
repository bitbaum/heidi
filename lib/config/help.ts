import type { Copy, OrgLocale } from "./sectors.ts";

/**
 * What people ask before they write to us, answered.
 *
 * Support copy uses the same six written languages as the organisation pages.
 *
 * EVERY ANSWER IS TRUE OF THE PRODUCT TODAY and says nothing a setting can
 * turn false: the two counts are filled from the caps (`{guest}`, `{daily}`), the
 * name from the brand (`{brand}`),
 * and what is on sale is left to /plans. No reply time is promised, because
 * nobody has agreed to keep one.
 */
export type HelpEntry = {
  id: string;
  q: Copy;
  a: Copy;
  /** Where to go next: a route segment, and the words for the link. */
  link?: { segment: string; words: Copy };
};

export const HELP_LEAD: Copy = {
  de: "Kurze Antworten auf das, was am häufigsten unklar ist. Fehlt deine Frage, schreib uns.",
  en: "Short answers to what is most often unclear. If your question is missing, write to us.",
  fr: "Des réponses courtes aux questions fréquentes. Écris-nous si tu ne trouves pas ta réponse.",
  it: "Risposte brevi alle domande più frequenti. Se non trovi la tua risposta, scrivici.",
  rm: "Respostas curtas a dumondas frequentas. Sche tia dumonda manca, scriva a nus.",
  ru: "Краткие ответы на частые вопросы. Если ответа на твой вопрос здесь нет, напиши нам.",
};

export const HELP_CONTACT: Record<OrgLocale, { title: string; body: string }> = {
  de: { title: "Deine Frage ist nicht dabei?", body: "Schreib uns. Sag, auf welcher Seite du warst und was passiert ist. Passwörter brauchen wir nie." },
  en: { title: "Your question is not here?", body: "Write to us. Say which page you were on and what happened. We never need your password." },
  fr: { title: "Tu n’as pas trouvé ta réponse ?", body: "Écris-nous en précisant la page et ce qui s’est passé. Nous ne te demanderons jamais ton mot de passe." },
  it: { title: "Non hai trovato la risposta?", body: "Scrivici indicando la pagina e che cosa è successo. Non ti chiederemo mai la password." },
  rm: { title: "Tia dumonda manca?", body: "Scriva a nus sin tge pagina che ti eras e tge ch’è capità. Nus na dumandain mai tes pled-clav." },
  ru: { title: "Не нашёл ответ на свой вопрос?", body: "Напиши нам, на какой странице ты был и что произошло. Пароль нам никогда не нужен." },
};

export const HELP: readonly HelpEntry[] = [
  {
    id: "who",
    q: { de: "Für wen ist {brand}?", en: "Who is {brand} for?", fr: "À qui s’adresse {brand} ?", it: "A chi si rivolge {brand}?", rm: "Per tgi è {brand}?", ru: "Для кого предназначена {brand}?" },
    a: {
      de: "Für Erwachsene, die Zürichdeutsch, Schweizer Hochdeutsch, Westschweizer Französisch oder Englisch lernen möchten. Die letzten drei Kurse beginnen bei null.",
      en: "Adults learning Zurich German, Swiss Standard German, Swiss French or English. The last three courses are available from beginner level.",
      fr: "Les adultes peuvent apprendre le suisse allemand de Zurich, l’allemand standard de Suisse, le français de Suisse romande ou l’anglais. Pour commencer de zéro, choisis l’un des trois derniers cours.",
      it: "Gli adulti possono imparare lo zurighese, il tedesco standard svizzero, il francese della Svizzera romanda o l’inglese. Se parti da zero, scegli uno degli ultimi tre corsi.",
      rm: "Creschids pon emprender il tudestg da Turitg, il tudestg da standard svizzer, il franzos da la Svizra romanda u l’englais. Per cumenzar da nulla, tscherna in dals trais ultims curs.",
      ru: "Взрослые могут изучать цюрихский немецкий, швейцарский стандартный немецкий, французский западной Швейцарии или английский. Последние три курса подходят для начинающих с нуля.",
    },
  },
  {
    id: "start",
    q: { de: "Wo fange ich an?", en: "Where do I start?", fr: "Par où commencer ?", it: "Da dove inizio?", rm: "Nua cumenz jau?", ru: "С чего начать?" },
    a: {
      de: "Füg eine echte Nachricht in den Chat ein, die du nicht verstehst. Oder mach das Aufwärmen: zwei Minuten, ohne Konto.",
      en: "Paste a real message you do not understand into the chat. Or do the warm-up: two minutes, no account.",
      fr: "Colle dans le chat un message que tu ne comprends pas, ou fais l’échauffement. Il dure deux minutes et se fait sans compte.",
      it: "Incolla nella chat un messaggio che non capisci oppure prova il riscaldamento. Dura due minuti e non serve un account.",
      rm: "Tatga en il chat in messadi che ti na chapeschas betg, u fa l’exercizi introductiv. El dura duas minutas e na dovra nagin conto.",
      ru: "Вставь в чат сообщение, которое тебе непонятно, или пройди разминку. Она займёт две минуты, и аккаунт не нужен.",
    },
    link: { segment: "warmup", words: { de: "Zum Aufwärmen", en: "To the warm-up", fr: "Faire l’échauffement", it: "Fai il riscaldamento", rm: "Fa l’exercizi introductiv", ru: "К разминке" } },
  },
  {
    id: "account",
    q: { de: "Brauche ich ein Konto?", en: "Do I need an account?", fr: "Ai-je besoin d’un compte ?", it: "Mi serve un account?", rm: "Dovr jau in conto?", ru: "Нужен ли аккаунт?" },
    a: {
      de: "Zum Üben nicht. Antworten von {brand} im Chat gibt es ohne Konto {guest}, dazu ein ganzes Rollenspiel; mit einem Gratis-Konto bis zu {daily} am Tag. Mit Konto bleibt dein Fortschritt auf allen Geräten.",
      en: "Not for practicing. Without an account the chat gives {guest} of {brand}’s answers and one whole role play; with a free account, up to {daily} a day. An account also keeps your progress on every device.",
      fr: "Tu peux t’exercer sans compte. Dans le chat, {brand} te donne {guest} réponses et un jeu de rôle complet. Avec un compte gratuit, tu as jusqu’à {daily} réponses par jour et tu retrouves tes progrès sur tous tes appareils.",
      it: "Puoi esercitarti senza account. Nella chat hai {guest} risposte di {brand} e un gioco di ruolo completo. Con un account gratuito hai fino a {daily} risposte al giorno e ritrovi i progressi su tutti i dispositivi.",
      rm: "Ti pos exercitar senza conto. En il chat dat {brand} {guest} respostas ed in gieu da rollas cumplet. Cun in conto gratuit survegns ti fin a {daily} respostas per di e chattas tes progress sin tut tes apparats.",
      ru: "Упражняться можно без аккаунта. В чате доступны {guest} ответа от {brand} и одна полная ролевая игра. С бесплатным аккаунтом можно получать до {daily} ответов в день и сохранять прогресс на всех устройствах.",
    },
  },
  {
    id: "cost",
    q: { de: "Was kostet {brand}?", en: "What does {brand} cost?", fr: "Combien coûte {brand} ?", it: "Quanto costa {brand}?", rm: "Quant custa {brand}?", ru: "Сколько стоит {brand}?" },
    a: {
      de: "Der ganze Kurs ist gratis. Was die bezahlten Pläne zusätzlich geben und ob sie schon zu kaufen sind, steht bei den Plänen.",
      en: "The whole course is free. What the paid plans add, and whether they are on sale yet, is on the plans page.",
      fr: "Le cours est gratuit. La page des offres indique ce que comprennent les formules payantes et si elles sont disponibles.",
      it: "Il corso è gratuito. Nella pagina dei piani trovi cosa includono le formule a pagamento e se sono disponibili.",
      rm: "Il curs è gratuit. Sin la pagina dals abunaments vesas ti tge che las purschidas pajadas cuntegnan e sch’ellas èn disponiblas.",
      ru: "Курс бесплатный. На странице тарифов указано, что дают платные планы и доступны ли они.",
    },
    link: { segment: "plans", words: { de: "Zu den Plänen", en: "To the plans", fr: "Voir les offres", it: "Vedi i piani", rm: "Vesair ils abunaments", ru: "К тарифам" } },
  },
  {
    id: "own-work",
    q: { de: "Kann ich einen Lernweg für meine eigene Arbeit machen?", en: "Can I get a learning path for my own job?", fr: "Puis-je avoir un parcours pour mon propre travail ?", it: "Posso avere un percorso per il mio lavoro?", rm: "Poss jau avair ina via per mia atgna lavur?", ru: "Можно ли получить учебный путь для моей работы?" },
    a: {
      de: "Ja. Füg eine Stellenbeschreibung ein, die Adresse einer Website oder ein paar Sätze. Eine KI plant daraus deinen Weg und schreibt Gespräche nur für dich. Dabei steht, welche KI es war. Niemand hat sie geprüft: Sagt es bei der Arbeit jemand anders, dann glaub dieser Person.",
      en: "Yes. Paste a job description, the address of a website or a few sentences. An AI plans your path from it and writes conversations only for you. It says which AI that was. Nobody has checked them: if a colleague says it differently, trust them.",
      fr: "Oui. Colle une description de poste, l’adresse d’un site ou quelques phrases. Une IA en fait ton parcours et écrit des conversations rien que pour toi. Il est indiqué de quelle IA il s’agit. Personne ne les a vérifiées : si quelqu’un au travail le dit autrement, fais-lui confiance.",
      it: "Sì. Incolla una descrizione del posto, l’indirizzo di un sito o qualche frase. Un’IA ne fa il tuo percorso e scrive conversazioni solo per te. È indicato quale IA è stata. Nessuno le ha controllate: se al lavoro qualcuno lo dice in un altro modo, fidati di quella persona.",
      rm: "Gea. Encolla ina descripziun da la plazza, l’adressa d’ina pagina d’internet u in pèr frasas. Ina IA planisescha ordlonder tia via e scriva discurs mo per tai. I stat tge IA che quai è stà. Nagin n’ha controllà els: sch’insatgi a la lavur di quai autramain, craja a questa persuna.",
      ru: "Да. Вставь описание вакансии, адрес сайта или пару предложений. ИИ составит из этого твой путь и напишет разговоры только для тебя. Указано, какой это был ИИ. Никто их не проверял: если на работе говорят иначе, верь им.",
    },
    link: { segment: "practice/path", words: { de: "Zu deinem Weg", en: "To your path", fr: "Vers ton parcours", it: "Al tuo percorso", rm: "Tar tia via", ru: "К твоему пути" } },
  },
  {
    id: "right",
    q: { de: "Stimmt immer, was {brand} antwortet?", en: "Is {brand} always right?", fr: "Les réponses de {brand} sont-elles toujours justes ?", it: "Le risposte di {brand} sono sempre corrette?", rm: "Èn las respostas da {brand} adina correctas?", ru: "Всегда ли {brand} отвечает правильно?" },
    a: {
      de: "Nein. Die Antworten im Chat schreibt eine KI, und sie kann sich irren. Ein Programm prüft sie auf Formen aus anderen Dialekten, nicht auf den Sinn. Frag bei Medizin, Verträgen und Behörden immer einen Menschen.",
      en: "No. An AI writes the answers in the chat, and it can be wrong. A program checks them for forms from other dialects, not for their meaning. For medicine, contracts and official matters, always ask a person.",
      fr: "Une IA rédige les réponses du chat et peut se tromper. Un contrôle repère les formes d’autres dialectes. Pour les questions médicales, contractuelles ou administratives, demande toujours à une personne compétente.",
      it: "Un’IA scrive le risposte della chat e può sbagliarsi. Un controllo rileva le forme di altri dialetti. Per questioni mediche, contrattuali o amministrative, rivolgiti sempre a una persona competente.",
      rm: "In’intelligenza artifiziala scriva las respostas dal chat e po sa sbagliar. In control identifitgescha furmas dad auters dialects. Per dumondas medicalas, contractualas u administrativas, dumonda adina ina persuna cumpetenta.",
      ru: "Ответы в чате пишет искусственный интеллект, и он может ошибаться. Проверка замечает формы из других диалектов. С медицинскими, договорными и официальными вопросами всегда обращайся к специалисту.",
    },
  },
  {
    id: "voice",
    q: { de: "Wo kann ich Zürichdeutsch hören?", en: "Where can I hear Zurich German?", fr: "Comment entendre le zurichois ?", it: "Come posso ascoltare lo zurighese?", rm: "Co poss jau tadlar il tudestg da Turitg?", ru: "Где послушать цюрихский немецкий?" },
    a: {
      de: "Die Computerstimme hat eine Aussprache nahe am Hochdeutschen und hilft dir, die Wörter im Satz zu finden. Auf der Seite Hören findest du Sendungen mit Menschen, die Dialekt sprechen.",
      en: "The synthetic voice uses pronunciation close to Standard German and can help you follow the sentence. The listening page lists programs with people speaking the dialect.",
      fr: "La voix de synthèse utilise une prononciation proche de l’allemand standard et peut t’aider à suivre la phrase. Sur la page Écouter, tu trouveras des émissions où des personnes parlent le dialecte.",
      it: "La voce sintetica usa una pronuncia vicina al tedesco standard e può aiutarti a seguire la frase. Nella pagina Ascoltare trovi programmi in cui le persone parlano il dialetto.",
      rm: "La vusch sintetica dovra ina pronunzia datiers dal tudestg da standard e po gidar tai a suandar la frasa. Sin la pagina Tadlar chattas ti emissiuns en las qualas persunas discurran il dialect.",
      ru: "Синтезированная речь звучит ближе к стандартному немецкому и помогает разобрать слова в предложении. На странице «Слушать» есть передачи, в которых люди говорят на диалекте.",
    },
    link: { segment: "listen", words: { de: "Zum Hören", en: "To listening", fr: "Écouter", it: "Ascolta", rm: "Tadlar", ru: "К прослушиванию" } },
  },
  {
    id: "busy",
    q: { de: "Der Chat sagt, die kostenlosen Antworten seien vergeben. Was nun?", en: "The chat says the free answers are taken. What now?", fr: "Le chat indique que les réponses gratuites sont épuisées. Que faire ?", it: "La chat dice che le risposte gratuite sono esaurite. Che faccio?", rm: "Il chat di che las respostas gratuitas èn exaustas. Tge fatsch jau?", ru: "В чате закончились бесплатные ответы. Что делать?" },
    a: {
      de: "Alle teilen sich dieselben kostenlosen Modelle, und bei viel Andrang sind sie besetzt. Versuch es später wieder. Übungen, Lektionen und Spiele laufen weiter.",
      en: "Everybody shares the same free models, and when many people come at once they are taken. Try again later. Practice, lessons and games keep working.",
      fr: "Les modèles gratuits sont partagés et peuvent être saturés. Réessaie plus tard. Les exercices, les leçons et les jeux restent disponibles.",
      it: "I modelli gratuiti sono condivisi e possono essere occupati. Riprova più tardi. Esercizi, lezioni e giochi restano disponibili.",
      rm: "Ils models gratuits vegnan duvrads da tuts e pon esser occupads. Emprova pli tard. Ils exercizis, las lecziuns ed ils gieus restan disponibels.",
      ru: "Бесплатные модели работают для всех и могут быть перегружены. Попробуй позже. Упражнения, уроки и игры по-прежнему доступны.",
    },
    link: { segment: "practice", words: { de: "Zu den Übungen", en: "To practice", fr: "Faire des exercices", it: "Vai agli esercizi", rm: "Far exercizis", ru: "К упражнениям" } },
  },
  {
    id: "messages",
    q: { de: "Was passiert mit den Nachrichten, die ich einfüge?", en: "What happens to the messages I paste?", fr: "Que deviennent les messages que je colle dans le chat ?", it: "Che cosa succede ai messaggi che incollo nella chat?", rm: "Tge capita cun ils messadis che jau tatg en il chat?", ru: "Что происходит с сообщениями, которые я вставляю в чат?" },
    a: {
      de: "Sie gehen an einen KI-Anbieter, der die Antwort schreibt. Nimm vorher Namen und Adressen heraus. Angaben über Patientinnen, Patienten oder andere, die du vertraulich behandeln musst, gehören nicht hinein.",
      en: "They go to an AI provider, which writes the answer. Take out names and addresses first. Do not paste anything about patients or other people that you have to keep confidential.",
      fr: "Les messages sont envoyés au prestataire d’IA qui rédige la réponse. Retire d’abord les noms et les adresses. Évite les informations confidentielles sur des patients ou d’autres personnes.",
      it: "I messaggi vengono inviati al fornitore di IA che scrive la risposta. Prima togli nomi e indirizzi. Evita di incollare informazioni riservate su pazienti o altre persone.",
      rm: "Ils messadis van al furnitur d’IA che scriva la resposta. Allontanescha ordavant nums ed adressas. Betg tatgar en infurmaziuns confidenzialas davart pazients u autras persunas.",
      ru: "Сообщения передаются поставщику ИИ, который составляет ответ. Сначала удали имена и адреса. Не вставляй конфиденциальные сведения о пациентах или других людях.",
    },
    link: { segment: "privacy", words: { de: "Zum Datenschutz", en: "To privacy", fr: "Voir la politique de confidentialité", it: "Leggi l’informativa sulla privacy", rm: "Vesair la protecziun da datas", ru: "К политике конфиденциальности" } },
  },
  {
    id: "delete",
    q: { de: "Wie lösche ich mein Konto?", en: "How do I delete my account?", fr: "Comment supprimer mon compte ?", it: "Come elimino il mio account?", rm: "Co stizz jau mes conto?", ru: "Как удалить аккаунт?" },
    a: {
      de: "In den Einstellungen, unter deinem Konto. Deine gespeicherten Gespräche und dein Fortschritt auf unserem Server werden mitgelöscht.",
      en: "In the settings, under your account. Your saved conversations and your progress on our server are deleted with it.",
      fr: "Ouvre les paramètres de ton compte. La suppression efface également les conversations enregistrées et les progrès stockés sur notre serveur.",
      it: "Apri le impostazioni del tuo account. Eliminando l’account elimini anche le conversazioni salvate e i progressi conservati sul nostro server.",
      rm: "Avra las configuraziuns da tes conto. Cun stizzar il conto vegnan era stizzadas tias conversaziuns memorisadas e tes progress sin noss server.",
      ru: "Открой настройки аккаунта. Вместе с аккаунтом удалятся сохранённые разговоры и прогресс на нашем сервере.",
    },
    link: { segment: "settings", words: { de: "Zu den Einstellungen", en: "To the settings", fr: "Ouvrir les paramètres", it: "Apri le impostazioni", rm: "Avrir las configuraziuns", ru: "К настройкам" } },
  },
  {
    id: "mistake",
    q: { de: "Ein Satz ist falsch. Wo melde ich das?", en: "A sentence is wrong. Where do I say so?", fr: "J’ai repéré une erreur dans une phrase. Où la signaler ?", it: "Ho trovato una frase sbagliata. Dove posso segnalarla?", rm: "Jau hai chattà in sbagl en ina frasa. Nua poss jau annunziar quel?", ru: "В предложении ошибка. Как о ней сообщить?" },
    a: {
      de: "Über «Rückmeldung geben»: auf dem Handy unter «Ich», am Computer unten auf der Seite. Bist du mit Zürichdeutsch aufgewachsen? Dann prüf unsere Sätze direkt, ohne Konto, ein Tipp pro Satz.",
      en: "Through «Give feedback»: on a phone under «Me», on a computer at the bottom of the page. Did you grow up with Zurich German? Then check our sentences directly: no account, one tap per sentence.",
      fr: "Choisis « Donner un avis » : sur téléphone dans l’espace personnel, sur ordinateur en bas de la page. Si tu as grandi avec le zurichois, tu peux aussi vérifier les phrases directement, sans compte.",
      it: "Scegli « Lascia un commento »: su telefono nell’area personale, su computer in fondo alla pagina. Se sei cresciuto parlando zurighese, puoi anche controllare le frasi direttamente, senza account.",
      rm: "Tscherna «Dar in resun»: sin il telefon en il sectur persunal, sin il computer giusut sin la pagina. Sche ti es creschì si cun il tudestg da Turitg, pos ti era controllar las frasas directamain senza conto.",
      ru: "Выбери «Оставить отзыв»: на телефоне — в личном разделе, на компьютере — внизу страницы. Если ты с детства говоришь на цюрихском немецком, можешь проверить предложения напрямую, без аккаунта.",
    },
    link: { segment: "situations/review", words: { de: "Sätze prüfen", en: "Check sentences", fr: "Vérifier les phrases", it: "Controlla le frasi", rm: "Controllar las frasas", ru: "Проверить предложения" } },
  },
];
