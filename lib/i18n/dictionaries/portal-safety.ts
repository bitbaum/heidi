import type { SpendPathId, SpendVerdict } from "../../domain/admin/spend-safety.ts";
import { pick, type PerLocale } from "./portal.ts";

/** Spending safety (`/manage/money/safety`): can anything cost money today, and what is left before people can pay. */
export type SafetyWords = {
  link: string;
  linkBody: string;
  /** The owner's money policy (`/manage/money/policy`). */
  policy: string;
  policyBody: string;
  title: string;
  lead: string;
  safe: string;
  open: string;
  paths: Record<SpendPathId, { name: string; what: string }>;
  verdicts: Record<SpendVerdict, string>;
  set: string;
  unset: string;
  zero: string;
  funded: string;
  fundedLead: string;
  fundedRows: Record<"revenue" | "budget" | "spent", string>;
  payers: (n: number) => string;
  fundedNone: string;
  fundedUnreadable: string;
  zeroItems: string[];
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
  policy: "What AI may cost",
  policyBody: "Who pays for the models, how much of every payment you keep, and the most you are ready to lose.",
  title: "Spending safety",
  lead: "Every way this deployment could cost money, read from its settings right now. Only names are shown, never values.",
  safe: "Nothing can bill the owner today.",
  open: "Something can cost money today, inside the daily caps below.",
  paths: {
    models: { name: "Stronger models for Plus and Max", what: "Paid models a subscription buys, at OpenRouter." },
    fallback: { name: "Paid fallback model", what: "Answers paying people when the free models are busy. Never for the free tier." },
    "pass-route": { name: "Own keys for the Plus and Max route", what: "Keys used only for paying people's chat (HEIDI_PASS_<VENDOR>_API_KEY). Not behind the paid switches: they cost money only if that account is on a paid plan, which the code cannot see." },
    voice: { name: "Server voice", what: "Read-aloud made on the server (Gemini), billed per call. The key's Google project has billing: about $567 on 10–11 Nov 2026 when it sat in the free chain. It is never in the free chain again." },
    groq: { name: "Groq: the free chat, dictation and speech check", what: "All three run on this one Groq key. On Groq's Free plan nothing is billed. If the account is on a paid plan, every call is billed, the free chat included, and Heidi cannot tell: check that the plan in the Groq console says Free." },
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
  zero: "Costs nothing",
  funded: "What customers' payments allow for AI (last 30 days)",
  fundedLead: "Heidi spends customers' money on AI, never its own: each paying person allows 12% of what they paid, up to their plan's cap. A paid key fits when its monthly cost stays under the middle number. The decision is the owner's.",
  fundedRows: { revenue: "Paid by customers", budget: "Allowed for AI", spent: "Spent on paid AI" },
  payers: (n) => `${n} paying`,
  fundedNone: "Nobody has paid yet, so nothing is allowed for a paid model.",
  fundedUnreadable: "The payments could not be read.",
  zeroItems: [
    "Guests and free accounts: free models only (Groq and OpenRouter free tiers); a test keeps every paid model out of their chain.",
    "Read-aloud of course audio: pre-recorded files with open voices, no call to any vendor.",
    "Speech measuring on the device: runs in the browser.",
    "The free tiers' daily ceiling (HEIDI_TEASER_DAILY_CEILING_CHF, default 1) only bites if a free provider starts billing.",
    "The scheduled reading job runs on the free chain: no money, but it uses the shared free quota.",
  ],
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
  policy: "Was KI kosten darf",
  policyBody: "Wer die Modelle bezahlt, wie viel du von jeder Zahlung behältst und wie viel du höchstens verlieren willst.",
  title: "Kostenschutz",
  lead: "Jeder Weg, auf dem diese Installation Geld kosten könnte, gelesen aus ihren Einstellungen in diesem Moment. Gezeigt werden nur Namen, nie Werte.",
  safe: "Heute kann nichts dem Inhaber etwas verrechnen.",
  open: "Heute kann etwas Geld kosten, innerhalb der Tageslimiten unten.",
  paths: {
    models: { name: "Stärkere Modelle für Plus und Max", what: "Bezahlte Modelle, die ein Abo kauft, bei OpenRouter." },
    fallback: { name: "Bezahltes Ersatzmodell", what: "Antwortet Zahlenden, wenn die Gratismodelle besetzt sind. Nie für die Gratisstufe." },
    "pass-route": { name: "Eigene Schlüssel für den Plus- und Max-Weg", what: "Schlüssel nur für den Chat zahlender Personen (HEIDI_PASS_<VENDOR>_API_KEY). Nicht hinter den Bezahl-Schaltern: Sie kosten nur, wenn dieses Konto einen bezahlten Plan hat, und das sieht der Code nicht." },
    voice: { name: "Server-Stimme", what: "Vorlesen auf dem Server (Gemini), pro Aufruf verrechnet. Das Google-Projekt des Schlüssels verrechnet: rund 567 USD am 10.–11. Nov. 2026, als er in der Gratiskette stand. In die Gratiskette kommt er nie mehr." },
    groq: { name: "Groq: der Gratis-Chat, das Diktat und die Sprachprüfung", what: "Alle drei laufen über diesen einen Groq-Schlüssel. Im Free-Plan von Groq wird nichts verrechnet. Ist das Konto auf einem bezahlten Plan, wird jeder Aufruf verrechnet, auch der Gratis-Chat, und Heidi merkt es nicht: In der Groq-Konsole prüfen, dass der Plan Free heisst." },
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
  zero: "Kostet nichts",
  funded: "Was die Zahlungen der Kundschaft für KI erlauben (letzte 30 Tage)",
  fundedLead: "Heidi gibt für KI das Geld der Kundschaft aus, nie das eigene: Jede zahlende Person erlaubt 12 % dessen, was sie bezahlt hat, bis zur Limite ihres Plans. Ein bezahlter Schlüssel passt, wenn seine Monatskosten unter der mittleren Zahl bleiben. Entscheiden tut der Inhaber.",
  fundedRows: { revenue: "Von der Kundschaft bezahlt", budget: "Für KI erlaubt", spent: "Für bezahlte KI ausgegeben" },
  payers: (n) => `${n} zahlend`,
  fundedNone: "Noch hat niemand bezahlt, also ist nichts für ein bezahltes Modell erlaubt.",
  fundedUnreadable: "Die Zahlungen konnten nicht gelesen werden.",
  zeroItems: [
    "Gäste und Gratiskonten: nur Gratismodelle (Gratisstufen von Groq und OpenRouter); ein Test hält jedes bezahlte Modell aus ihrer Kette.",
    "Vorlesen der Kurs-Audios: vorab aufgenommene Dateien mit offenen Stimmen, kein Aufruf bei einem Anbieter.",
    "Sprachmessung auf dem Gerät: läuft im Browser.",
    "Die Tagesobergrenze der Gratisstufen (HEIDI_TEASER_DAILY_CEILING_CHF, Standard 1) greift nur, wenn ein Gratisanbieter zu verrechnen beginnt.",
    "Der geplante Lese-Job läuft auf der Gratiskette: kein Geld, aber er braucht das geteilte Gratiskontingent.",
  ],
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
  policy: "Was KI choschte dörf",
  policyBody: "Wer d Modäll zahlt, wie vil du vo jedere Zahlig bhaltsch und wie vil du höchschtens verlüüre wotsch.",
  safe: "Hüt cha nüt em Inhaber öppis verrächne.",
  open: "Hüt cha öppis Gäld choschte, innerhalb vo de Tageslimite unde.",
  last: "De letschti Schritt, wänn alles anderi parat isch",
};

const fr: SafetyWords = {
  link: "Protection des coûts",
  linkBody: "Quelque chose peut-il coûter de l’argent aujourd’hui ? Chaque voie par laquelle Heidi pourrait générer une facture, son interrupteur, et ce qui manque avant que l’on puisse payer.",
  policy: "Ce que l’IA peut coûter",
  policyBody: "Qui paie les modèles, ce que tu gardes de chaque paiement et ce que tu acceptes de perdre au plus.",
  title: "Protection des coûts",
  lead: "Chaque voie par laquelle ce déploiement pourrait coûter de l’argent, lue dans ses réglages à l’instant. Seuls les noms sont affichés, jamais les valeurs.",
  safe: "Rien ne peut être facturé au propriétaire aujourd’hui.",
  open: "Quelque chose peut coûter de l’argent aujourd’hui, dans les limites journalières ci-dessous.",
  paths: {
    models: { name: "Modèles plus puissants pour Plus et Max", what: "Modèles payants qu’un abonnement achète, chez OpenRouter." },
    fallback: { name: "Modèle de secours payant", what: "Répond aux personnes qui paient quand les modèles gratuits sont occupés. Jamais pour l’offre gratuite." },
    "pass-route": { name: "Clés propres de la voie Plus et Max", what: "Clés utilisées seulement pour le chat des personnes qui paient (HEIDI_PASS_<VENDOR>_API_KEY). Pas derrière les interrupteurs payants : elles ne coûtent que si ce compte a un forfait payant, ce que le code ne voit pas." },
    voice: { name: "Voix du serveur", what: "Lecture à voix haute faite sur le serveur (Gemini), facturée par appel. Le projet Google de la clé facture : environ 567 USD les 10–11 nov. 2026, quand elle était dans la chaîne gratuite. Elle n’y revient jamais." },
    groq: { name: "Groq : le chat gratuit, la dictée et le contrôle de la parole", what: "Les trois passent par cette seule clé Groq. Avec le plan Free de Groq, rien n’est facturé. Si le compte est sur un plan payant, chaque appel est facturé, chat gratuit compris, et Heidi ne peut pas le savoir : vérifier dans la console Groq que le plan indique Free." },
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
  zero: "Ne coûte rien",
  funded: "Ce que les paiements des clients permettent pour l’IA (30 derniers jours)",
  fundedLead: "Heidi dépense l’argent des clients pour l’IA, jamais le sien : chaque personne qui paie permet 12 % de ce qu’elle a payé, jusqu’au plafond de son offre. Une clé payante convient si son coût mensuel reste sous le nombre du milieu. La décision revient au propriétaire.",
  fundedRows: { revenue: "Payé par les clients", budget: "Permis pour l’IA", spent: "Dépensé en IA payante" },
  payers: (n) => `${n} payants`,
  fundedNone: "Personne n’a encore payé, donc rien n’est permis pour un modèle payant.",
  fundedUnreadable: "Les paiements n’ont pas pu être lus.",
  zeroItems: [
    "Invités et comptes gratuits : modèles gratuits seulement (offres gratuites de Groq et OpenRouter) ; un test tient tout modèle payant hors de leur chaîne.",
    "Lecture des audios du cours : fichiers préenregistrés avec des voix ouvertes, aucun appel à un fournisseur.",
    "Mesure de la parole sur l’appareil : tourne dans le navigateur.",
    "Le plafond journalier des offres gratuites (HEIDI_TEASER_DAILY_CEILING_CHF, 1 par défaut) n’agit que si un fournisseur gratuit commence à facturer.",
    "La tâche de lecture planifiée tourne sur la chaîne gratuite : pas d’argent, mais elle consomme le quota gratuit partagé.",
  ],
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
  policy: "Quanto può costare l’IA",
  policyBody: "Chi paga i modelli, quanto trattieni di ogni pagamento e quanto vuoi perdere al massimo.",
  title: "Protezione dai costi",
  lead: "Ogni via con cui questa installazione potrebbe costare denaro, letta dalle sue impostazioni in questo momento. Si mostrano solo i nomi, mai i valori.",
  safe: "Oggi nulla può essere addebitato al proprietario.",
  open: "Oggi qualcosa può costare denaro, entro i limiti giornalieri qui sotto.",
  paths: {
    models: { name: "Modelli più forti per Plus e Max", what: "Modelli a pagamento che un abbonamento acquista, su OpenRouter." },
    fallback: { name: "Modello di riserva a pagamento", what: "Risponde a chi paga quando i modelli gratuiti sono occupati. Mai per il livello gratuito." },
    "pass-route": { name: "Chiavi proprie della via Plus e Max", what: "Chiavi usate solo per la chat di chi paga (HEIDI_PASS_<VENDOR>_API_KEY). Non dietro gli interruttori a pagamento: costano solo se quel conto ha un piano a pagamento, cosa che il codice non vede." },
    voice: { name: "Voce del server", what: "Lettura ad alta voce fatta sul server (Gemini), addebitata per chiamata. Il progetto Google della chiave fattura: circa 567 USD il 10–11 nov. 2026, quando era nella catena gratuita. Non ci torna mai più." },
    groq: { name: "Groq: la chat gratuita, la dettatura e il controllo della voce", what: "Tutti e tre passano da questa unica chiave Groq. Con il piano Free di Groq nulla viene addebitato. Se il conto è su un piano a pagamento, ogni chiamata viene addebitata, chat gratuita compresa, e Heidi non può saperlo: verificare nella console Groq che il piano dica Free." },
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
  zero: "Non costa nulla",
  funded: "Cosa permettono per l’IA i pagamenti dei clienti (ultimi 30 giorni)",
  fundedLead: "Heidi spende per l’IA i soldi dei clienti, mai i propri: ogni persona che paga permette il 12 % di quanto ha pagato, fino al tetto del suo piano. Una chiave a pagamento va bene se il suo costo mensile resta sotto il numero centrale. La decisione spetta al proprietario.",
  fundedRows: { revenue: "Pagato dai clienti", budget: "Permesso per l’IA", spent: "Speso in IA a pagamento" },
  payers: (n) => `${n} paganti`,
  fundedNone: "Nessuno ha ancora pagato, quindi nulla è permesso per un modello a pagamento.",
  fundedUnreadable: "Non è stato possibile leggere i pagamenti.",
  zeroItems: [
    "Ospiti e conti gratuiti: solo modelli gratuiti (livelli gratuiti di Groq e OpenRouter); un test tiene ogni modello a pagamento fuori dalla loro catena.",
    "Lettura degli audio del corso: file preregistrati con voci aperte, nessuna chiamata a un fornitore.",
    "Misura della voce sul dispositivo: gira nel browser.",
    "Il tetto giornaliero dei livelli gratuiti (HEIDI_TEASER_DAILY_CEILING_CHF, predefinito 1) agisce solo se un fornitore gratuito inizia a fatturare.",
    "Il lavoro di lettura pianificato gira sulla catena gratuita: nessun denaro, ma usa la quota gratuita condivisa.",
  ],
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
  policy: "Quant che la IA dastga custar",
  policyBody: "Tgi che paja ils models, quant che ti tegnas da mintga pajament e quant che ti vuls perder il maximum.",
  title: "Protecziun dals custs",
  lead: "Mintga via, sin la quala questa installaziun pudess custar daners, legida ord ses parameters en quest mument. Mussads vegnan mo nums, mai valurs.",
  safe: "Oz na po nagut vegnir mess a quint al possessur.",
  open: "Oz po insatge custar daners, entaifer ils limits dal di sutvart.",
  paths: {
    models: { name: "Models pli ferms per Plus e Max", what: "Models cun pajament ch’in abunament cumpra, tar OpenRouter." },
    fallback: { name: "Model da reserva cun pajament", what: "Respunda a persunas che pajan, cura ch’ils models gratuits èn occupads. Mai per il stgalim gratuit." },
    "pass-route": { name: "Clavs atgnas da la via Plus e Max", what: "Clavs duvradas mo per il chat da persunas che pajan (HEIDI_PASS_<VENDOR>_API_KEY). Betg davos ils interruptors da pajament: ellas custan mo sche quest conto ha in plan cun pajament, quai ch’il code na vesa betg." },
    voice: { name: "Vusch dal server", what: "Leger ad auta vusch sin il server (Gemini), mess a quint per clom. Il project Google da la clav metta a quint: var 567 USD ils 10–11 nov. 2026, cura ch’ella era en la chadaina gratuita. Ella na turna mai pli là." },
    groq: { name: "Groq: il chat gratuit, il dictat e la controlla da la lingua", what: "Tuts trais funcziunan cun quest’unica clav Groq. Cun il plan Free da Groq na vegn nagut mess a quint. Sch’il conto è sin in plan cun pajament, vegn mintga clom mess a quint, er il chat gratuit, e Heidi na po betg savair quai: controllar en la consola Groq ch’il plan haja num Free." },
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
  zero: "Na custa nagut",
  funded: "Quai che ils pajaments da la clientella permettan per IA (ultims 30 dis)",
  fundedLead: "Heidi dat or per IA ils daners da la clientella, mai ils agens: mintga persuna che paja permetta 12 % da quai ch’ella ha pajà, fin al limit da ses plan. Ina clav cun pajament va bain, sch’ses custs al mais restan sut il numer dal mez. Decider fa il possessur.",
  fundedRows: { revenue: "Pajà da la clientella", budget: "Permess per IA", spent: "Dà or per IA cun pajament" },
  payers: (n) => `${n} pajants`,
  fundedNone: "Anc nagin n’ha pajà, pia n’è nagut permess per in model cun pajament.",
  fundedUnreadable: "Ils pajaments n’han betg pudì vegnir legids.",
  zeroItems: [
    "Giasts e contos gratuits: mo models gratuits (stgalims gratuits da Groq ed OpenRouter); in test tegna mintga model cun pajament ordaifer lur chadaina.",
    "Leger ils audios dal curs: datotecas preregistradas cun vuschs avertas, nagin clom tar in purschider.",
    "Mesirar la lingua sin l’apparat: funcziuna en il navigatur.",
    "Il limit dal di dals stgalims gratuits (HEIDI_TEASER_DAILY_CEILING_CHF, standard 1) agescha mo sch’in purschider gratuit cumenza a metter a quint.",
    "La lavur da leger planisada funcziuna sin la chadaina gratuita: nagins daners, ma ella dovra il contingent gratuit cuminaivel.",
  ],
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
  policy: "Сколько может стоить ИИ",
  policyBody: "Кто платит за модели, сколько остаётся от каждого платежа и сколько можно потерять самое большее.",
  title: "Защита от расходов",
  lead: "Каждый путь, которым эта установка может стоить денег, прочитан из её настроек прямо сейчас. Показаны только имена, никогда значения.",
  safe: "Сегодня владельцу ничего не может быть выставлено.",
  open: "Сегодня что-то может стоить денег, в пределах дневных лимитов ниже.",
  paths: {
    models: { name: "Сильные модели для Plus и Max", what: "Платные модели, которые покупает подписка, в OpenRouter." },
    fallback: { name: "Платная резервная модель", what: "Отвечает платящим, когда бесплатные модели заняты. Никогда для бесплатного уровня." },
    "pass-route": { name: "Собственные ключи маршрута Plus и Max", what: "Ключи только для чата платящих (HEIDI_PASS_<VENDOR>_API_KEY). Не за платными выключателями: стоят денег только если у этого аккаунта платный тариф, а код этого не видит." },
    voice: { name: "Голос сервера", what: "Чтение вслух на сервере (Gemini), оплата за каждый вызов. Google-проект ключа выставляет счета: около 567 USD 10–11 нояб. 2026, когда ключ был в бесплатной цепочке. Туда он больше не попадёт." },
    groq: { name: "Groq: бесплатный чат, диктовка и проверка речи", what: "Все три работают на одном ключе Groq. На тарифе Free у Groq ничего не списывается. Если аккаунт на платном тарифе, оплачивается каждый вызов, включая бесплатный чат, и Heidi этого не видит: проверьте в консоли Groq, что тариф называется Free." },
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
  zero: "Ничего не стоит",
  funded: "Что платежи клиентов позволяют на ИИ (последние 30 дней)",
  fundedLead: "Heidi тратит на ИИ деньги клиентов, никогда свои: каждый платящий позволяет 12 % от того, что заплатил, но не больше лимита своего плана. Платный ключ подходит, если его месячная стоимость меньше среднего числа. Решает владелец.",
  fundedRows: { revenue: "Оплачено клиентами", budget: "Разрешено на ИИ", spent: "Потрачено на платный ИИ" },
  payers: (n) => `платящих: ${n}`,
  fundedNone: "Пока никто не заплатил, поэтому на платную модель ничего не разрешено.",
  fundedUnreadable: "Платежи не удалось прочитать.",
  zeroItems: [
    "Гости и бесплатные аккаунты: только бесплатные модели (бесплатные уровни Groq и OpenRouter); тест не пускает платные модели в их цепочку.",
    "Озвучка аудио курса: заранее записанные файлы с открытыми голосами, без вызова провайдера.",
    "Измерение речи на устройстве: работает в браузере.",
    "Дневной потолок бесплатных уровней (HEIDI_TEASER_DAILY_CEILING_CHF, по умолчанию 1) срабатывает, только если бесплатный провайдер начнёт выставлять счета.",
    "Плановая задача чтения работает на бесплатной цепочке: денег не стоит, но расходует общую бесплатную квоту.",
  ],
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
