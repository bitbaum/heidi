import type { SpendPathId, SpendVerdict } from "../../domain/admin/spend-safety.ts";
import { pick, type PerLocale } from "./portal.ts";

/** Spending safety (`/manage/money/safety`): can anything cost money today, and what is left before people can pay. */
export type SafetyWords = {
  link: string;
  linkBody: string;
  title: string;
  lead: string;
  safe: string;
  open: string;
  paths: Record<SpendPathId, { name: string; what: string }>;
  verdicts: Record<SpendVerdict, string>;
  set: string;
  unset: string;
  caps: string;
  capsLead: string;
  heidi: string;
  fleet: string;
  capLine: (calls: string, input: string, output: string) => string;
  pay: string;
  payLead: string;
  railOn: string;
  railOff: string;
  missing: string;
  last: string;
  lastSteps: string[];
  owner: string;
  settings: string;
};

const en: SafetyWords = {
  link: "Spending safety",
  linkBody: "Can anything cost money today? Every way Heidi could run up a bill, its switch, and what is left before people can pay.",
  title: "Spending safety",
  lead: "Every way this deployment could cost money, read from its settings right now. Only names are shown, never values.",
  safe: "Nothing can bill the owner today.",
  open: "Something can cost money today, inside the daily caps below.",
  paths: {
    models: { name: "Stronger models for Plus and Max", what: "Paid models a subscription buys, at OpenRouter." },
    fallback: { name: "Paid fallback model", what: "Answers paying people when the free models are busy. Never for the free tier." },
    voice: { name: "Server voice", what: "Read-aloud made on the server (Gemini), billed per call." },
    dictation: { name: "Dictation", what: "Speech to text at Groq, billed per audio second on a paid Groq plan." },
    mail: { name: "Email", what: "Sign-in and notice mails through Resend." },
    "own-key": { name: "A learner's own key", what: "Billed to the learner by their provider, never to Heidi." },
    stripe: { name: "Stripe", what: "Takes its fee out of each payment received. A test key moves no money." },
  },
  verdicts: {
    blocked: "Off: cannot cost anything",
    capped: "On: can cost money, capped per day",
    account: "Costs only on a paid plan of the provider account",
    fees: "Live: fees out of money received, never a bill",
    never: "Never bills the owner",
  },
  set: "set",
  unset: "not set",
  caps: "Daily caps on paid calls (UTC day)",
  capsLead: "Both must have room before a paid call is made. A call over a cap is not made; the free models answer instead.",
  heidi: "Heidi",
  fleet: "All apps together",
  capLine: (calls, input, output) => `${calls} calls · ${input} tokens in · ${output} tokens out`,
  pay: "Ready to take payments",
  payLead: "What each way of paying still needs, from the payments checklist.",
  railOn: "On",
  railOff: "Off",
  missing: "Missing",
  last: "The last step, once everything else is ready",
  lastSteps: [
    "In Stripe, switch the account to live: finish the business verification and add the bank account for payouts.",
    "Copy the live secret key (sk_live_…) from https://dashboard.stripe.com/apikeys and paste it in «Zahlungen».",
    "Press «Stripe einrichten» once more: it makes the products, prices, portal and webhook in live mode.",
  ],
  owner: "Full payments checklist",
  settings: "Payment settings",
};

const de: SafetyWords = {
  link: "Kostenschutz",
  linkBody: "Kann heute etwas Geld kosten? Jeder Weg, auf dem Heidi eine Rechnung auslösen könnte, sein Schalter, und was bis zum Bezahlen noch fehlt.",
  title: "Kostenschutz",
  lead: "Jeder Weg, auf dem diese Installation Geld kosten könnte, gelesen aus ihren Einstellungen in diesem Moment. Gezeigt werden nur Namen, nie Werte.",
  safe: "Heute kann nichts dem Inhaber etwas verrechnen.",
  open: "Heute kann etwas Geld kosten, innerhalb der Tageslimiten unten.",
  paths: {
    models: { name: "Stärkere Modelle für Plus und Max", what: "Bezahlte Modelle, die ein Abo kauft, bei OpenRouter." },
    fallback: { name: "Bezahltes Ersatzmodell", what: "Antwortet Zahlenden, wenn die Gratismodelle besetzt sind. Nie für die Gratisstufe." },
    voice: { name: "Server-Stimme", what: "Vorlesen auf dem Server (Gemini), pro Aufruf verrechnet." },
    dictation: { name: "Diktat", what: "Sprache zu Text bei Groq, mit einem bezahlten Groq-Plan pro Audiosekunde verrechnet." },
    mail: { name: "E-Mail", what: "Anmelde- und Hinweis-Mails über Resend." },
    "own-key": { name: "Eigener Schlüssel einer Person", what: "Ihr Anbieter verrechnet es ihr, nie Heidi." },
    stripe: { name: "Stripe", what: "Zieht die Gebühr von jeder erhaltenen Zahlung ab. Ein Testschlüssel bewegt kein Geld." },
  },
  verdicts: {
    blocked: "Aus: kann nichts kosten",
    capped: "An: kann Geld kosten, pro Tag begrenzt",
    account: "Kostet nur mit einem bezahlten Plan beim Anbieter",
    fees: "Live: Gebühren aus erhaltenem Geld, nie eine Rechnung",
    never: "Verrechnet dem Inhaber nie etwas",
  },
  set: "gesetzt",
  unset: "nicht gesetzt",
  caps: "Tageslimiten für bezahlte Aufrufe (UTC-Tag)",
  capsLead: "Beide müssen Platz haben, bevor ein bezahlter Aufruf gemacht wird. Ein Aufruf über der Limite wird nicht gemacht; dann antworten die Gratismodelle.",
  heidi: "Heidi",
  fleet: "Alle Apps zusammen",
  capLine: (calls, input, output) => `${calls} Aufrufe · ${input} Tokens hinein · ${output} Tokens heraus`,
  pay: "Bereit für Zahlungen",
  payLead: "Was jede Zahlungsart noch braucht, aus der Zahlungs-Checkliste.",
  railOn: "An",
  railOff: "Aus",
  missing: "Fehlt",
  last: "Der letzte Schritt, wenn alles andere bereit ist",
  lastSteps: [
    "In Stripe das Konto auf live stellen: die Prüfung des Unternehmens abschliessen und das Bankkonto für Auszahlungen hinterlegen.",
    "Den Live-Geheimschlüssel (sk_live_…) unter https://dashboard.stripe.com/apikeys kopieren und in «Zahlungen» einfügen.",
    "Noch einmal «Stripe einrichten» drücken: Es legt Produkte, Preise, Portal und Webhook im Live-Modus an.",
  ],
  owner: "Ganze Zahlungs-Checkliste",
  settings: "Zahlungseinstellungen",
};

const gsw: SafetyWords = {
  ...de,
  linkBody: "Chan hüt öppis Gäld choschte? Jede Wäg, wo Heidi e Rächnig chönnt uslöse, sin Schalter, und was bis zum Zahle no fehlt.",
  safe: "Hüt cha nüt em Inhaber öppis verrächne.",
  open: "Hüt cha öppis Gäld choschte, innerhalb vo de Tageslimite unde.",
  last: "De letschti Schritt, wänn alles anderi parat isch",
};

const fr: SafetyWords = {
  link: "Protection des coûts",
  linkBody: "Quelque chose peut-il coûter de l’argent aujourd’hui ? Chaque voie par laquelle Heidi pourrait générer une facture, son interrupteur, et ce qui manque avant que l’on puisse payer.",
  title: "Protection des coûts",
  lead: "Chaque voie par laquelle ce déploiement pourrait coûter de l’argent, lue dans ses réglages à l’instant. Seuls les noms sont affichés, jamais les valeurs.",
  safe: "Rien ne peut être facturé au propriétaire aujourd’hui.",
  open: "Quelque chose peut coûter de l’argent aujourd’hui, dans les limites journalières ci-dessous.",
  paths: {
    models: { name: "Modèles plus puissants pour Plus et Max", what: "Modèles payants qu’un abonnement achète, chez OpenRouter." },
    fallback: { name: "Modèle de secours payant", what: "Répond aux personnes qui paient quand les modèles gratuits sont occupés. Jamais pour l’offre gratuite." },
    voice: { name: "Voix du serveur", what: "Lecture à voix haute faite sur le serveur (Gemini), facturée par appel." },
    dictation: { name: "Dictée", what: "Parole en texte chez Groq, facturée à la seconde d’audio avec un forfait Groq payant." },
    mail: { name: "E-mail", what: "Mails de connexion et d’avis via Resend." },
    "own-key": { name: "Clé propre d’un apprenant", what: "Facturée à l’apprenant par son fournisseur, jamais à Heidi." },
    stripe: { name: "Stripe", what: "Prélève sa commission sur chaque paiement reçu. Une clé de test ne déplace pas d’argent." },
  },
  verdicts: {
    blocked: "Désactivé : ne peut rien coûter",
    capped: "Activé : peut coûter, plafonné par jour",
    account: "Ne coûte qu’avec un forfait payant chez le fournisseur",
    fees: "Live : commissions sur l’argent reçu, jamais une facture",
    never: "Ne facture jamais le propriétaire",
  },
  set: "défini",
  unset: "non défini",
  caps: "Plafonds journaliers des appels payants (jour UTC)",
  capsLead: "Les deux doivent avoir de la marge avant un appel payant. Un appel au-delà d’un plafond n’est pas fait ; les modèles gratuits répondent à la place.",
  heidi: "Heidi",
  fleet: "Toutes les apps ensemble",
  capLine: (calls, input, output) => `${calls} appels · ${input} jetons entrants · ${output} jetons sortants`,
  pay: "Prêt à encaisser",
  payLead: "Ce qu’il manque encore à chaque moyen de paiement, selon la liste de contrôle des paiements.",
  railOn: "Activé",
  railOff: "Désactivé",
  missing: "Manque",
  last: "La dernière étape, quand tout le reste est prêt",
  lastSteps: [
    "Dans Stripe, passer le compte en live : terminer la vérification de l’entreprise et ajouter le compte bancaire pour les versements.",
    "Copier la clé secrète live (sk_live_…) sur https://dashboard.stripe.com/apikeys et la coller dans «Zahlungen».",
    "Appuyer encore une fois sur «Stripe einrichten» : il crée produits, prix, portail et webhook en mode live.",
  ],
  owner: "Liste de contrôle complète",
  settings: "Réglages des paiements",
};

const it: SafetyWords = {
  link: "Protezione dai costi",
  linkBody: "Qualcosa può costare denaro oggi? Ogni via con cui Heidi potrebbe generare una fattura, il suo interruttore e cosa manca prima che si possa pagare.",
  title: "Protezione dai costi",
  lead: "Ogni via con cui questa installazione potrebbe costare denaro, letta dalle sue impostazioni in questo momento. Si mostrano solo i nomi, mai i valori.",
  safe: "Oggi nulla può essere addebitato al proprietario.",
  open: "Oggi qualcosa può costare denaro, entro i limiti giornalieri qui sotto.",
  paths: {
    models: { name: "Modelli più forti per Plus e Max", what: "Modelli a pagamento che un abbonamento acquista, su OpenRouter." },
    fallback: { name: "Modello di riserva a pagamento", what: "Risponde a chi paga quando i modelli gratuiti sono occupati. Mai per il livello gratuito." },
    voice: { name: "Voce del server", what: "Lettura ad alta voce fatta sul server (Gemini), addebitata per chiamata." },
    dictation: { name: "Dettatura", what: "Voce in testo su Groq, addebitata al secondo di audio con un piano Groq a pagamento." },
    mail: { name: "E-mail", what: "Mail di accesso e di avviso tramite Resend." },
    "own-key": { name: "Chiave propria di chi impara", what: "Addebitata a chi impara dal suo fornitore, mai a Heidi." },
    stripe: { name: "Stripe", what: "Trattiene la sua commissione da ogni pagamento ricevuto. Una chiave di test non sposta denaro." },
  },
  verdicts: {
    blocked: "Spento: non può costare nulla",
    capped: "Acceso: può costare, con limite giornaliero",
    account: "Costa solo con un piano a pagamento presso il fornitore",
    fees: "Live: commissioni sul denaro ricevuto, mai una fattura",
    never: "Non addebita mai nulla al proprietario",
  },
  set: "impostato",
  unset: "non impostato",
  caps: "Limiti giornalieri delle chiamate a pagamento (giorno UTC)",
  capsLead: "Entrambi devono avere margine prima di una chiamata a pagamento. Una chiamata oltre il limite non viene fatta; rispondono i modelli gratuiti.",
  heidi: "Heidi",
  fleet: "Tutte le app insieme",
  capLine: (calls, input, output) => `${calls} chiamate · ${input} token in entrata · ${output} token in uscita`,
  pay: "Pronti a incassare",
  payLead: "Cosa manca ancora a ogni modo di pagare, dalla lista di controllo dei pagamenti.",
  railOn: "Acceso",
  railOff: "Spento",
  missing: "Manca",
  last: "L’ultimo passo, quando tutto il resto è pronto",
  lastSteps: [
    "In Stripe, passare il conto a live: completare la verifica dell’azienda e aggiungere il conto bancario per i versamenti.",
    "Copiare la chiave segreta live (sk_live_…) da https://dashboard.stripe.com/apikeys e incollarla in «Zahlungen».",
    "Premere ancora una volta «Stripe einrichten»: crea prodotti, prezzi, portale e webhook in modalità live.",
  ],
  owner: "Lista di controllo completa",
  settings: "Impostazioni dei pagamenti",
};

const rm: SafetyWords = {
  link: "Protecziun dals custs",
  linkBody: "Po insatge custar daners oz? Mintga via, sin la quala Heidi pudess chaschunar in quint, ses interruptur e quai che manca anc avant ch’ins po pajar.",
  title: "Protecziun dals custs",
  lead: "Mintga via, sin la quala questa installaziun pudess custar daners, legida ord ses parameters en quest mument. Mussads vegnan mo nums, mai valurs.",
  safe: "Oz na po nagut vegnir mess a quint al possessur.",
  open: "Oz po insatge custar daners, entaifer ils limits dal di sutvart.",
  paths: {
    models: { name: "Models pli ferms per Plus e Max", what: "Models cun pajament ch’in abunament cumpra, tar OpenRouter." },
    fallback: { name: "Model da reserva cun pajament", what: "Respunda a persunas che pajan, cura ch’ils models gratuits èn occupads. Mai per il stgalim gratuit." },
    voice: { name: "Vusch dal server", what: "Leger ad auta vusch sin il server (Gemini), mess a quint per clom." },
    dictation: { name: "Dictat", what: "Lingua en text tar Groq, messa a quint per secunda d’audio cun in plan Groq cun pajament." },
    mail: { name: "E-mail", what: "Mails d’annunzia e d’avis via Resend." },
    "own-key": { name: "Clav atgna d’ina persuna", what: "Ses purschider la metta a quint a la persuna, mai a Heidi." },
    stripe: { name: "Stripe", what: "Retegna sia taxa da mintga pajament retschavì. Ina clav da test na mova nagins daners." },
  },
  verdicts: {
    blocked: "Deactivà: na po custar nagut",
    capped: "Activà: po custar, limità per di",
    account: "Custa mo cun in plan cun pajament tar il purschider",
    fees: "Live: taxas ord daners retschavids, mai in quint",
    never: "Na metta mai insatge a quint al possessur",
  },
  set: "definì",
  unset: "betg definì",
  caps: "Limits dal di per cloms cun pajament (di UTC)",
  capsLead: "Omadus ston avair plaz avant ch’in clom cun pajament vegn fatg. In clom sur il limit na vegn betg fatg; lura respundan ils models gratuits.",
  heidi: "Heidi",
  fleet: "Tut las apps ensemen",
  capLine: (calls, input, output) => `${calls} cloms · ${input} tokens en · ${output} tokens or`,
  pay: "Pront per pajaments",
  payLead: "Quai che mintga moda da pajar dovra anc, tenor la glista da controlla dals pajaments.",
  railOn: "Activà",
  railOff: "Deactivà",
  missing: "Manca",
  last: "L’ultim pass, cura che tut il auter è pront",
  lastSteps: [
    "En Stripe metter il conto sin live: terminar la verificaziun da l’interpresa e deponer il conto da banca per ils pajaments ora.",
    "Copiar la clav secreta live (sk_live_…) sin https://dashboard.stripe.com/apikeys e la tschentar en «Zahlungen».",
    "Smatgar anc ina giada «Stripe einrichten»: el fa products, pretschs, portal e webhook en il modus live.",
  ],
  owner: "Glista da controlla cumpletta",
  settings: "Parameters dals pajaments",
};

const ru: SafetyWords = {
  link: "Защита от расходов",
  linkBody: "Может ли сегодня что-то стоить денег? Каждый путь, которым Heidi может создать счёт, его выключатель и что осталось до приёма оплаты.",
  title: "Защита от расходов",
  lead: "Каждый путь, которым эта установка может стоить денег, прочитан из её настроек прямо сейчас. Показаны только имена, никогда значения.",
  safe: "Сегодня владельцу ничего не может быть выставлено.",
  open: "Сегодня что-то может стоить денег, в пределах дневных лимитов ниже.",
  paths: {
    models: { name: "Сильные модели для Plus и Max", what: "Платные модели, которые покупает подписка, в OpenRouter." },
    fallback: { name: "Платная резервная модель", what: "Отвечает платящим, когда бесплатные модели заняты. Никогда для бесплатного уровня." },
    voice: { name: "Голос сервера", what: "Чтение вслух на сервере (Gemini), оплата за каждый вызов." },
    dictation: { name: "Диктовка", what: "Речь в текст в Groq, оплата за секунду аудио на платном тарифе Groq." },
    mail: { name: "Почта", what: "Письма для входа и уведомления через Resend." },
    "own-key": { name: "Собственный ключ ученика", what: "Оплачивает сам ученик у своего провайдера, никогда Heidi." },
    stripe: { name: "Stripe", what: "Берёт комиссию с каждого полученного платежа. Тестовый ключ не двигает денег." },
  },
  verdicts: {
    blocked: "Выкл.: ничего не стоит",
    capped: "Вкл.: может стоить денег, с дневным лимитом",
    account: "Стоит денег только на платном тарифе у провайдера",
    fees: "Live: комиссия из полученных денег, никогда не счёт",
    never: "Никогда не выставляет счёт владельцу",
  },
  set: "задано",
  unset: "не задано",
  caps: "Дневные лимиты платных вызовов (день UTC)",
  capsLead: "Оба должны иметь запас, прежде чем платный вызов будет сделан. Вызов сверх лимита не делается; отвечают бесплатные модели.",
  heidi: "Heidi",
  fleet: "Все приложения вместе",
  capLine: (calls, input, output) => `${calls} вызовов · ${input} токенов на вход · ${output} токенов на выход`,
  pay: "Готовность к приёму оплаты",
  payLead: "Что ещё нужно каждому способу оплаты, по списку проверки платежей.",
  railOn: "Вкл.",
  railOff: "Выкл.",
  missing: "Не хватает",
  last: "Последний шаг, когда всё остальное готово",
  lastSteps: [
    "В Stripe перевести аккаунт в live: завершить проверку компании и указать банковский счёт для выплат.",
    "Скопировать live-ключ (sk_live_…) на https://dashboard.stripe.com/apikeys и вставить его в «Zahlungen».",
    "Ещё раз нажать «Stripe einrichten»: он создаст продукты, цены, портал и вебхук в режиме live.",
  ],
  owner: "Полный список проверки платежей",
  settings: "Настройки платежей",
};

export const SAFETY_WORDS: PerLocale<SafetyWords> = { de, gsw, fr, it, rm, en, ru };
export const safetyWords = (locale: string) => pick(SAFETY_WORDS, locale);
