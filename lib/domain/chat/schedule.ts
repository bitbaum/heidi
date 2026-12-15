/**
 * Is this a message about WHEN? Decided without a model.
 *
 * The pilot's first observation (product requirements, "First evidence
 * milestone") is an appointment change: understand the proposed time, offer a
 * workable alternative, confirm the agreement. A received message that
 * proposes or changes a time is therefore offered exactly those two moves —
 * «confirm this time» and «propose another time» (`actions.ts`) — and not the
 * generic «write a reply» that fits every letter equally badly (C04).
 *
 * Two things must both be present: a time or a date, and a scheduling cue (an
 * appointment word, a change verb, or a question). A newsletter that mentions
 * «2026» in its footer is not a proposal; «Können wir den Termin auf Donnerstag,
 * 14 Uhr verschieben?» is.
 *
 * Pure; no clock, no model.
 */

const WEEKDAY =
  /(?<![\p{L}])(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|määntig|mäntig|ziischtig|mittwuch|donschtig|donnschtig|friitig|samschtig|sunntig|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|понедельник\p{L}*|вторник\p{L}*|сред[аyу]|четверг\p{L}*|пятниц\p{L}*|суббот\p{L}*|воскресень\p{L}*|glindesdi|mardi|mesemna|gievgia|venderdi|sonda|dumengia)(?![\p{L}])/iu;
const RELATIVE_DAY = /(?<![\p{L}])(?<!guten\s)(?<!guete\s)(?:morgen|übermorgen|moorn|tomorrow|today|tonight|heute|hüt|demain|aujourd'hui|domani|oggi|завтра|сегодня|damaun)(?![\p{L}])/iu;
const CLOCK = /(?<![\d])(?:[01]?\d|2[0-3])(?:[:.h]\s?[0-5]\d)(?:\s?(?:uhr|h|am|pm))?(?![\d])|(?<![\d])(?:[01]?\d|2[0-3])\s?(?:uhr|h\b|heures?|ore\b|часов|час\b|am\b|pm\b|o'clock)/iu;
const DATE = /(?<![\d])(?:[0-3]?\d)\.\s?(?:[01]?\d)\.(?:\s?(?:\d{2}|\d{4}))?(?![\d])|(?<![\d])\d{4}-\d{2}-\d{2}(?![\d])|(?<![\d])[0-3]?\d\.?\s(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|january|february|march|may|june|july|october|december|janvier|février|mars|avril|juin|juillet|août|septembre|octobre|novembre|décembre|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|dicembre|января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)/iu;

const CUE =
  /(?<![\p{L}])(?:termin\p{L}*|appointment\p{L}*|meeting|treffen|sitzung|besprechung|rendez-vous|rdv|réunion|appuntamento|riunione|incontro|встреч\p{L}*|при[её]м\p{L}*|verschieb\p{L}*|verlegen|verleg\p{L}*|reschedul\p{L}*|postpon\p{L}*|move[ds]?|moving|déplac\p{L}*|report\p{L}*|spost\p{L}*|rinvi\p{L}*|перенес\p{L}*|перенос\p{L}*|statt|anstatt|stattdessen|instead|plutôt|à la place|invece|вместо|passt|suit\p{L}*|convient|convenir|va bene|подходит|verfügbar|available|disponible|disponibile|neue[nrs]?\s+(?:zeit|termin|datum)|new\s+(?:time|date)|nouvel(?:le)?\s+(?:heure|date|horaire)|nuov[oa]\s+(?:orario|data)|нов\p{L}*\s+(?:время|дат\p{L}*)|abmachen|vereinbar\p{L}*|abgemacht)(?![\p{L}])/iu;

/** Every time or date expression in the text, as written, in order. */
export function timeExpressions(text: string): string[] {
  const found: { at: number; text: string }[] = [];
  for (const re of [WEEKDAY, RELATIVE_DAY, CLOCK, DATE]) {
    const global = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
    for (const m of text.matchAll(global)) found.push({ at: m.index ?? 0, text: m[0].trim() });
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.text).filter((t, i, all) => all.indexOf(t) === i);
}

/** Whether the text names a time or a date at all. */
export function hasTime(text: string): boolean {
  return WEEKDAY.test(text) || RELATIVE_DAY.test(text) || CLOCK.test(text) || DATE.test(text);
}

/** A message that proposes or changes a time: a time or date AND a scheduling cue or a question. */
export function isScheduling(text: string): boolean {
  if (!hasTime(text)) return false;
  return CUE.test(text) || /\?/.test(text);
}

/**
 * «Propose another time», typed: the reader wants an alternative suggested.
 * Without a time in the same message there is nothing to propose, and the
 * reply would put a time in their mouth (C02): Heidi asks which one instead.
 */
const OTHER_TIME =
  /(?<![\p{L}])(?:(?:an|eine?n?)\s?andere[nr]?\s+(?:zeit|termin|tag|uhrzeit)|anderi\s+ziit|another\s+(?:time|day|date|slot)|a different\s+(?:time|day|date)|un autre\s+(?:horaire|moment|jour|rendez-vous)|une autre\s+(?:heure|date)|un altro\s+(?:orario|giorno|momento)|un'altra\s+(?:ora|data)|друго[ей]\s+(?:время|день|дат\p{L}*)|in'autra\s+ura)(?![\p{L}])/iu;

export function asksOtherTime(body: string): boolean {
  return OTHER_TIME.test(body);
}
