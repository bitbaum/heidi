import { ASSISTANT_NAME } from "./site.ts";
import { SELF_DAYS, SELF_SEATS, START_LINK_DAYS } from "../domain/orgs/self-start.ts";

/**
 * The words around a pilot that opens by itself: what the form answers, the
 * page behind the link, the mails, and the message a reader passes on to
 * whoever decides. German and English, formal, for the reason
 * `config/sectors.ts` gives. Every number is the rule's own (`self-start.ts`).
 */
const B = ASSISTANT_NAME;


const de = {
  /** Above the form. */
  formLead: `Mit Ihrer Arbeitsadresse öffnen Sie die Seite für Ihr Team gleich selbst. Sonst melden wir uns innert zwei Arbeitstagen.`,
  sentStart: (email: string) => `Schauen Sie in Ihr Postfach: Der Link an ${email} öffnet die Seite für Ihr Team.`,
  sentLater: "Danke. Wir melden uns innert zwei Arbeitstagen bei Ihnen.",
  start: {
    title: (org: string) => `Der Pilot für ${org}`,
    lead: "Ein Knopf, und die Seite für Ihr Team ist offen.",
    facts: [`Bis zu ${SELF_SEATS} Personen, je ${SELF_DAYS} Tage Zugang ab dem Beitritt`, "Kostet nichts und verlängert sich nicht von selbst", "Sie sehen, wer dabei ist und wer den Check gemacht hat, und Durchschnitte ab drei Personen. Nie, was jemand übt."],
    go: "Seite für mein Team öffnen",
    account: "Zuerst brauchen Sie ein Konto. Danach öffnen Sie die Seite mit einem Knopf.",
    create: "Konto erstellen",
    known: "Ich habe schon ein Konto",
    unknown: "Dieser Link gilt nicht mehr",
    unknownBody: "Fragen Sie den Pilot noch einmal an, oder schreiben Sie uns.",
    ask: "Von Ihrer Organisation laufen schon mehrere Piloten",
    askBody: "Diesen richten wir mit Ihnen zusammen ein. Schreiben Sie uns kurz.",
    again: "Pilot anfragen",
  },
  startMail: {
    subject: `Ihr Pilot mit ${B}: Seite für Ihr Team öffnen`,
    heading: "Ihr Team kann beginnen",
    lead: (org: string) => `Sie haben für ${org} einen Pilot mit ${B} angefragt. Mit diesem Link öffnen Sie die Seite für Ihr Team. Dort steht eine fertige Nachricht, die Sie nur noch weiterleiten.`,
    button: "Seite für mein Team öffnen",
    facts: `Bis zu ${SELF_SEATS} Personen, je ${SELF_DAYS} Tage, kostenlos. Es verlängert sich nichts von selbst. Der Link gilt ${START_LINK_DAYS} Tage.`,
    ignore: "Waren Sie das nicht? Dann ignorieren Sie diese Nachricht. Es passiert nichts.",
    reason: "Sie bekommen diese E-Mail, weil mit dieser Adresse ein Pilot angefragt wurde.",
  },
  laterMail: {
    subject: `Ihre Anfrage bei ${B}`,
    heading: "Ihre Anfrage ist da",
    lead: (org: string) => `Danke für Ihre Anfrage für ${org}. Wir melden uns innert zwei Arbeitstagen. Bis dahin sehen Sie hier, wie es für ein Team aussieht.`,
    button: "Beispiel ansehen",
    ignore: "Waren Sie das nicht? Dann ignorieren Sie diese Nachricht. Es passiert nichts.",
    reason: "Sie bekommen diese E-Mail, weil mit dieser Adresse ein Pilot angefragt wurde.",
  },
  lead: {
    greeting: (name: string) => `Guten Tag ${name}`,
    button: "Zur Seite meines Teams",
    invite: { subject: "Ihr Team ist noch nicht dabei", body: (org: string) => `Die Seite für ${org} ist offen, aber es ist noch niemand beigetreten. Dort steht eine kurze Nachricht für Ihr Team. Kopieren Sie sie in Ihren Chat oder zeigen Sie sie am nächsten Rapport.` },
    second: { subject: "Zeit für den zweiten Check", body: (org: string) => `Ihr Team bei ${org} kann jetzt den zweiten Check machen: zehn neue Fragen, etwa fünf Minuten. Erst damit sehen Sie, was sich verändert hat. Die Nachricht dafür steht auf Ihrer Seite.` },
    result: { subject: "Ihr Ergebnis ist da", body: (org: string) => `Der Pilot bei ${org} ist so weit, dass Sie das Ergebnis ansehen können. Möchten Sie danach weitermachen, antworten Sie einfach auf diese E-Mail. Sonst endet er von selbst.` },
    reason: "Sie bekommen höchstens drei solche E-Mails, weil Sie diesen Pilot angefragt haben. Auf der Seite Ihres Teams schalten Sie sie ab.",
    settingOn: "E-Mails zum Pilot sind an: höchstens drei.",
    settingOff: "E-Mails zum Pilot sind aus.",
    turnOff: "Ausschalten",
    turnOn: "Einschalten",
  },
  pass: {
    title: "Jemand anderes entscheidet?",
    lead: "Leiten Sie diese Nachricht weiter. Sie nennt, worum es geht, was es kostet und wo man es ansehen kann.",
    copy: "Nachricht kopieren",
    text: (p: { page: string; demo: string; brief?: string }) =>
      [
        `Ich habe ${B} angeschaut: kurze Übungen auf dem Handy, mit denen neue Mitarbeitende die Mundart verstehen lernen, die sie bei uns hören.`,
        "",
        "Der Pilot dauert vier Wochen und kostet nichts. Danach entscheiden wir, ob wir weitermachen.",
        "",
        `So sieht es für ein Team aus: ${p.demo}`,
        ...(p.brief ? [`Eine Seite zum Ausdrucken: ${p.brief}`] : []),
        `Alles dazu und die Anfrage: ${p.page}`,
      ].join("\n"),
  },
  backToPilot: "Zum Pilot",
  tryNow: "Eine Situation ausprobieren",
  tryTerms: "Ein paar Minuten auf dem Handy, ohne Konto",
};

const en: typeof de = {
  formLead: "With your work address you open your team's page yourself, right away. Otherwise we reply within two working days.",
  sentStart: (email) => `Look in your inbox: the link sent to ${email} opens your team's page.`,
  sentLater: "Thank you. We will reply within two working days.",
  start: {
    title: (org) => `The pilot for ${org}`,
    lead: "One button, and your team's page is open.",
    facts: [`Up to ${SELF_SEATS} people, ${SELF_DAYS} days of access each from the day they join`, "Costs nothing and does not renew by itself", "You see who has joined and who did the check, and averages from three people up. Never what somebody practises."],
    go: "Open my team's page",
    account: "First you need an account. Then one button opens the page.",
    create: "Create an account",
    known: "I already have an account",
    unknown: "This link no longer works",
    unknownBody: "Ask for the pilot once more, or write to us.",
    ask: "Your organisation already runs several pilots",
    askBody: "We set this one up together with you. Write us a line.",
    again: "Ask for a pilot",
  },
  startMail: {
    subject: `Your pilot with ${B}: open your team's page`,
    heading: "Your team can begin",
    lead: (org) => `You asked for a pilot with ${B} for ${org}. This link opens your team's page. A message is ready there for you to forward.`,
    button: "Open my team's page",
    facts: `Up to ${SELF_SEATS} people, ${SELF_DAYS} days each, free. Nothing renews by itself. The link works for ${START_LINK_DAYS} days.`,
    ignore: "Was this not you? Then ignore this message. Nothing happens.",
    reason: "You get this email because a pilot was asked for with this address.",
  },
  laterMail: {
    subject: `Your request to ${B}`,
    heading: "We have your request",
    lead: (org) => `Thank you for your request for ${org}. We will reply within two working days. Until then, this is what it looks like for a team.`,
    button: "See the example",
    ignore: "Was this not you? Then ignore this message. Nothing happens.",
    reason: "You get this email because a pilot was asked for with this address.",
  },
  lead: {
    greeting: (name) => `Dear ${name}`,
    button: "To my team's page",
    invite: { subject: "Your team has not joined yet", body: (org) => `The page for ${org} is open, but nobody has joined yet. A short message for your team is ready there. Copy it into your chat or show it at the next handover.` },
    second: { subject: "Time for the second check", body: (org) => `Your team at ${org} can now take the second check: ten new questions, about five minutes. Only then do you see what has changed. The message for it is on your page.` },
    result: { subject: "Your result is ready", body: (org) => `The pilot at ${org} has reached the point where you can look at the result. If you would like to go on, simply reply to this email. Otherwise it ends by itself.` },
    reason: "You get at most three of these emails, because you asked for this pilot. You can turn them off on your team's page.",
    settingOn: "Emails about the pilot are on: three at most.",
    settingOff: "Emails about the pilot are off.",
    turnOff: "Turn off",
    turnOn: "Turn on",
  },
  pass: {
    title: "Does somebody else decide?",
    lead: "Forward this message. It says what it is, what it costs and where to look at it.",
    copy: "Copy the message",
    text: (p) =>
      [
        `I looked at ${B}: short exercises on the phone that teach new staff to understand the dialect they hear at our place.`,
        "",
        "The pilot takes four weeks and costs nothing. After it we decide whether to go on.",
        "",
        `What it looks like for a team: ${p.demo}`,
        ...(p.brief ? [`One page to print: ${p.brief}`] : []),
        `Everything about it, and the request: ${p.page}`,
      ].join("\n"),
  },
  backToPilot: "To the pilot",
  tryNow: "Try a situation",
  tryTerms: "A few minutes on your phone, no account",
};

export const PILOT_WORDS = { de, en } as const;
