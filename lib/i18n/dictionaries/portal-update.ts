import { pick, type PerLocale } from "./portal.ts";

/** The monthly update (`/manage/money/update`). `writeIn` is what a model is told to write in (English words: it goes into the prompt). */
export type UpdateWords = {
  link: string;
  linkBody: string;
  title: string;
  lead: string;
  insider: string;
  insiderBody: string;
  outsider: string;
  outsiderBody: string;
  highlights: string;
  lowlights: string;
  asks: string;
  notesHint: string;
  language: string;
  english: string;
  thisLanguage: string;
  writeIn: string;
  costLine: (calls: number, tokens: string) => string;
  free: string;
  plain: string;
  draft: string;
  checked: (model: string) => string;
  factsOnly: string;
  draftTitle: (month: string) => string;
  save: string;
  saved: string;
  to: string;
  toHint: string;
  send: string;
  sent: (n: number, failed: number) => string;
  noMail: string;
  past: string;
  unsent: string;
  sentOn: (date: string, n: number) => string;
  remove: string;
  error: string;
  sendError: string;
};

const en: UpdateWords = {
  link: "Monthly update",
  linkBody: "The month's figures as an update in one step, for insiders and for outsiders. A model drafts only when you ask; you press send.",
  title: "Monthly update",
  lead: "Built from the month's figures, each as the board shows it. Add your own notes and asks; save it as it is, or let a free model write the prose around the figures. Every number in a draft is checked; nothing is sent until you press send.",
  insider: "Insiders",
  insiderBody: "Board, investors, lenders: every figure, cash, burn and runway, what went wrong, what cannot be computed yet.",
  outsider: "Outsiders",
  outsiderBody: "Angels, friends, a wider list: growth and use only. It says that the money figures go to investors separately.",
  highlights: "What went well, in your words",
  lowlights: "What did not go well, in your words",
  asks: "Your asks",
  notesHint: "One per line. Optional.",
  language: "Language of the draft",
  english: "English",
  thisLanguage: "This page's language",
  writeIn: "English",
  costLine: (calls, tokens) => `Before you press: at most ${calls} model calls, at most ${tokens} tokens in all.`,
  free: "Free models only: it costs nothing.",
  plain: "Save without a model",
  draft: "Draft with a free model",
  checked: (model) => `Drafted by ${model}; every number checked against the figures.`,
  factsOnly: "No draft passed the check, so the update is the figures as they are. Nothing was invented.",
  draftTitle: (month) => `Update for ${month}`,
  save: "Save changes",
  saved: "Saved.",
  to: "Send to",
  toHint: "E-mail addresses, separated by commas. Each gets their own mail.",
  send: "Send now",
  sent: (n, failed) => `Sent to ${n}.${failed ? ` ${failed} could not be sent.` : ""}`,
  noMail: "Mail is not set up on this server: copy the text and send it yourself.",
  past: "Updates",
  unsent: "Draft, not sent",
  sentOn: (date, n) => `Sent on ${date} to ${n}`,
  remove: "Remove",
  error: "Not saved: the figures could not be read just now.",
  sendError: "Not sent: check the addresses (at most 30).",
};

const de: UpdateWords = {
  link: "Monatsupdate",
  linkBody: "Die Zahlen des Monats als Update in einem Schritt, für Insider und für Aussenstehende. Ein Modell entwirft nur auf Wunsch; senden tust du.",
  title: "Monatsupdate",
  lead: "Aus den Zahlen des Monats gebaut, jede so, wie das Board sie zeigt. Ergänze eigene Notizen und Bitten; speichere es so, oder lass ein kostenloses Modell den Text um die Zahlen schreiben. Jede Zahl im Entwurf wird geprüft; gesendet wird erst, wenn du auf Senden drückst.",
  insider: "Insider",
  insiderBody: "Verwaltungsrat, Investoren, Kreditgeber: alle Zahlen, Kasse, Verbrauch und Reichweite, was schlecht lief, was sich noch nicht rechnen lässt.",
  outsider: "Aussenstehende",
  outsiderBody: "Business Angels, Freunde, ein breiterer Kreis: nur Wachstum und Nutzung. Es sagt, dass die Geldzahlen separat an die Investoren gehen.",
  highlights: "Was gut lief, in deinen Worten",
  lowlights: "Was nicht gut lief, in deinen Worten",
  asks: "Deine Bitten",
  notesHint: "Eine pro Zeile. Freiwillig.",
  language: "Sprache des Entwurfs",
  english: "Englisch",
  thisLanguage: "Sprache dieser Seite",
  writeIn: "German, Swiss spelling (ss, never ß)",
  costLine: (calls, tokens) => `Bevor du drückst: höchstens ${calls} Modellaufrufe, insgesamt höchstens ${tokens} Tokens.`,
  free: "Nur kostenlose Modelle: Es kostet nichts.",
  plain: "Ohne Modell speichern",
  draft: "Mit kostenlosem Modell entwerfen",
  checked: (model) => `Entworfen von ${model}; jede Zahl gegen die Kennzahlen geprüft.`,
  factsOnly: "Kein Entwurf hat die Prüfung bestanden; das Update sind die Zahlen, wie sie sind. Nichts wurde erfunden.",
  draftTitle: (month) => `Update für ${month}`,
  save: "Änderungen speichern",
  saved: "Gespeichert.",
  to: "Senden an",
  toHint: "E-Mail-Adressen, durch Kommas getrennt. Alle bekommen eine eigene Mail.",
  send: "Jetzt senden",
  sent: (n, failed) => `An ${n} gesendet.${failed ? ` ${failed} konnten nicht gesendet werden.` : ""}`,
  noMail: "Auf diesem Server ist kein Mailversand eingerichtet: Kopiere den Text und sende ihn selbst.",
  past: "Updates",
  unsent: "Entwurf, nicht gesendet",
  sentOn: (date, n) => `Gesendet am ${date} an ${n}`,
  remove: "Entfernen",
  error: "Nicht gespeichert: Die Zahlen liessen sich gerade nicht lesen.",
  sendError: "Nicht gesendet: Prüf die Adressen (höchstens 30).",
};

const gsw: UpdateWords = {
  ...de,
  linkBody: "D Zahle vom Monet als Update i eim Schritt, für Insider und für Ussestehendi. Es Modäll entwirft nur, wänn du s wotsch; schicke tuesch du.",
  lead: "Us de Zahle vom Monet gmacht, jedi so, wie s Board si zeigt. Ergänz eigeti Notize und Bitte; speicher s so, oder lah es gratis Modäll de Text um d Zahle schriibe. Jedi Zahl im Entwurf wird prüeft; gschickt wird erscht, wänn du uf Schicke drucksch.",
  highlights: "Was guet gloffe isch, i dine Wort",
  lowlights: "Was nöd guet gloffe isch, i dine Wort",
  notesHint: "Eini pro Ziile. Freiwillig.",
  costLine: (calls, tokens) => `Bevor du drucksch: höchstens ${calls} Modällufrüef, insgesamt höchstens ${tokens} Tokens.`,
  free: "Nur gratis Modäll: Es choschtet nüt.",
  factsOnly: "Kein Entwurf hät d Prüefig bestande; s Update sind d Zahle, wie si sind. Nüt isch erfunde.",
  toHint: "E-Mail-Adrässe, mit Komma trännt. Jedes überchunnt e eigeti Mail.",
  send: "Jetzt schicke",
  noMail: "Uf dem Server isch kei Mailversand iigrichtet: Kopier de Text und schick en sälber.",
  sendError: "Nöd gschickt: Prüef d Adrässe (höchstens 30).",
};

const fr: UpdateWords = {
  link: "Point mensuel",
  linkBody: "Les chiffres du mois en un point mensuel, en une étape, pour les proches et pour l’extérieur. Un modèle ne rédige que si tu le demandes ; c’est toi qui envoies.",
  title: "Point mensuel",
  lead: "Construit à partir des chiffres du mois, chacun tel que le tableau de bord l’affiche. Ajoute tes notes et tes demandes ; enregistre-le tel quel, ou laisse un modèle gratuit écrire le texte autour des chiffres. Chaque nombre du brouillon est vérifié ; rien ne part avant que tu appuies sur envoyer.",
  insider: "Proches",
  insiderBody: "Conseil, investisseurs, prêteurs : tous les chiffres, la trésorerie, la consommation et l’autonomie, ce qui a mal tourné, ce qui ne se calcule pas encore.",
  outsider: "Extérieur",
  outsiderBody: "Business angels, amis, un cercle plus large : croissance et usage seulement. Il précise que les chiffres financiers vont aux investisseurs à part.",
  highlights: "Ce qui a bien marché, avec tes mots",
  lowlights: "Ce qui n’a pas bien marché, avec tes mots",
  asks: "Tes demandes",
  notesHint: "Une par ligne. Facultatif.",
  language: "Langue du brouillon",
  english: "Anglais",
  thisLanguage: "Langue de cette page",
  writeIn: "French, as written in Switzerland",
  costLine: (calls, tokens) => `Avant d’appuyer : au plus ${calls} appels à un modèle, au plus ${tokens} jetons en tout.`,
  free: "Modèles gratuits seulement : cela ne coûte rien.",
  plain: "Enregistrer sans modèle",
  draft: "Rédiger avec un modèle gratuit",
  checked: (model) => `Rédigé par ${model} ; chaque nombre vérifié par rapport aux chiffres.`,
  factsOnly: "Aucun brouillon n’a passé la vérification ; le point reprend les chiffres tels quels. Rien n’a été inventé.",
  draftTitle: (month) => `Point pour ${month}`,
  save: "Enregistrer les modifications",
  saved: "Enregistré.",
  to: "Envoyer à",
  toHint: "Adresses e-mail, séparées par des virgules. Chacun reçoit son propre e-mail.",
  send: "Envoyer maintenant",
  sent: (n, failed) => `Envoyé à ${n}.${failed ? ` ${failed} n’ont pas pu être envoyés.` : ""}`,
  noMail: "L’envoi d’e-mails n’est pas configuré sur ce serveur : copie le texte et envoie-le toi-même.",
  past: "Points mensuels",
  unsent: "Brouillon, pas envoyé",
  sentOn: (date, n) => `Envoyé le ${date} à ${n}`,
  remove: "Supprimer",
  error: "Non enregistré : les chiffres n’ont pas pu être lus pour l’instant.",
  sendError: "Non envoyé : vérifie les adresses (30 au plus).",
};

const it: UpdateWords = {
  link: "Aggiornamento mensile",
  linkBody: "Le cifre del mese come aggiornamento in un passo, per chi è dentro e per chi è fuori. Un modello scrive una bozza solo se lo chiedi; l’invio lo fai tu.",
  title: "Aggiornamento mensile",
  lead: "Costruito dalle cifre del mese, ognuna come la mostra il cruscotto. Aggiungi note e richieste; salvalo così, o lascia che un modello gratuito scriva il testo attorno alle cifre. Ogni numero della bozza è verificato; nulla parte finché non premi invia.",
  insider: "Interni",
  insiderBody: "Consiglio, investitori, finanziatori: tutte le cifre, cassa, consumo e autonomia, cosa è andato male, cosa non si può ancora calcolare.",
  outsider: "Esterni",
  outsiderBody: "Business angel, amici, una cerchia più ampia: solo crescita e uso. Dice che le cifre finanziarie vanno agli investitori a parte.",
  highlights: "Cosa è andato bene, con parole tue",
  lowlights: "Cosa non è andato bene, con parole tue",
  asks: "Le tue richieste",
  notesHint: "Una per riga. Facoltativo.",
  language: "Lingua della bozza",
  english: "Inglese",
  thisLanguage: "Lingua di questa pagina",
  writeIn: "Italian, as written in Switzerland",
  costLine: (calls, tokens) => `Prima di premere: al massimo ${calls} chiamate a un modello, al massimo ${tokens} token in tutto.`,
  free: "Solo modelli gratuiti: non costa nulla.",
  plain: "Salva senza modello",
  draft: "Bozza con un modello gratuito",
  checked: (model) => `Bozza di ${model}; ogni numero verificato sulle cifre.`,
  factsOnly: "Nessuna bozza ha superato la verifica; l’aggiornamento sono le cifre come sono. Nulla è stato inventato.",
  draftTitle: (month) => `Aggiornamento per ${month}`,
  save: "Salva le modifiche",
  saved: "Salvato.",
  to: "Invia a",
  toHint: "Indirizzi e-mail separati da virgole. Ognuno riceve la sua e-mail.",
  send: "Invia ora",
  sent: (n, failed) => `Inviato a ${n}.${failed ? ` ${failed} non sono stati inviati.` : ""}`,
  noMail: "L’invio di e-mail non è configurato su questo server: copia il testo e invialo tu.",
  past: "Aggiornamenti",
  unsent: "Bozza, non inviata",
  sentOn: (date, n) => `Inviato il ${date} a ${n}`,
  remove: "Rimuovi",
  error: "Non salvato: le cifre non si sono potute leggere ora.",
  sendError: "Non inviato: controlla gli indirizzi (al massimo 30).",
};

const rm: UpdateWords = {
  link: "Infurmaziun mensila",
  linkBody: "Las cifras dal mais sco infurmaziun en in pass, per ils internals e per ils externs. In model fa in sboz mo sche ti al dumondas; tramettere fas ti.",
  title: "Infurmaziun mensila",
  lead: "Fatga or da las cifras dal mais, mintgina sco che la tavla la mussa. Agiunta tias notizias e dumondas; memorisescha la uschia, u lascha scriver in model gratuit il text enturn las cifras. Mintga dumber en il sboz vegn controllà; nagut na va davent avant che ti smatgs sin trametter.",
  insider: "Internals",
  insiderBody: "Cussegl, investiders, crediturs: tut las cifras, cassa, consum e durada, tge ch’è ì mal, tge che na sa anc betg calcular.",
  outsider: "Externs",
  outsiderBody: "Angels, amis, in circul pli vast: mo creschament ed utilisaziun. I di che las cifras da daners van separadamain als investiders.",
  highlights: "Tge ch’è ì bain, cun tes pleds",
  lowlights: "Tge ch’è betg ì bain, cun tes pleds",
  asks: "Tias dumondas",
  notesHint: "Ina per lingia. Facultativ.",
  language: "Lingua dal sboz",
  english: "Englais",
  thisLanguage: "Lingua da questa pagina",
  writeIn: "Romansh (Rumantsch Grischun)",
  costLine: (calls, tokens) => `Avant che ti smatgs: maximalmain ${calls} clomadas d’in model, en tut maximalmain ${tokens} tokens.`,
  free: "Mo models gratuits: quai na custa nagut.",
  plain: "Memorisar senza model",
  draft: "Far in sboz cun in model gratuit",
  checked: (model) => `Sboz da ${model}; mintga dumber controllà cun las cifras.`,
  factsOnly: "Nagin sboz n’ha passà la controlla; l’infurmaziun èn las cifras sco ch’ellas èn. Nagut n’è vegnì inventà.",
  draftTitle: (month) => `Infurmaziun per ${month}`,
  save: "Memorisar las midadas",
  saved: "Memorisà.",
  to: "Trametter a",
  toHint: "Adressas d’e-mail, separadas cun commas. Mintgin survegn in agen e-mail.",
  send: "Trametter ussa",
  sent: (n, failed) => `Tramess a ${n}.${failed ? ` ${failed} n’han betg pudì vegnir tramess.` : ""}`,
  noMail: "Sin quest server n’è nagina spediziun d’e-mails installada: copiescha il text e trametta el sez.",
  past: "Infurmaziuns",
  unsent: "Sboz, betg tramess",
  sentOn: (date, n) => `Tramess ils ${date} a ${n}`,
  remove: "Allontanar",
  error: "Betg memorisà: las cifras n’han betg pudì vegnir legidas ussa.",
  sendError: "Betg tramess: controllescha las adressas (maximalmain 30).",
};

const ru: UpdateWords = {
  link: "Ежемесячный отчёт",
  linkBody: "Цифры месяца в виде отчёта за один шаг, для своих и для внешних. Модель пишет черновик, только если ты попросишь; отправляешь ты.",
  title: "Ежемесячный отчёт",
  lead: "Собран из цифр месяца, каждая так, как её показывает панель. Добавь свои заметки и просьбы; сохрани как есть или дай бесплатной модели написать текст вокруг цифр. Каждое число в черновике проверяется; ничего не уходит, пока ты не нажмёшь «Отправить».",
  insider: "Свои",
  insiderBody: "Совет, инвесторы, кредиторы: все цифры, касса, расход и запас, что пошло не так, что пока нельзя посчитать.",
  outsider: "Внешние",
  outsiderBody: "Бизнес-ангелы, друзья, широкий круг: только рост и использование. В нём сказано, что денежные цифры уходят инвесторам отдельно.",
  highlights: "Что получилось, своими словами",
  lowlights: "Что не получилось, своими словами",
  asks: "Твои просьбы",
  notesHint: "По одной в строке. Необязательно.",
  language: "Язык черновика",
  english: "Английский",
  thisLanguage: "Язык этой страницы",
  writeIn: "Russian",
  costLine: (calls, tokens) => `Перед нажатием: не больше ${calls} обращений к модели, всего не больше ${tokens} токенов.`,
  free: "Только бесплатные модели: это ничего не стоит.",
  plain: "Сохранить без модели",
  draft: "Черновик бесплатной моделью",
  checked: (model) => `Черновик от ${model}; каждое число сверено с цифрами.`,
  factsOnly: "Ни один черновик не прошёл проверку, поэтому отчёт — это цифры как есть. Ничего не выдумано.",
  draftTitle: (month) => `Отчёт за ${month}`,
  save: "Сохранить изменения",
  saved: "Сохранено.",
  to: "Кому отправить",
  toHint: "Адреса e-mail через запятую. Каждый получит отдельное письмо.",
  send: "Отправить сейчас",
  sent: (n, failed) => `Отправлено: ${n}.${failed ? ` Не удалось отправить: ${failed}.` : ""}`,
  noMail: "На этом сервере не настроена отправка почты: скопируй текст и отправь сам.",
  past: "Отчёты",
  unsent: "Черновик, не отправлен",
  sentOn: (date, n) => `Отправлено ${date}, получателей: ${n}`,
  remove: "Удалить",
  error: "Не сохранено: цифры сейчас не удалось прочитать.",
  sendError: "Не отправлено: проверь адреса (не больше 30).",
};

export const UPDATE_WORDS: PerLocale<UpdateWords> = { de, gsw, fr, it, rm, en, ru };
export const updateWords = (locale: string) => pick(UPDATE_WORDS, locale);
