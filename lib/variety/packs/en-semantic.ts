/**
 * Which English words belong to the same small field of meaning, for a word
 * question's wrong options (`fr-ch-semantic.ts` says why a course needs it).
 * One kind of word per field, every word a one-word headword of
 * `en-words.ts`; the decoys are German meanings, never shown as English.
 */
export const EN_SEMANTIC_FIELDS: Readonly<Record<string, readonly string[]>> = {
  team: ["colleague", "manager", "boss", "chef", "customer", "employee"],
  office: ["screen", "folder", "attachment", "invoice", "offer", "department"],
  meetings: ["meeting", "agenda", "calendar", "minutes", "deadline"],
  career: ["training", "salary", "experience", "skill", "feedback", "reason"],
  travel: ["luggage", "suitcase", "platform", "gate", "flight", "delay", "ticket"],
  pocket: ["cellphone", "key", "wallet", "receipt", "gift", "poison"],
  recipes: ["prescription", "recipe", "check"],
  meals: ["breakfast", "lunch", "dinner", "appetizer", "menu", "dish"],
  town: ["corner", "bridge", "station", "lake", "elevator", "floor"],
  basic: ["be", "have", "go", "do", "become", "get"],
  needs: ["want", "need", "buy", "pay", "wait", "book"],
  mind: ["know", "think", "understand", "remember", "forget", "decide"],
  talk: ["repeat", "explain", "ask", "answer", "agree", "suggest"],
  sharing: ["send", "share", "join", "postpone", "borrow", "lend", "improve"],
  moving: ["arrive", "leave", "live", "work"],
  days: ["today", "tomorrow", "yesterday", "now", "soon", "already", "still", "always", "often", "never", "currently"],
  questions: ["why", "when", "where", "who", "which"],
  linking: ["because", "although", "if"],
  prepositions: ["with", "without", "for", "between", "during"],
  qualities: ["early", "late", "busy", "free", "quiet", "loud", "cheap", "expensive", "sensible", "sensitive"],
  adverbs: ["eventually", "possibly", "actually"],
};

export const EN_FIELD_DECOYS: Readonly<Record<string, readonly string[]>> = {
  recipes: ["der Vertrag", "die Mahnung"],
  moving: ["umsteigen", "zurückkommen"],
  linking: ["bevor", "damit", "sobald"],
  adverbs: ["leider", "hoffentlich", "zufällig"],
};
