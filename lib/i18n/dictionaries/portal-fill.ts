import { pick, type PerLocale } from "./portal.ts";

/** «Fill from a document» on the back office's forms (`manage/fill-from-text.tsx`). {n} is a count. */
export type FillWords = {
  open: string;
  lead: string;
  paste: string;
  fill: string;
  filling: string;
  cost: string;
  filled: string;
  none: string;
  dropped: string;
  failed: string;
  empty: string;
  tooLong: string;
};

const de: FillWords = {
  open: "Aus einem Dokument ausfüllen",
  lead: "Füge einen Kreditvertrag, eine Rechnung oder eine E-Mail ein. Zu jedem Wert steht, aus welchen Worten er stammt. Prüfe sie, dann speichere.",
  paste: "Text des Dokuments",
  fill: "Formular ausfüllen",
  filling: "Liest …",
  cost: "Kostenlose Modelle, höchstens 3 Versuche: Heidi bezahlt nichts. Gespeichert wird erst, wenn du speicherst.",
  filled: "Ausgefüllt und markiert: {n}. Vergleiche jeden Wert mit seinen Worten, bevor du speicherst.",
  none: "Der Text nennt nichts, was dieses Formular fragt. Tippe die Werte selbst.",
  dropped: "Weggelassen, weil die Worte nicht im Text stehen: {n}.",
  failed: "Kein kostenloses Modell hat geantwortet. Versuche es in einer Minute wieder oder tippe die Werte.",
  empty: "Füge zuerst einen Text ein.",
  tooLong: "Gelesen werden nur die ersten 12'000 Zeichen.",
};

const gsw: FillWords = {
  ...de,
  open: "Us emne Dokumänt usfülle",
  lead: "Füeg en Kreditvertrag, e Rächnig oder es Mail ii. Bi jedem Wärt staht, us welne Wörter er chunnt. Prüef si, dänn speicher.",
  filling: "Liist …",
  cost: "Gratis-Modäll, höchstens 3 Versüech: Heidi zahlt nüt. Gspeicheret wird ersch, wenn du speichersch.",
  filled: "Usgfüllt und markiert: {n}. Vergliich jede Wärt mit sine Wörter, bevor du speichersch.",
  none: "De Text nännt nüt, wo das Formular fröget. Tipp d Wärt sälber.",
  empty: "Füeg zerscht en Text ii.",
};

const fr: FillWords = {
  open: "Remplir à partir d'un document",
  lead: "Colle un contrat de prêt, une facture ou un e-mail. Chaque valeur indique les mots dont elle vient. Vérifie-les, puis enregistre.",
  paste: "Texte du document",
  fill: "Remplir le formulaire",
  filling: "Lecture …",
  cost: "Modèles gratuits, 3 essais au plus : Heidi ne paie rien. Rien n'est enregistré avant que tu enregistres.",
  filled: "Remplis et marqués : {n}. Compare chaque valeur à ses mots avant d'enregistrer.",
  none: "Le texte ne donne rien de ce que ce formulaire demande. Saisis les valeurs toi-même.",
  dropped: "Écartés, car les mots ne sont pas dans le texte : {n}.",
  failed: "Aucun modèle gratuit n'a répondu. Réessaie dans une minute ou saisis les valeurs.",
  empty: "Colle d'abord un texte.",
  tooLong: "Seuls les 12 000 premiers caractères sont lus.",
};

const it: FillWords = {
  open: "Compila da un documento",
  lead: "Incolla un contratto di prestito, una fattura o un'e-mail. Ogni valore indica le parole da cui viene. Controllale, poi salva.",
  paste: "Testo del documento",
  fill: "Compila il modulo",
  filling: "Lettura …",
  cost: "Modelli gratuiti, al massimo 3 tentativi: Heidi non paga nulla. Non si salva nulla finché non salvi tu.",
  filled: "Compilati e segnati: {n}. Confronta ogni valore con le sue parole prima di salvare.",
  none: "Il testo non indica nulla di ciò che chiede questo modulo. Inserisci tu i valori.",
  dropped: "Scartati perché le parole non sono nel testo: {n}.",
  failed: "Nessun modello gratuito ha risposto. Riprova tra un minuto o inserisci i valori.",
  empty: "Incolla prima un testo.",
  tooLong: "Si leggono solo i primi 12 000 caratteri.",
};

const rm: FillWords = {
  open: "Emplenir ord in document",
  lead: "Encola in contract da credit, in quint u in e-mail. Tar mintga valur stat da tge pleds ch'ella deriva. Controllescha quels, lura memorisescha.",
  paste: "Text dal document",
  fill: "Emplenir il formular",
  filling: "Legia …",
  cost: "Models gratuits, maximalmain 3 emprovas: Heidi na paja nagut. I vegn memorisà pir cura che ti memorisescha.",
  filled: "Emplenì e marcà: {n}. Cumpareglia mintga valur cun ses pleds avant che memorisar.",
  none: "Il text na numna nagut da quai che quest formular dumonda. Endatescha las valurs sez.",
  dropped: "Laschà davent, perquai che ils pleds n'èn betg en il text: {n}.",
  failed: "Nagin model gratuit n'ha respundì. Emprova puspè en ina minuta u endatescha las valurs.",
  empty: "Encola l'emprim in text.",
  tooLong: "I vegnan legids mo ils emprims 12 000 caracters.",
};

const en: FillWords = {
  open: "Fill from a document",
  lead: "Paste a loan agreement, an invoice or an email. Each value shows the words it was taken from. Check them, then save.",
  paste: "The document's text",
  fill: "Fill the form",
  filling: "Reading …",
  cost: "Free models, at most 3 tries: Heidi pays nothing. Nothing is saved until you press save.",
  filled: "Filled and marked: {n}. Check each value against its words before you save.",
  none: "The text names nothing this form asks for. Type the values yourself.",
  dropped: "Left out because their words are not in the text: {n}.",
  failed: "No free model answered. Try again in a minute, or type the values.",
  empty: "Paste some text first.",
  tooLong: "Only the first 12,000 characters are read.",
};

const ru: FillWords = {
  open: "Заполнить из документа",
  lead: "Вставь кредитный договор, счёт или письмо. У каждого значения указаны слова, из которых оно взято. Проверь их, потом сохрани.",
  paste: "Текст документа",
  fill: "Заполнить форму",
  filling: "Читаю …",
  cost: "Бесплатные модели, не больше 3 попыток: Heidi ничего не платит. Ничего не сохраняется, пока ты не нажмёшь «Сохранить».",
  filled: "Заполнено и отмечено полей: {n}. Сверь каждое значение с его словами, прежде чем сохранять.",
  none: "В тексте нет ничего из того, что спрашивает эта форма. Введи значения сам.",
  dropped: "Отброшено, потому что этих слов нет в тексте: {n}.",
  failed: "Ни одна бесплатная модель не ответила. Попробуй через минуту или введи значения.",
  empty: "Сначала вставь текст.",
  tooLong: "Читаются только первые 12 000 символов.",
};

export const FILL_WORDS: PerLocale<FillWords> = { de, gsw, fr, it, rm, en, ru };
export const fillWords = (locale: string) => pick(FILL_WORDS, locale);
