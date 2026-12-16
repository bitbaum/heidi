/**
 * The words `app/global-error.tsx` shows, in every UI language.
 *
 * A copy on purpose: the root error boundary is a client component that runs
 * when the layout itself has failed, so it cannot be handed the dictionary by
 * a server, and importing all seven dictionaries into it would put every
 * word of the site into a bundle that loads with every page.
 * `global-error-words.test.ts` holds each copy to its dictionary, so the two
 * cannot drift.
 */
export type GlobalErrorWords = { failedTitle: string; failedBody: string; retry: string; backHome: string };

export const GLOBAL_ERROR_WORDS: Record<string, GlobalErrorWords> = {
  de: {
    failedTitle: "Das hat nicht geklappt",
    failedBody: "Diese Seite konnte gerade nicht geladen werden. Das liegt an uns. Versuch es noch einmal, oder geh zurück zum Start.",
    retry: "Noch einmal versuchen",
    backHome: "Zurück zum Start",
  },
  gsw: {
    failedTitle: "Das hät nöd klappet",
    failedBody: "Die Siite hät grad nöd chöne glade werde. Das liit a eus. Probier s nomal, oder gang zrugg zum Start.",
    retry: "Nomal probiere",
    backHome: "Zrugg zum Afang",
  },
  fr: {
    failedTitle: "Cela n’a pas fonctionné",
    failedBody: "Cette page n’a pas pu être chargée à l’instant. Cela vient de nous. Réessaie, ou retourne à l’accueil.",
    retry: "Réessayer",
    backHome: "Retour à l'accueil",
  },
  it: {
    failedTitle: "Non ha funzionato",
    failedBody: "Non è stato possibile caricare questa pagina in questo momento. Dipende da noi. Riprova, oppure torna all’inizio.",
    retry: "Riprova",
    backHome: "Tornare all'inizio",
  },
  rm: {
    failedTitle: "Quai n’ha betg funcziunà",
    failedBody: "Questa pagina n’ha betg pudì vegnir chargiada gist ussa. Quai è nossa culpa. Emprova anc ina giada, u turna a l’entschatta.",
    retry: "Empruvar anc ina giada",
    backHome: "Turnar al cumenzament",
  },
  en: {
    failedTitle: "That did not work",
    failedBody: "This page could not be loaded just now. That is on us. Try again, or go back to the start.",
    retry: "Try again",
    backHome: "Back to the start",
  },
  ru: {
    failedTitle: "Не получилось",
    failedBody: "Сейчас эту страницу не удалось загрузить. Дело в нас. Попробуй ещё раз или вернись на главную.",
    retry: "Попробовать ещё раз",
    backHome: "Вернуться в начало",
  },
};
