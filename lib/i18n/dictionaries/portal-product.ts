import type { FunnelStep } from "../../domain/metrics/funnel.ts";
import { pick, type PerLocale } from "./portal.ts";

type Audience = "guest" | "free" | "plus" | "max";

/**
 * The product's own counts in the back office: the funnel
 * (`/manage/money/funnel`) and how often the first model answered
 * (`/manage/money/ai`). Both read `lib/domain/owner/product-metrics.ts`.
 */
export type ProductWords = {
  window: (from: string, to: string) => string;
  unreadable: string;
  funnel: {
    link: string;
    linkBody: string;
    title: string;
    lead: string;
    none: string;
    steps: Record<FunnelStep, string>;
    audiences: Record<Audience | "unknown", string>;
    allCourses: string;
    cols: { step: string; count: string; before: string; per100: string; who: string };
    events: string;
    paidNote: string;
  };
  fallback: {
    title: string;
    lead: string;
    none: string;
    headline: (pct: string, calls: string) => string;
    cols: { feature: string; tier: string; calls: string; first: string; fell: string; rate: string };
    models: string;
    lowerBound: string;
  };
};

const en: ProductWords = {
  window: (from, to) => `${from} to ${to}`,
  unreadable: "The counts could not be read just now.",
  funnel: {
    link: "Funnel",
    linkBody: "From the first warm-up to paying: how many reach each step.",
    title: "From the first warm-up to paying",
    lead: "Every step counted on the server over the last 30 days, with the 30 days before beside it. Counts of events, not of people.",
    none: "Nothing counted yet. The product writes these counts from 17 December 2026.",
    steps: {
      warmup_start: "Started the warm-up",
      warmup_finish: "Finished the warm-up",
      signup_view: "Opened sign-up",
      signup_done: "Signed up",
      first_round: "First practice round",
      plans_view: "Opened the plans",
      checkout_start: "Started paying",
      paid: "Paid",
    },
    audiences: { guest: "Guest", free: "Free", plus: "Plus", max: "Max", unknown: "Unknown" },
    allCourses: "All courses",
    cols: { step: "Step", count: "Last 30 days", before: "30 days before", per100: "Per 100 of the step before", who: "Who" },
    events: "A person who opens the plans twice counts twice, and a first round counts once per browser tab. So «per 100 of the step before» compares counts and can pass 100.",
    paidNote: "For «Started paying» and «Paid», «Who» is the pass being bought.",
  },
  fallback: {
    title: "How often the first model answered",
    lead: "Each feature tries its models in order. A call the first one did not answer fell back to the next.",
    none: "No model calls counted yet. The product writes these counts from 17 December 2026.",
    headline: (pct, calls) => `${pct} of ${calls} calls fell back`,
    cols: { feature: "Feature", tier: "Plan", calls: "Calls", first: "First model", fell: "Fell back", rate: "Share fell back" },
    models: "By model",
    lowerBound: "A model skipped without a report (no key, or a vendor already ruled out) is not counted as a fallback, so the share is a lower bound.",
  },
};

const de: ProductWords = {
  window: (from, to) => `${from} bis ${to}`,
  unreadable: "Die Zahlen liessen sich gerade nicht lesen.",
  funnel: {
    link: "Trichter",
    linkBody: "Vom ersten Einstieg bis zum Bezahlen: wie viele jeden Schritt erreichen.",
    title: "Vom ersten Einstieg bis zum Bezahlen",
    lead: "Jeder Schritt, auf dem Server gezählt in den letzten 30 Tagen, daneben die 30 Tage davor. Gezählt werden Ereignisse, nicht Leute.",
    none: "Noch nichts gezählt. Das Produkt schreibt diese Zahlen seit dem 17. Dezember 2026.",
    steps: {
      warmup_start: "Einstieg begonnen",
      warmup_finish: "Einstieg beendet",
      signup_view: "Registrierung geöffnet",
      signup_done: "Registriert",
      first_round: "Erste Übungsrunde",
      plans_view: "Angebote geöffnet",
      checkout_start: "Bezahlen begonnen",
      paid: "Bezahlt",
    },
    audiences: { guest: "Gast", free: "Gratis", plus: "Plus", max: "Max", unknown: "Unbekannt" },
    allCourses: "Alle Kurse",
    cols: { step: "Schritt", count: "Letzte 30 Tage", before: "30 Tage davor", per100: "Pro 100 des Schritts davor", who: "Wer" },
    events: "Wer die Angebote zweimal öffnet, zählt zweimal, und eine erste Runde zählt einmal pro Browser-Tab. «Pro 100 des Schritts davor» vergleicht also Zahlen und kann über 100 liegen.",
    paidNote: "Bei «Bezahlen begonnen» und «Bezahlt» ist «Wer» der Pass, der gekauft wird.",
  },
  fallback: {
    title: "Wie oft das erste Modell antwortete",
    lead: "Jede Funktion probiert ihre Modelle der Reihe nach. Ein Aufruf, den das erste nicht beantwortete, ging ans nächste.",
    none: "Noch keine Modellaufrufe gezählt. Das Produkt schreibt diese Zahlen seit dem 17. Dezember 2026.",
    headline: (pct, calls) => `${pct} von ${calls} Aufrufen gingen ans nächste Modell`,
    cols: { feature: "Funktion", tier: "Angebot", calls: "Aufrufe", first: "Erstes Modell", fell: "Ans nächste", rate: "Anteil ans nächste" },
    models: "Nach Modell",
    lowerBound: "Ein Modell, das ohne Meldung übersprungen wird (kein Schlüssel, oder ein Anbieter schon ausgeschlossen), zählt nicht. Der Anteil ist also eine Untergrenze.",
  },
};

const gsw: ProductWords = {
  window: (from, to) => `${from} bis ${to}`,
  unreadable: "D Zahle händ sich grad nöd la läse.",
  funnel: {
    link: "Trichter",
    linkBody: "Vom erschte Iistiig bis zum Zahle: wie vill jede Schritt erreiched.",
    title: "Vom erschte Iistiig bis zum Zahle",
    lead: "Jede Schritt, uf em Server zellt i de letschte 30 Täg, dernäbe di 30 Täg dervor. Zellt wärded Ereignis, nöd Lüüt.",
    none: "No nüüt zellt. S Produkt schriibt die Zahle sit em 17. Dezember 2026.",
    steps: {
      warmup_start: "Iistiig aagfange",
      warmup_finish: "Iistiig fertig",
      signup_view: "Registrierig uufgmacht",
      signup_done: "Registriert",
      first_round: "Erschti Üebigsrundi",
      plans_view: "Aagebot uufgmacht",
      checkout_start: "Zahle aagfange",
      paid: "Zahlt",
    },
    audiences: { guest: "Gascht", free: "Gratis", plus: "Plus", max: "Max", unknown: "Unbekannt" },
    allCourses: "Alli Kurs",
    cols: { step: "Schritt", count: "Letschti 30 Täg", before: "30 Täg dervor", per100: "Pro 100 vom Schritt dervor", who: "Wer" },
    events: "Wer d Aagebot zweimal uufmacht, zellt zweimal, und e erschti Rundi zellt eimal pro Browser-Tab. «Pro 100 vom Schritt dervor» vergliicht also Zahle und cha über 100 sii.",
    paidNote: "Bi «Zahle aagfange» und «Zahlt» isch «Wer» de Pass, wo kauft wird.",
  },
  fallback: {
    title: "Wie mängisch s erschte Modell gantwortet hät",
    lead: "Jedi Funktion probiert iri Modell de Reihe naa. En Uufruef, wo s erschte nöd beantwortet hät, isch as nächschte gange.",
    none: "No kei Modelluufrüef zellt. S Produkt schriibt die Zahle sit em 17. Dezember 2026.",
    headline: (pct, calls) => `${pct} vo ${calls} Uufrüef sind as nächschte Modell gange`,
    cols: { feature: "Funktion", tier: "Aagebot", calls: "Uufrüef", first: "Erschts Modell", fell: "As nächschte", rate: "Aateil as nächschte" },
    models: "Nach Modell",
    lowerBound: "Es Modell, wo ohni Meldig übersprunge wird (kei Schlüssel, oder en Aabieter scho usgschlosse), zellt nöd. De Aateil isch also e Untergränze.",
  },
};

const fr: ProductWords = {
  window: (from, to) => `du ${from} au ${to}`,
  unreadable: "Les chiffres n’ont pas pu être lus pour l’instant.",
  funnel: {
    link: "Entonnoir",
    linkBody: "Du premier échauffement au paiement : combien atteignent chaque étape.",
    title: "Du premier échauffement au paiement",
    lead: "Chaque étape comptée sur le serveur ces 30 derniers jours, avec les 30 jours précédents à côté. Ce sont des événements, pas des personnes.",
    none: "Rien de compté pour l’instant. Le produit écrit ces chiffres depuis le 17 décembre 2026.",
    steps: {
      warmup_start: "Échauffement commencé",
      warmup_finish: "Échauffement terminé",
      signup_view: "Inscription ouverte",
      signup_done: "Inscrit",
      first_round: "Premier tour d’exercice",
      plans_view: "Offres ouvertes",
      checkout_start: "Paiement commencé",
      paid: "Payé",
    },
    audiences: { guest: "Invité", free: "Gratuit", plus: "Plus", max: "Max", unknown: "Inconnu" },
    allCourses: "Tous les cours",
    cols: { step: "Étape", count: "30 derniers jours", before: "30 jours avant", per100: "Pour 100 de l’étape précédente", who: "Qui" },
    events: "Une personne qui ouvre les offres deux fois compte deux fois, et un premier tour compte une fois par onglet. « Pour 100 de l’étape précédente » compare donc des chiffres et peut dépasser 100.",
    paidNote: "Pour « Paiement commencé » et « Payé », « Qui » est le pass acheté.",
  },
  fallback: {
    title: "À quelle fréquence le premier modèle a répondu",
    lead: "Chaque fonction essaie ses modèles dans l’ordre. Un appel auquel le premier n’a pas répondu est passé au suivant.",
    none: "Aucun appel de modèle compté pour l’instant. Le produit écrit ces chiffres depuis le 17 décembre 2026.",
    headline: (pct, calls) => `${pct} de ${calls} appels sont passés au modèle suivant`,
    cols: { feature: "Fonction", tier: "Offre", calls: "Appels", first: "Premier modèle", fell: "Au suivant", rate: "Part au suivant" },
    models: "Par modèle",
    lowerBound: "Un modèle sauté sans signalement (pas de clé, ou fournisseur déjà écarté) ne compte pas : la part est donc un minimum.",
  },
};

const it: ProductWords = {
  window: (from, to) => `dal ${from} al ${to}`,
  unreadable: "I numeri non si sono potuti leggere in questo momento.",
  funnel: {
    link: "Imbuto",
    linkBody: "Dal primo riscaldamento al pagamento: quanti raggiungono ogni passo.",
    title: "Dal primo riscaldamento al pagamento",
    lead: "Ogni passo contato sul server negli ultimi 30 giorni, accanto ai 30 giorni prima. Si contano eventi, non persone.",
    none: "Ancora niente di contato. Il prodotto scrive questi numeri dal 17 dicembre 2026.",
    steps: {
      warmup_start: "Riscaldamento iniziato",
      warmup_finish: "Riscaldamento finito",
      signup_view: "Registrazione aperta",
      signup_done: "Registrato",
      first_round: "Primo giro di esercizio",
      plans_view: "Offerte aperte",
      checkout_start: "Pagamento iniziato",
      paid: "Pagato",
    },
    audiences: { guest: "Ospite", free: "Gratis", plus: "Plus", max: "Max", unknown: "Sconosciuto" },
    allCourses: "Tutti i corsi",
    cols: { step: "Passo", count: "Ultimi 30 giorni", before: "30 giorni prima", per100: "Ogni 100 del passo prima", who: "Chi" },
    events: "Chi apre le offerte due volte conta due volte, e un primo giro conta una volta per scheda. «Ogni 100 del passo prima» confronta quindi numeri e può superare 100.",
    paidNote: "Per «Pagamento iniziato» e «Pagato», «Chi» è il pass acquistato.",
  },
  fallback: {
    title: "Quanto spesso ha risposto il primo modello",
    lead: "Ogni funzione prova i suoi modelli in ordine. Una chiamata a cui il primo non ha risposto è passata al successivo.",
    none: "Ancora nessuna chiamata a un modello contata. Il prodotto scrive questi numeri dal 17 dicembre 2026.",
    headline: (pct, calls) => `${pct} di ${calls} chiamate sono passate al modello successivo`,
    cols: { feature: "Funzione", tier: "Offerta", calls: "Chiamate", first: "Primo modello", fell: "Al successivo", rate: "Quota al successivo" },
    models: "Per modello",
    lowerBound: "Un modello saltato senza segnalazione (nessuna chiave, o fornitore già escluso) non conta: la quota è quindi un minimo.",
  },
};

const rm: ProductWords = {
  window: (from, to) => `dals ${from} fin ils ${to}`,
  unreadable: "Las cifras na han betg pudì vegnir legidas il mument.",
  funnel: {
    link: "Embut",
    linkBody: "Da l’emprima entrada fin al pajament: quants cuntanschan mintga pass.",
    title: "Da l’emprima entrada fin al pajament",
    lead: "Mintga pass dumbrà sin il server ils ultims 30 dis, cun ils 30 dis avant sper quai. Dumbrads vegnan eveniments, betg persunas.",
    none: "Anc nagut dumbrà. Il product scriva questas cifras dapi ils 17 da december 2026.",
    steps: {
      warmup_start: "Entrada cumenzada",
      warmup_finish: "Entrada terminada",
      signup_view: "Registraziun averta",
      signup_done: "Registrà",
      first_round: "Emprima runda d’exercizi",
      plans_view: "Offertas avertas",
      checkout_start: "Pajament cumenzà",
      paid: "Pajà",
    },
    audiences: { guest: "Giast", free: "Gratuit", plus: "Plus", max: "Max", unknown: "Nunenconuschent" },
    allCourses: "Tut ils curs",
    cols: { step: "Pass", count: "Ultims 30 dis", before: "30 dis avant", per100: "Per 100 dal pass avant", who: "Tgi" },
    events: "Tgi che avra las offertas duas giadas, quinta duas giadas, ed ina emprima runda quinta ina giada per tab. «Per 100 dal pass avant» cumpareglia pia cifras e po surpassar 100.",
    paidNote: "Tar «Pajament cumenzà» e «Pajà» è «Tgi» il pass che vegn cumprà.",
  },
  fallback: {
    title: "Quant savens che l’emprim model ha respundì",
    lead: "Mintga funcziun emprova ses models en urden. In clom che l’emprim n’ha betg respundì è ì al proxim.",
    none: "Anc nagins cloms da models dumbrads. Il product scriva questas cifras dapi ils 17 da december 2026.",
    headline: (pct, calls) => `${pct} da ${calls} cloms èn ids al proxim model`,
    cols: { feature: "Funcziun", tier: "Offerta", calls: "Cloms", first: "Emprim model", fell: "Al proxim", rate: "Part al proxim" },
    models: "Tenor model",
    lowerBound: "In model sursiglì senza annunzia (nagina clav, u in purschider gia exclus) na quinta betg: la part è pia in minimum.",
  },
};

const ru: ProductWords = {
  window: (from, to) => `с ${from} по ${to}`,
  unreadable: "Сейчас не удалось прочитать цифры.",
  funnel: {
    link: "Воронка",
    linkBody: "От первой разминки до оплаты: сколько доходят до каждого шага.",
    title: "От первой разминки до оплаты",
    lead: "Каждый шаг, посчитанный на сервере за последние 30 дней, рядом — 30 дней до них. Считаются события, а не люди.",
    none: "Пока ничего не посчитано. Продукт записывает эти цифры с 17 декабря 2026 года.",
    steps: {
      warmup_start: "Начал разминку",
      warmup_finish: "Закончил разминку",
      signup_view: "Открыл регистрацию",
      signup_done: "Зарегистрировался",
      first_round: "Первый раунд упражнений",
      plans_view: "Открыл тарифы",
      checkout_start: "Начал оплату",
      paid: "Оплатил",
    },
    audiences: { guest: "Гость", free: "Бесплатно", plus: "Plus", max: "Max", unknown: "Неизвестно" },
    allCourses: "Все курсы",
    cols: { step: "Шаг", count: "Последние 30 дней", before: "30 дней до этого", per100: "На 100 предыдущего шага", who: "Кто" },
    events: "Кто открывает тарифы дважды, считается дважды, а первый раунд считается один раз на вкладку. Поэтому «на 100 предыдущего шага» сравнивает числа и может быть больше 100.",
    paidNote: "Для «Начал оплату» и «Оплатил» «Кто» — это покупаемый пропуск.",
  },
  fallback: {
    title: "Как часто ответила первая модель",
    lead: "Каждая функция пробует свои модели по порядку. Вызов, на который первая не ответила, перешёл к следующей.",
    none: "Пока не посчитано ни одного вызова модели. Продукт записывает эти цифры с 17 декабря 2026 года.",
    headline: (pct, calls) => `${pct} из ${calls} вызовов перешли к следующей модели`,
    cols: { feature: "Функция", tier: "Тариф", calls: "Вызовы", first: "Первая модель", fell: "К следующей", rate: "Доля к следующей" },
    models: "По моделям",
    lowerBound: "Модель, пропущенная без сообщения (нет ключа или поставщик уже исключён), не считается, поэтому доля — нижняя граница.",
  },
};

export const PRODUCT_WORDS: PerLocale<ProductWords> = { de, gsw, fr, it, rm, en, ru };
export const productWords = (locale: string) => pick(PRODUCT_WORDS, locale);
