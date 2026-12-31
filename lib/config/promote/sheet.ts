
/**
 * THE SHEET FOR A NOTICE BOARD, one per place, in the language of whoever
 * reads the board. The code and the address open the right course.
 */
export type Sheet = { lang: "ru" | "de"; title: string; lead: string; points: readonly string[]; scan: string; path: string };

export const SHEETS: Readonly<Record<string, Sheet>> = {
  us: {
    lang: "ru",
    title: "Английский для настоящей жизни",
    lead: "У врача, на собеседовании, с соседями. Объяснения на русском.",
    points: ["Курс бесплатный", "Без регистрации, прямо в телефоне", "Пять минут в день"],
    scan: "Наведи камеру телефона на код",
    path: "?learn=en",
  },
  ch: {
    lang: "de",
    title: "Verstehen, was hier geredet wird",
    lead: "Bei der Arbeit, beim Arzt, im Klassenchat. Zürichdeutsch und alle Landessprachen.",
    points: ["Der Kurs ist gratis", "Ohne Konto, direkt auf dem Handy", "Fünf Minuten am Tag"],
    scan: "Halte die Kamera deines Handys auf den Code",
    path: "?learn=gsw-zh",
  },
};

