import type { CallOutcome } from "@bitbaum/adminkit/growth";
import type { AdminLang } from "../admin-lang.ts";
import { salesRu } from "./sales.ru.ts";

/**
 * The sales workbench's words (`/manage/growth/market`, `?segment=`,
 * `/manage/growth/org/[key]`): the market by customer type, one type in
 * numbers, and one organisation with its people, its call and its mail.
 * German and English here, Russian in `sales.ru.ts`, like the rest of the
 * back office; `{n}` and the like are filled in by the screen. Every button that asks a model says what it
 * costs (nothing: free models only) and what is checked.
 */
export type SalesWords = {
  market: {
    title: string;
    lead: string;
    types: string;
    noFigure: string;
    inList: string;
    noList: string;
    getList: string;
    working: string;
    reach: string;
    open: string;
    total: string;
    areas: Record<string, string>;
    back: string;
  };
  type: {
    back: string;
    figures: string;
    figuresLead: string;
    noFigures: string;
    note: string;
    yourList: string;
    organisations: string;
    sites: string;
    reach: string;
    reachOf: Record<"phone" | "website" | "email" | "person", string>;
    half: string;
    halfLead: string;
    largest: string;
    regions: Record<"district" | "town", string>;
    sizes: string;
    noSize: string;
    lists: string;
    listsLead: string;
    terms: string;
    words: string;
    wordsLead: string;
    fields: Record<"audience" | "roles" | "pain" | "promise" | "offer" | "avoid" | "proof", string>;
    edit: string;
    save: string;
    saved: string;
    list: string;
    emptyList: string;
    status: Record<"listed" | "working" | "parked", string>;
  };
  add: {
    title: string;
    lead: string;
    name: string;
    about: string;
    aboutHint: string;
    draft: string;
    drafting: string;
    cost: string;
    check: string;
    save: string;
    saved: string;
    errors: Record<"name" | "failed" | "denied" | "exists", string>;
  };
  org: {
    back: string;
    site: string;
    sites: string;
    contact: string;
    call: string;
    website: string;
    noWebsite: string;
    find: string;
    finding: string;
    findCost: string;
    found: string;
    onPage: string;
    byHand: string;
    saveWebsite: string;
    websiteErrors: Record<"no-search" | "not-found" | "busy" | "failed" | "denied", string>;
    people: string;
    noPeople: string;
    findPeople: string;
    findingPeople: string;
    peopleCost: string;
    proposals: string;
    noProposals: string;
    take: string;
    taken: string;
    general: string;
    peopleErrors: Record<"no-website" | "unreachable" | "busy" | "failed" | "denied", string>;
    addByHand: string;
    phoneTitle: string;
    writing: string;
    outcome: string;
    outcomes: Record<CallOutcome, string>;
    note: string;
    until: string;
    newPerson: string;
    newPersonHint: string;
    person: Record<"name" | "role" | "email" | "phone", string>;
    personSaved: string;
    logFailed: string;
    callAgain: string;
    promisedTitle: string;
    promisedLead: string;
    promisedMeeting: string;
    openBracket: string;
    mailTitle: string;
    write: string;
    mailCost: string;
    template: string;
    to: string;
    subject: string;
    body: string;
    send: string;
    sending: string;
    sent: string;
    sendFailed: string;
    mailErrors: Record<"failed" | "denied", string>;
    nextMail: string;
    facts: string;
    factsLead: string;
    fromList: string;
    addFact: string;
    fact: string;
    factSource: string;
    factSave: string;
    history: string;
    noHistory: string;
    kinds: Record<string, string>;
    status: string;
    work: string;
    park: string;
    relist: string;
    next: Record<"website" | "people" | "reach" | "wait" | "asked", string>;
    notFound: string;
  };
  calls: {
    title: string;
    lead: string;
    none: string;
    reasons: Record<"callback" | "retry" | "after-mail" | "first", (date: string) => string>;
    call: string;
    outcome: string;
    more: string;
    logged: string;
    failed: string;
    week: (calls: number, reached: number, meetings: number) => string;
  };
  sell: {
    title: string;
    lead: string;
    open: string;
    phone: string;
    practise: string;
    type: string;
    see: string;
    seeLead: string;
    move: Record<"numbers" | "call" | "write" | "quiet", { title: string; do: string }>;
    next: string;
  };
};

const de: SalesWords = {
  market: {
    title: "Markt",
    lead: "Wer deine Kunden sein können, in belegten Zahlen und in deinen eigenen Listen. Wähle eine Kundengruppe, um sie zu sehen und daran zu arbeiten.",
    types: "Kundengruppen",
    noFigure: "Noch keine belegte Zahl",
    inList: "In deiner Liste",
    noList: "Noch keine Liste",
    getList: "Liste holen",
    working: "{n} in Arbeit",
    reach: "{p} mit Telefon",
    open: "Ansehen",
    total: "Alle Listen zusammen",
    areas: { ZH: "Kanton Zürich", CH: "Schweiz", ROM: "Westschweiz (VD, GE, NE, VS, FR, JU)" },
    back: "Wachstum",
  },
  type: {
    back: "Alle Kundengruppen",
    figures: "Der Markt in Zahlen",
    figuresLead: "Jede Zahl mit ihrer Quelle. Kanton und Bund zählen nicht immer gleich; wo sie abweichen, steht es dabei.",
    noFigures: "Für diese Gruppe sind noch keine belegten Zahlen hinterlegt.",
    note: "Hinweis",
    yourList: "Deine Liste",
    organisations: "Organisationen",
    sites: "Standorte",
    reach: "Erreichbar",
    reachOf: { phone: "mit Telefon", website: "mit Website", email: "mit E-Mail", person: "mit Person" },
    half: "{n} von {of} Organisationen halten die Hälfte der {total} {unit}.",
    halfLead: "Wer mit ihnen spricht, erreicht den halben Markt.",
    largest: "Die grössten",
    regions: { district: "Nach Bezirk", town: "Nach Ort" },
    sizes: "Nach Grösse",
    noSize: "Die Liste nennt keine Grösse.",
    lists: "Woher die Listen kommen",
    listsLead: "Du lädst eine Liste herunter und importierst sie unten. Nichts wird automatisch geholt.",
    terms: "Bedingungen",
    words: "Was wir ihnen sagen",
    wordsLead: "Daraus schreibt die KI Mails. Was hier nicht steht, behauptet sie nicht.",
    fields: { audience: "Wer liest", roles: "Nach wem fragen (eine Funktion pro Zeile)", pain: "Ihr Problem", promise: "Was wir heute tun", offer: "Das Angebot", avoid: "Was wir nie schreiben (eine Regel pro Zeile)", proof: "Link in der ersten Mail" },
    edit: "Bearbeiten",
    save: "Speichern",
    saved: "Gespeichert.",
    list: "Organisationen",
    emptyList: "Noch keine Organisation in dieser Gruppe. Importiere eine Liste oder füge oben einen Namen hinzu.",
    status: { listed: "Auf der Liste", working: "In Arbeit", parked: "Später" },
  },
  add: {
    title: "Neue Kundengruppe",
    lead: "Ein Name und zwei Sätze, wer sie sind. Die KI schlägt vor, wen du fragst, ihr Problem, was wir tun und was wir nie schreiben; du prüfst und speicherst.",
    name: "Name",
    about: "Wer sie sind und warum Heidi passt",
    aboutHint: "Zum Beispiel: «Hotels in Zürich mit Mitarbeitenden aus dem Ausland, die mit Gästen Mundart hören.»",
    draft: "Entwurf schreiben",
    drafting: "Schreibt …",
    cost: "Ein kostenloses Modell, höchstens 3 Versuche. Kunden, Zahlen, Preise oder Garantien werden verworfen. Gespeichert wird erst, wenn du speicherst.",
    check: "Prüfe jede Zeile. Was hier steht, schreibt die KI später in Mails.",
    save: "Gruppe speichern",
    saved: "Gespeichert. Die Gruppe steht jetzt in der Liste.",
    errors: { name: "Gib der Gruppe einen Namen.", failed: "Das ging nicht. Versuche es in einer Minute wieder.", denied: "Nur Admins können Gruppen anlegen.", exists: "Eine Gruppe mit diesem Namen gibt es schon." },
  },
  org: {
    back: "Zurück zu {type}",
    site: "1 Standort",
    sites: "{n} Standorte",
    contact: "Kontakt",
    call: "Anrufen",
    website: "Website",
    noWebsite: "Keine Website bekannt.",
    find: "Website finden",
    finding: "Sucht …",
    findCost: "Kostenlos: zuerst werden die naheliegenden Adressen geprüft, ohne Modell; nur wenn keine passt, sucht ein freies Modell im Web. Gespeichert wird nur eine Seite, auf der die Telefonnummer oder die Adresse aus der Liste steht.",
    found: "Gefunden und gespeichert",
    onPage: "Auf der Seite steht",
    byHand: "Oder von Hand eintragen",
    saveWebsite: "Speichern",
    websiteErrors: {
      "no-search": "Keine naheliegende Adresse passt, und die Websuche ist nicht eingerichtet (es fehlt ein Groq-Schlüssel). Trage die Website von Hand ein.",
      "not-found": "Keine Seite gefunden, auf der die Nummer oder Adresse aus der Liste steht. Trage die Website von Hand ein.",
      busy: "Keine naheliegende Adresse passt, und das freie Kontingent der Websuche ist für heute aufgebraucht (die Lernenden brauchen es auch). Versuche es später wieder, oder trage die Website von Hand ein.",
      failed: "Die Suche hat nicht geantwortet. Versuche es in einer Minute wieder.",
      denied: "Nur Admins können suchen.",
    },
    people: "Personen",
    noPeople: "Noch niemand. Lass die Website lesen, oder füge die Person von Hand hinzu.",
    findPeople: "Personen auf der Website finden",
    findingPeople: "Liest die Website …",
    peopleCost: "Kostenlos: liest die Startseite und bis zu vier Seiten wie Team oder Kontakt. Übernommen wird nur, was wörtlich auf der Seite steht. Gespeichert wird erst mit «Hinzufügen».",
    proposals: "Auf der Website genannt",
    noProposals: "Die Website nennt niemanden mit Namen und Funktion.",
    take: "Hinzufügen",
    taken: "Hinzugefügt",
    general: "Allgemeine Adressen",
    peopleErrors: {
      "no-website": "Zuerst braucht es die Website.",
      unreachable: "Die Website antwortet nicht.",
      busy: "Das freie Kontingent der Modelle ist für heute aufgebraucht (die Lernenden brauchen es auch). Versuche es später wieder, oder füge die Person von Hand hinzu.",
      failed: "Das Modell ist gerade ausgelastet. Versuche es in einer Minute wieder.",
      denied: "Nur Admins können das.",
    },
    addByHand: "Person von Hand hinzufügen",
    phoneTitle: "Anruf",
    writing: "Schreibt …",
    outcome: "Wie ging es aus?",
    outcomes: {
      meeting: "Termin abgemacht",
      interested: "Interessiert",
      info: "Will zuerst eine Mail",
      later: "Später wieder",
      referral: "Andere Person zuständig",
      no: "Kein Interesse",
      unreached: "Niemanden erreicht",
    },
    note: "Notiz",
    until: "Wieder melden am",
    newPerson: "Mit wem hast du gesprochen?",
    newPersonHint: "An diese Adresse geht nachher die versprochene E-Mail.",
    person: { name: "Name", role: "Funktion", email: "E-Mail", phone: "Telefon" },
    personSaved: "Gespeichert.",
    logFailed: "Das ging nicht. Nichts wurde gespeichert. Wähle, was herauskam, und versuche es noch einmal.",
    callAgain: "Noch einmal anrufen",
    promisedTitle: "Versprochen: die E-Mail",
    promisedLead: "Der Text liegt bereit. Lies ihn, passe ihn an und sende ihn. Ein paar Tage später steht die Organisation wieder unter «Heute anrufen».",
    promisedMeeting: "Der Text liegt bereit. Schreib den Termin hinein, lies ihn und sende ihn.",
    openBracket: "In [eckigen Klammern] fehlt noch etwas, zum Beispiel der Termin.",
    mailTitle: "Erste Mail",
    write: "Erste Mail schreiben",
    mailCost: "Kostenlos: ein freies Modell schreibt den Mittelteil; Anrede, Link und Gruss setzen wir. Jede Zahl muss in den Fakten stehen; Kunden, Preise oder Garantien werden nie behauptet.",
    template: "Das Modell lieferte nichts, das die Prüfung bestand. Das ist die Vorlage.",
    to: "An",
    subject: "Betreff",
    body: "Text",
    send: "Senden",
    sending: "Sendet …",
    sent: "Gesendet an {to}.",
    sendFailed: "Nicht gesendet. Prüfe die Adresse; der Mailversand ist vielleicht nicht eingerichtet oder das Tageslimit erreicht.",
    mailErrors: { failed: "Das ging nicht. Versuche es in einer Minute wieder.", denied: "Nur Admins können das." },
    nextMail: "Die erste Mail ist gesendet. Die nächste steht unter «Wachstum».",
    facts: "Was wir wissen",
    factsLead: "Was eine Mail über sie sagen darf, je mit Quelle. Ohne Quelle kein Fakt.",
    fromList: "Aus der Liste",
    addFact: "Fakt hinzufügen",
    fact: "Was du gelesen hast",
    factSource: "Link zur Quelle",
    factSave: "Hinzufügen",
    history: "Verlauf",
    noHistory: "Noch nichts.",
    kinds: { sent: "Mail gesendet", called: "Anruf", replied: "Antwort", meeting: "Termin", pilot: "Pilot", customer: "Kunde", snoozed: "Später", closed: "Abgeschlossen", reopened: "Wieder geöffnet", address: "Adresse" },
    status: "Status",
    work: "Daran arbeiten",
    park: "Später",
    relist: "Zurück auf die Liste",
    next: { website: "Als Nächstes: die Website finden.", people: "Als Nächstes: wer entscheidet.", reach: "Als Nächstes: anrufen oder schreiben.", wait: "Geschrieben. Als Nächstes: auf die Antwort warten; die nächste Mail steht unter «Wachstum», wenn sie fällig ist.", asked: "Sie haben geantwortet. Es gehen keine weiteren Mails hinaus." },
    notFound: "Diese Organisation gibt es nicht (mehr) im Markt.",
  },
  calls: {
    title: "Heute anrufen",
    lead: "Zuerst vereinbarte Rückrufe, dann wer nicht abnahm, dann wer auf eine Mail nicht antwortete, dann wer noch nie angerufen wurde.",
    none: "Heute steht kein Anruf an. Eine Organisation mit Telefonnummer auf «Daran arbeiten» setzen, dann erscheint sie hier.",
    reasons: {
      callback: (d) => `Rückruf vereinbart auf ${d}`,
      retry: (d) => `Am ${d} niemanden erreicht`,
      "after-mail": (d) => `Mail am ${d}, keine Antwort`,
      first: () => "Noch nie angerufen",
    },
    call: "Anrufen",
    outcome: "Ergebnis",
    more: "Anderes, mit Notiz …",
    logged: "Anruf festgehalten.",
    failed: "Das ging nicht. Nichts wurde gespeichert.",
    week: (calls, reached, meetings) => `Letzte 7 Tage: ${calls} ${calls === 1 ? "Anruf" : "Anrufe"}, ${reached} erreicht, ${meetings} ${meetings === 1 ? "Termin" : "Termine"}`,
  },
  sell: {
    title: "So verkaufst du",
    lead: "Was du am Telefon sagst, und was die Kundschaft danach bekommt und sieht.",
    open: "So verkaufst du: das Gespräch und was die Kundschaft sieht",
    phone: "Am Telefon",
    practise: "Zum Üben. Beim echten Anruf steht derselbe Leitfaden auf der Seite der Organisation, mit Nummer und Notiz.",
    type: "Kundengruppe",
    see: "Was sie bekommen und sehen",
    seeLead: "In der Reihenfolge, in der es passiert. Die E-Mails sind die echten Texte, der Name darin ist erfunden.",
    next: "Als Nächstes",
    move: {
      numbers: { title: "Hol eine Liste mit Telefonnummern. Ohne sie gibt es niemanden zum Anrufen.", do: "Liste holen" },
      call: { title: "Ruf {name} an. Der Leitfaden führt dich durch das Gespräch.", do: "Anrufen" },
      write: { title: "Schreib {name}. Der Text liegt bereit.", do: "Mail ansehen" },
      quiet: { title: "Wähl im Markt, wen du anrufen willst, und setz sie auf «Daran arbeiten». Dann stehen sie hier.", do: "Auswählen" },
    },
  },
};

const en: SalesWords = {
  market: {
    title: "Market",
    lead: "Who your customers can be, in sourced figures and in your own lists. Choose a customer type to see it and work on it.",
    types: "Customer types",
    noFigure: "No sourced figure yet",
    inList: "In your list",
    noList: "No list yet",
    getList: "Get the list",
    working: "{n} in progress",
    reach: "{p} with a phone",
    open: "Open",
    total: "All lists together",
    areas: { ZH: "Canton of Zurich", CH: "Switzerland", ROM: "French-speaking Switzerland (VD, GE, NE, VS, FR, JU)" },
    back: "Growth",
  },
  type: {
    back: "All customer types",
    figures: "The market in figures",
    figuresLead: "Each figure with its source. Canton and federation do not always count alike; where they differ, it says so.",
    noFigures: "No sourced figures for this type yet.",
    note: "Note",
    yourList: "Your list",
    organisations: "Organizations",
    sites: "Sites",
    reach: "Reachable",
    reachOf: { phone: "with a phone", website: "with a website", email: "with an email", person: "with a person" },
    half: "{n} of {of} organizations hold half of the {total} {unit}.",
    halfLead: "Talk to them and you reach half the market.",
    largest: "The largest",
    regions: { district: "By district", town: "By town" },
    sizes: "By size",
    noSize: "The list gives no size.",
    lists: "Where the lists come from",
    listsLead: "You download a list and import it below. Nothing is fetched automatically.",
    terms: "Terms",
    words: "What we tell them",
    wordsLead: "The AI writes mails from this. What is not here, it does not claim.",
    fields: { audience: "Who reads", roles: "Whom to ask for (one role per line)", pain: "Their problem", promise: "What we do today", offer: "The offer", avoid: "What we never write (one rule per line)", proof: "Link in the first mail" },
    edit: "Edit",
    save: "Save",
    saved: "Saved.",
    list: "Organizations",
    emptyList: "No organization of this type yet. Import a list or add a name above.",
    status: { listed: "Listed", working: "In progress", parked: "Later" },
  },
  add: {
    title: "New customer type",
    lead: "A name and two sentences on who they are. The AI proposes whom to ask for, their problem, what we do and what we never write; you check and save.",
    name: "Name",
    about: "Who they are and why Heidi fits",
    aboutHint: "For example: “Hotels in Zurich with staff from abroad who hear dialect from guests.”",
    draft: "Write a draft",
    drafting: "Writing …",
    cost: "A free model, at most 3 tries. Customers, figures, prices or guarantees are thrown out. Nothing is saved until you save.",
    check: "Check every line. What stands here, the AI later writes in mails.",
    save: "Save type",
    saved: "Saved. The type is now in the list.",
    errors: { name: "Give the type a name.", failed: "That did not work. Try again in a minute.", denied: "Only admins can add types.", exists: "A type with this name already exists." },
  },
  org: {
    back: "Back to {type}",
    site: "1 site",
    sites: "{n} sites",
    contact: "Contact",
    call: "Call",
    website: "Website",
    noWebsite: "No website known.",
    find: "Find the website",
    finding: "Searching …",
    findCost: "Free: the obvious addresses are tried first, without a model; only if none fits does a free model search the web. Only a page that shows the phone number or the address from the list is saved.",
    found: "Found and saved",
    onPage: "The page says",
    byHand: "Or enter it by hand",
    saveWebsite: "Save",
    websiteErrors: {
      "no-search": "No obvious address fits, and web search is not set up (no Groq key). Enter the website by hand.",
      "not-found": "No page found that shows the number or address from the list. Enter the website by hand.",
      busy: "No obvious address fits, and today's free web-search allowance is used up (learners need it too). Try again later, or enter the website by hand.",
      failed: "Search did not answer. Try again in a minute.",
      denied: "Only admins can search.",
    },
    people: "People",
    noPeople: "Nobody yet. Let the website be read, or add the person by hand.",
    findPeople: "Find people on the website",
    findingPeople: "Reading the website …",
    peopleCost: "Free: reads the home page and up to four pages such as team or contact. Only what stands word for word on the page is kept. Nothing is saved until you press “Add”.",
    proposals: "Named on the website",
    noProposals: "The website names nobody with a name and a role.",
    take: "Add",
    taken: "Added",
    general: "General addresses",
    peopleErrors: {
      "no-website": "The website is needed first.",
      unreachable: "The website does not answer.",
      busy: "Today's free model allowance is used up (learners need it too). Try again later, or add the person by hand.",
      failed: "The model is busy right now. Try again in a minute.",
      denied: "Only admins can do this.",
    },
    addByHand: "Add a person by hand",
    phoneTitle: "Call",
    writing: "Writing …",
    outcome: "How did it go?",
    outcomes: {
      meeting: "Meeting agreed",
      interested: "Interested",
      info: "Wants a mail first",
      later: "Later",
      referral: "Someone else decides",
      no: "Not interested",
      unreached: "Nobody reached",
    },
    note: "Note",
    until: "Follow up on",
    newPerson: "Who did you speak to?",
    newPersonHint: "The promised e-mail goes to this address afterwards.",
    person: { name: "Name", role: "Role", email: "Email", phone: "Phone" },
    personSaved: "Saved.",
    logFailed: "That did not work. Nothing was saved. Choose what came of it and try again.",
    callAgain: "Call again",
    promisedTitle: "Promised: the e-mail",
    promisedLead: "The text is ready, in German. Read it, change it and send it. A few days later the organization is under “Call today” again.",
    promisedMeeting: "The text is ready, in German. Put in the date of the meeting, read it and send it.",
    openBracket: "Something is still missing in [square brackets], the date of the meeting for example.",
    mailTitle: "First mail",
    write: "Write the first mail",
    mailCost: "Free: a free model writes the middle; greeting, link and sign-off are ours. Every number must be in the facts; customers, prices or guarantees are never claimed.",
    template: "The model gave nothing that passed the checks. This is the template.",
    to: "To",
    subject: "Subject",
    body: "Text",
    send: "Send",
    sending: "Sending …",
    sent: "Sent to {to}.",
    sendFailed: "Not sent. Check the address; mail may not be set up or today's limit is reached.",
    mailErrors: { failed: "That did not work. Try again in a minute.", denied: "Only admins can do this." },
    nextMail: "The first mail is sent. The next one is under “Growth”.",
    facts: "What we know",
    factsLead: "What a mail may say about them, each with its source. No source, no fact.",
    fromList: "From the list",
    addFact: "Add a fact",
    fact: "What you read",
    factSource: "Link to the source",
    factSave: "Add",
    history: "History",
    noHistory: "Nothing yet.",
    kinds: { sent: "Mail sent", called: "Call", replied: "Reply", meeting: "Meeting", pilot: "Pilot", customer: "Customer", snoozed: "Later", closed: "Closed", reopened: "Reopened", address: "Address" },
    status: "Status",
    work: "Work on this",
    park: "Later",
    relist: "Back to the list",
    next: { website: "Next: find the website.", people: "Next: who decides.", reach: "Next: call or write.", wait: "Written to. Next: wait for the answer; the next mail is under “Growth” when it is due.", asked: "They have answered. No more mails go out." },
    notFound: "This organization is not (or no longer) in the market.",
  },
  calls: {
    title: "Call today",
    lead: "Agreed callbacks first, then those nobody answered, then those who did not reply to a mail, then those never called.",
    none: "No call due today. Set an organization with a phone number to “Work on this” and it appears here.",
    reasons: {
      callback: (d) => `Callback agreed for ${d}`,
      retry: (d) => `Nobody answered on ${d}`,
      "after-mail": (d) => `Mailed on ${d}, no reply`,
      first: () => "Never called",
    },
    call: "Call",
    outcome: "Outcome",
    more: "Something else, with a note …",
    logged: "Call logged.",
    failed: "That did not work. Nothing was saved.",
    week: (calls, reached, meetings) => `Last 7 days: ${calls} ${calls === 1 ? "call" : "calls"}, ${reached} reached, ${meetings} ${meetings === 1 ? "meeting" : "meetings"}`,
  },
  sell: {
    title: "How you sell",
    lead: "What you say on the phone, and what the customer then gets and sees.",
    open: "How you sell: the conversation and what the customer sees",
    phone: "On the phone",
    practise: "To practice, in German. For a real call the same guide is on the organization's page, with the number and the note.",
    type: "Customer type",
    see: "What they get and see",
    seeLead: "In the order it happens. The e-mails are the real texts, in German; the name in them is invented.",
    next: "Next",
    move: {
      numbers: { title: "Get a list with phone numbers. Without one there is nobody to call.", do: "Get a list" },
      call: { title: "Call {name}. The guide takes you through the conversation.", do: "Call" },
      write: { title: "Write to {name}. The text is ready.", do: "See the mail" },
      quiet: { title: "Choose in the market whom you want to call and set them to “Work on this”. Then they appear here.", do: "Choose" },
    },
  },
};

export const SALES_WORDS: Record<AdminLang, SalesWords> = { de, en, ru: salesRu };

export const salesWords = (lang: AdminLang): SalesWords => SALES_WORDS[lang];
