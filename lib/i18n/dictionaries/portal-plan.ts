import { PLAN_ENGLISH, type PlanWords } from "../../kits/metrics/plan-words.ts";
import { pick, type PerLocale } from "./portal.ts";

/** Plan against actual (`/manage/money/plan`, and the pack's plan table). */
export type PlanPageWords = {
  kit: PlanWords;
  link: string;
  linkBody: string;
  lead: string;
  addTitle: string;
  figure: string;
  amount: string;
  amountHint: string;
  from: string;
  until: string;
  optional: string;
  save: string;
  saved: string;
  error: string;
  linesTitle: string;
  none: string;
  perMonth: (amount: string) => string;
  span: (from: string, until: string | null) => string;
  remove: string;
};

const en: PlanPageWords = {
  kit: PLAN_ENGLISH,
  link: "Plan against actual",
  linkBody: "A monthly plan entered once; every complete month compared with it, the variance in francs and percent.",
  lead: "One line per figure and span of months. To re-plan, add a new line: the later one counts, the old one stays visible.",
  addTitle: "Add to the plan",
  figure: "Figure",
  amount: "Amount per month",
  amountHint: "In francs. Only the net result may be negative (a planned loss).",
  from: "From month",
  until: "Until month",
  optional: "optional",
  save: "Save",
  saved: "Saved.",
  error: "Not saved: check the amount and the months.",
  linesTitle: "The plan as entered",
  none: "No plan yet.",
  perMonth: (amount) => `${amount} a month`,
  span: (from, until) => (until ? `${from} to ${until}` : `from ${from}`),
  remove: "Remove",
};

const de: PlanPageWords = {
  kit: {
    title: "Plan gegen Ist",
    lead: "Nur abgeschlossene Monate; der laufende Monat wird nicht verglichen. Abweichung ist Ist minus Plan.",
    plan: "Plan",
    actual: "Ist",
    variance: "Abweichung",
    better: "besser als geplant",
    worse: "schlechter als geplant",
    running: "läuft",
    derived: "Plan abgeleitet: Umsatz − Kosten des Umsatzes − Betriebskosten",
    total: (months) => `Summe von ${months} abgeschlossenen ${months === 1 ? "Monat" : "Monaten"} mit Plan`,
    figures: { revenue: "Umsatz", cogs: "Kosten des Umsatzes", opex: "Betriebskosten", netResult: "Ergebnis", mrr: "MRR am Monatsende" },
  },
  link: "Plan gegen Ist",
  linkBody: "Ein Monatsplan, einmal eingetragen; jeder abgeschlossene Monat damit verglichen, die Abweichung in Franken und Prozent.",
  lead: "Eine Zeile pro Kennzahl und Zeitraum. Zum Umplanen eine neue Zeile eintragen: Die spätere zählt, die alte bleibt sichtbar.",
  addTitle: "Zum Plan hinzufügen",
  figure: "Kennzahl",
  amount: "Betrag pro Monat",
  amountHint: "In Franken. Nur das Ergebnis darf negativ sein (ein geplanter Verlust).",
  from: "Ab Monat",
  until: "Bis Monat",
  optional: "freiwillig",
  save: "Speichern",
  saved: "Gespeichert.",
  error: "Nicht gespeichert: Prüf Betrag und Monate.",
  linesTitle: "Der Plan, wie eingetragen",
  none: "Noch kein Plan.",
  perMonth: (amount) => `${amount} pro Monat`,
  span: (from, until) => (until ? `${from} bis ${until}` : `ab ${from}`),
  remove: "Entfernen",
};

const gsw: PlanPageWords = {
  ...de,
  kit: { ...de.kit, running: "lauft", better: "besser als plant", worse: "schlächter als plant" },
  lead: "Ei Ziile pro Kännzahl und Ziitruum. Zum Umplane e neui Ziile iiträge: Di spöter zellt, di alt bliibt sichtbar.",
  addTitle: "Zum Plan dezuetue",
  amountHint: "I Franke. Nur s Ergebnis dörf negativ sii (en planete Verluscht).",
  error: "Nöd gspeicheret: Prüef de Betrag und d Mönet.",
  linesTitle: "De Plan, wie iitreit",
  none: "No kein Plan.",
};

const fr: PlanPageWords = {
  kit: {
    title: "Budget et réalisé",
    lead: "Mois complets seulement ; le mois en cours n’est pas comparé. L’écart est le réalisé moins le budget.",
    plan: "Budget",
    actual: "Réalisé",
    variance: "Écart",
    better: "meilleur que prévu",
    worse: "moins bon que prévu",
    running: "en cours",
    derived: "budget déduit : chiffre d’affaires − coût des ventes − charges d’exploitation",
    total: (months) => `Total de ${months} mois complet${months === 1 ? "" : "s"} avec budget`,
    figures: { revenue: "Chiffre d’affaires", cogs: "Coût des ventes", opex: "Charges d’exploitation", netResult: "Résultat", mrr: "MRR en fin de mois" },
  },
  link: "Budget et réalisé",
  linkBody: "Un budget mensuel saisi une fois ; chaque mois complet comparé, l’écart en francs et en pourcentage.",
  lead: "Une ligne par indicateur et période. Pour revoir le budget, ajoute une ligne : la plus récente compte, l’ancienne reste visible.",
  addTitle: "Ajouter au budget",
  figure: "Indicateur",
  amount: "Montant par mois",
  amountHint: "En francs. Seul le résultat peut être négatif (une perte prévue).",
  from: "Dès le mois",
  until: "Jusqu’au mois",
  optional: "facultatif",
  save: "Enregistrer",
  saved: "Enregistré.",
  error: "Non enregistré : vérifie le montant et les mois.",
  linesTitle: "Le budget tel que saisi",
  none: "Pas encore de budget.",
  perMonth: (amount) => `${amount} par mois`,
  span: (from, until) => (until ? `de ${from} à ${until}` : `dès ${from}`),
  remove: "Supprimer",
};

const it: PlanPageWords = {
  kit: {
    title: "Piano e consuntivo",
    lead: "Solo mesi completi; il mese in corso non è confrontato. Lo scostamento è consuntivo meno piano.",
    plan: "Piano",
    actual: "Consuntivo",
    variance: "Scostamento",
    better: "meglio del piano",
    worse: "peggio del piano",
    running: "in corso",
    derived: "piano dedotto: ricavi − costo del venduto − costi operativi",
    total: (months) => `Totale di ${months} ${months === 1 ? "mese completo" : "mesi completi"} con piano`,
    figures: { revenue: "Ricavi", cogs: "Costo del venduto", opex: "Costi operativi", netResult: "Risultato", mrr: "MRR a fine mese" },
  },
  link: "Piano e consuntivo",
  linkBody: "Un piano mensile inserito una volta; ogni mese completo confrontato, lo scostamento in franchi e percentuale.",
  lead: "Una riga per indicatore e periodo. Per ripianificare, aggiungi una riga: conta la più recente, la vecchia resta visibile.",
  addTitle: "Aggiungi al piano",
  figure: "Indicatore",
  amount: "Importo al mese",
  amountHint: "In franchi. Solo il risultato può essere negativo (una perdita prevista).",
  from: "Dal mese",
  until: "Al mese",
  optional: "facoltativo",
  save: "Salva",
  saved: "Salvato.",
  error: "Non salvato: controlla importo e mesi.",
  linesTitle: "Il piano come inserito",
  none: "Ancora nessun piano.",
  perMonth: (amount) => `${amount} al mese`,
  span: (from, until) => (until ? `da ${from} a ${until}` : `da ${from}`),
  remove: "Rimuovi",
};

const rm: PlanPageWords = {
  kit: {
    title: "Plan e realitad",
    lead: "Mo mais terminads; il mais current na vegn betg cumparegnà. La differenza è realitad minus plan.",
    plan: "Plan",
    actual: "Realitad",
    variance: "Differenza",
    better: "meglier che planisà",
    worse: "mender che planisà",
    running: "current",
    derived: "plan deducì: svieuta − custs da la svieuta − custs da gestiun",
    total: (months) => `Summa da ${months} ${months === 1 ? "mais terminà" : "mais terminads"} cun plan`,
    figures: { revenue: "Svieuta", cogs: "Custs da la svieuta", opex: "Custs da gestiun", netResult: "Resultat", mrr: "MRR a la fin dal mais" },
  },
  link: "Plan e realitad",
  linkBody: "In plan mensil endatà ina giada; mintga mais terminà cumparegnà, la differenza en francs ed en pertschient.",
  lead: "Ina lingia per cifra e perioda. Per planisar da nov, endatescha ina nova lingia: la pli nova quinta, la veglia resta visibla.",
  addTitle: "Agiuntar al plan",
  figure: "Cifra",
  amount: "Import per mais",
  amountHint: "En francs. Mo il resultat dastga esser negativ (ina perdita planisada).",
  from: "Dal mais",
  until: "Fin il mais",
  optional: "facultativ",
  save: "Memorisar",
  saved: "Memorisà.",
  error: "Betg memorisà: controllescha l’import ed ils mais.",
  linesTitle: "Il plan sco endatà",
  none: "Anc nagin plan.",
  perMonth: (amount) => `${amount} per mais`,
  span: (from, until) => (until ? `${from} fin ${until}` : `dal ${from}`),
  remove: "Allontanar",
};

const ru: PlanPageWords = {
  kit: {
    title: "План и факт",
    lead: "Только завершённые месяцы; текущий месяц не сравнивается. Отклонение — факт минус план.",
    plan: "План",
    actual: "Факт",
    variance: "Отклонение",
    better: "лучше плана",
    worse: "хуже плана",
    running: "идёт",
    derived: "план выведен: выручка − себестоимость − операционные расходы",
    total: (months) => `Итого за завершённые месяцы с планом: ${months}`,
    figures: { revenue: "Выручка", cogs: "Себестоимость", opex: "Операционные расходы", netResult: "Результат", mrr: "MRR на конец месяца" },
  },
  link: "План и факт",
  linkBody: "Месячный план вносится один раз; каждый завершённый месяц сравнивается с ним, отклонение в франках и процентах.",
  lead: "Одна строка на показатель и период. Чтобы изменить план, добавь новую строку: действует более поздняя, старая остаётся видна.",
  addTitle: "Добавить в план",
  figure: "Показатель",
  amount: "Сумма в месяц",
  amountHint: "В франках. Отрицательным может быть только результат (запланированный убыток).",
  from: "С месяца",
  until: "По месяц",
  optional: "необязательно",
  save: "Сохранить",
  saved: "Сохранено.",
  error: "Не сохранено: проверь сумму и месяцы.",
  linesTitle: "План, как он внесён",
  none: "Плана пока нет.",
  perMonth: (amount) => `${amount} в месяц`,
  span: (from, until) => (until ? `${from} – ${until}` : `с ${from}`),
  remove: "Удалить",
};

export const PLAN_WORDS: PerLocale<PlanPageWords> = { de, gsw, fr, it, rm, en, ru };
export const planWords = (locale: string) => pick(PLAN_WORDS, locale);
