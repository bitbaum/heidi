import { fill } from "../i18n/fill.ts";
import { CONTACT_EMAIL } from "./site.ts";

/**
 * THE LEGAL TEXT for Stammtisch profiles, language exchange and unpaid
 * tutors: the tutor terms, the learner terms, and the section the privacy
 * page gained with them. Second final text of 6 December 2026, written by the
 * project's legal adviser and pasted here word for word.
 *
 * PASTED, NOT WRITTEN. Nothing in this file is this repository's wording: a
 * change of meaning is the adviser's to make, in both languages at once. The
 * German version is the binding one; the text says so itself.
 *
 * GERMAN AND ENGLISH ONLY, like the organisation pages (`sectorLocale` in
 * `sectors.ts`): seven machine-made translations of a contract would be five
 * liabilities. A reader of another language is shown the English text, marked
 * as English (`OtherLanguage`, `byDesign`), and the dialect interface the
 * German one.
 *
 * ONE THING IS NOT LITERAL: the contact address. Where the text writes it
 * inside a sentence it is `{contact}` here and `said()` puts `CONTACT_EMAIL`
 * back, so the site keeps one address in one place (`site.test.ts`). The
 * address the adviser wrote is that one; a test holds the two together.
 *
 * WHAT THE CODE OWES THIS TEXT is kept by tests, not by this comment
 * (`stammtisch-legal.test.ts`): the writing buttons run only on a tap, a
 * kinder wording leaves a code and never a line, a profile takes an emoji
 * and never a picture, in-person meetings are public-place only, and nowhere
 * does the site say a model company keeps or learns nothing.
 */
export type LegalLang = "de" | "en";

/** A paragraph as it is shown: the contact address put back where the text names it. */
export const said = (paragraph: string): string => fill(paragraph, { contact: CONTACT_EMAIL });

export type LegalPart = {
  /** The run-in heading the paragraph opens with. Absent on the one paragraph that is a warning in bold. */
  heading?: string;
  /** The whole paragraph is the warning. */
  strong?: boolean;
  /** One entry per paragraph. */
  body: string[];
};

export type LegalDoc = {
  title: string;
  /** What stands before the first headed paragraph. */
  intro: string[];
  parts: LegalPart[];
  /** The word before the address on the terms' last line; the address is `CONTACT_EMAIL`. */
  contactLabel?: string;
};

/** Which of the two a reader is shown: German for `de` and `gsw`, English for everybody else. */
export function legalLang(locale: string): LegalLang {
  return locale === "de" || locale === "gsw" ? "de" : "en";
}

/** The anchor of the section on the privacy page, and of each set of terms on the terms page. */
export const PRIVACY_SECTION_ID = "stammtisch-profiles";
export const TERMS_SEGMENT = "stammtisch/terms";
export const TERMS_IDS = { tutor: "tutors", learner: "learners" } as const;

/** One headed paragraph of a document, found by position so that both languages name the same one. */
export function partAt(doc: LegalDoc, index: number): LegalPart {
  const part = doc.parts[index];
  if (!part) throw new Error(`no part ${index} in «${doc.title}»`);
  return part;
}

/** Where «Safety, in the app and in person» stands in both sets of terms. */
export const SAFETY_PART = { tutor: 4, learner: 3 } as const;
/** Where the warning about sensitive data stands in the privacy section. */
export const SENSITIVE_PART = 1;

export const TUTOR_TERMS: Record<LegalLang, LegalDoc> = {
  en: {
    title: "Heidi tutor terms (unpaid)",
    intro: [
      "These terms apply when you offer to help someone through Heidi, at fragheidi.ch. Heidi is a language and everyday-life helper for people in Switzerland, a project of bitbaum, not a registered company. On Stammtisch we connect learners with people who like to help. Heidi is for adults 18 or older.",
      "By offering to tutor, you agree to these terms. The German version is binding.",
    ],
    parts: [
      {
        heading: "Unpaid volunteering.",
        body: [
          "You help of your own free will, without pay. You are not employed by Heidi, bitbaum or Cato, and you are not their agent or partner. You have no claim to pay, to a minimum number of sessions, or to any particular learner. If paid tutoring is ever offered, new terms will be published first, and you will be asked to agree again.",
        ],
      },
      {
        heading: "Who may tutor.",
        body: [
          "You must be 18 or older. You confirm this yourself when you opt in. Learners must also be 18 or older.",
        ],
      },
      {
        heading: "Your background.",
        body: [
          "You describe your languages and experience honestly. Heidi does not check qualifications unless it clearly says that a particular badge or label has been verified. A profile is not a professional title.",
        ],
      },
      {
        heading: "How you behave.",
        body: [
          "Be respectful. No harassment, no discrimination, no sexual content. Do not sell anything, or solicit business, donations or contacts. Do not ask anyone for money, identity documents or bank details. If something breaks these rules, use the report button. Heidi may hide a profile, end a session or suspend an account, and may notify the authorities in serious cases.",
        ],
      },
      {
        heading: "Safety, in the app and in person.",
        body: [
          "You can meet in the Heidi app at a Stammtisch table, or in person. In-person meetings are allowed only in a public place. Tell someone where you are going. You may leave at any time. Heidi is not present at an in-person meeting and is not responsible for it. There is a report button on profiles and at the table.",
        ],
      },
      {
        heading: "AI writing help.",
        body: [
          "In the app you can tap to fix your text or to suggest a reply. Those buttons run only when you tap them. “Fix my text” sends the draft you chose to a free AI model. “Suggest a reply” sends the recent messages of that conversation, including messages written by the other person. If someone in a conversation with you taps “suggest a reply”, your recent messages in that conversation are sent too.",
          "When you send a message, it is also checked automatically for safety and kindness. Only that line, written by you, is sent; the original is not stored, and the moderation log keeps a code, not the wording. That check is done by Groq in the United States, and the transfer is safeguarded by standard contractual clauses.",
          "The companies that may see text from the writing buttons, and how they may use it, are explained in the privacy information. Do not put sensitive information in text you ask AI to rewrite, or in messages you send.",
        ],
      },
      {
        heading: "What you post.",
        body: [
          "You keep the rights to what you write or add, including an avatar or emoji. You give Heidi a limited licence to show it in the service, including to the people you match or sit with, for as long as it is needed to run Stammtisch. Do not post material you have no right to use.",
        ],
      },
      {
        heading: "No regulated advice.",
        body: [
          "Stammtisch is for language and everyday conversation. Do not give legal, tax, immigration or medical advice. If a question needs an official answer, point the person to ch.ch or their Gemeinde, or to the relevant authority.",
        ],
      },
      {
        heading: "Responsibility.",
        body: [
          "You and the learner act on your own responsibility. Heidi introduces you and helps with scheduling. It is not a party to the session, does not supervise it, and is not present at or responsible for an in-person meeting. Heidi’s liability is limited as far as Swiss law allows. Liability for intent and gross negligence cannot be excluded (Art. 100 of the Swiss Code of Obligations). Mandatory consumer protections, where they apply, stay in force.",
        ],
      },
      {
        heading: "Law and ending.",
        body: [
          "Swiss law applies. The courts in Zurich have jurisdiction, without taking away any mandatory consumer protection that names another court. Either of you can leave at any time. You can hide or delete your tutor profile. Heidi can remove a profile or close the service.",
        ],
      },
    ],
    contactLabel: "Contact",
  },
  de: {
    title: "Heidi-Tutorbedingungen (unentgeltlich)",
    intro: [
      "Diese Bedingungen gelten, wenn du über Heidi (fragheidi.ch) anbietest, jemandem zu helfen. Heidi ist eine Sprach- und Alltagshilfe für Menschen in der Schweiz, ein Projekt von bitbaum, kein eingetragenes Unternehmen. Am Stammtisch bringen wir Lernende mit Leuten zusammen, die gerne helfen. Heidi ist für Erwachsene ab 18 Jahren.",
      "Wenn du als Tutorin oder Tutor auftrittst, stimmst du diesen Bedingungen zu. Massgeblich ist die deutsche Fassung.",
    ],
    parts: [
      {
        heading: "Unentgeltliche Hilfe.",
        body: [
          "Du hilfst freiwillig und unentgeltlich. Du bist weder bei Heidi, bitbaum noch bei Cato angestellt und nicht deren Stellvertretung oder Partnerin bzw. Partner. Du hast keinen Anspruch auf Bezahlung, auf eine Mindestzahl von Treffen oder auf bestimmte Lernende. Falls später bezahltes Tutorat angeboten wird, erscheinen zuerst neue Bedingungen, und du wirst erneut gefragt.",
        ],
      },
      {
        heading: "Wer tutorieren darf.",
        body: [
          "Du musst 18 Jahre oder älter sein. Das bestätigst du selbst, wenn du dich anmeldest. Lernende müssen ebenfalls 18 Jahre oder älter sein.",
        ],
      },
      {
        heading: "Dein Hintergrund.",
        body: [
          "Du beschreibst deine Sprachen und deine Erfahrung wahrheitsgetreu. Heidi prüft Qualifikationen nicht, ausser sie sagt klar, dass ein bestimmtes Kennzeichen geprüft wurde. Ein Profil ist kein Berufstitel.",
        ],
      },
      {
        heading: "Verhalten.",
        body: [
          "Sei respektvoll. Keine Belästigung, keine Diskriminierung, keine sexuellen Inhalte. Verkaufe nichts und wirb nicht um Geschäfte, Spenden oder Kontakte. Frage niemanden nach Geld, Ausweisen oder Bankdaten. Wenn etwas gegen diese Regeln verstösst, nutze den Melde-Knopf. Heidi kann ein Profil ausblenden, ein Treffen beenden oder ein Konto sperren und in schweren Fällen die Behörden informieren.",
        ],
      },
      {
        heading: "Sicherheit, in der App und vor Ort.",
        body: [
          "Ihr könnt euch in der Heidi-App an einem Stammtisch-Tisch treffen oder persönlich. Persönliche Treffen sind nur an einem öffentlichen Ort erlaubt. Sag jemandem, wohin du gehst. Du kannst jederzeit gehen. Heidi ist bei einem persönlichen Treffen nicht dabei und nicht dafür verantwortlich. Auf Profilen und am Tisch gibt es einen Melde-Knopf.",
        ],
      },
      {
        heading: "Hilfe beim Schreiben.",
        body: [
          "In der App kannst du tippen, damit Heidi deinen Text verbessert oder eine Antwort vorschlägt. Diese Knöpfe laufen nur, wenn du sie antippst. «Text verbessern» schickt den Entwurf, den du gewählt hast, an ein kostenloses KI-Modell. «Antwort vorschlagen» schickt die letzten Nachrichten dieses Gesprächs, auch die der anderen Person. Wenn jemand in einem Gespräch mit dir «Antwort vorschlagen» antippt, werden auch deine letzten Nachrichten in diesem Gespräch geschickt.",
          "Wenn du eine Nachricht sendest, wird sie ausserdem automatisch auf Sicherheit und einen respektvollen Ton geprüft. Nur diese von dir geschriebene Zeile wird geschickt; das Original wird nicht gespeichert, und im Moderationsprotokoll bleibt nur ein Code, nicht der Wortlaut. Diese Prüfung macht Groq in den Vereinigten Staaten; die Übermittlung ist durch Standardvertragsklauseln abgesichert.",
          "Welche Unternehmen Text von den Schreib-Knöpfen sehen können und wie sie ihn verwenden dürfen, steht in den Datenschutzhinweisen. Lege keine empfindlichen Angaben in einen Text, den du von der KI umschreiben lässt, und auch nicht in Nachrichten, die du sendest.",
        ],
      },
      {
        heading: "Was du veröffentlichst.",
        body: [
          "Die Rechte an dem, was du schreibst oder hinzufügst, etwa ein Avatar oder Emoji, bleiben bei dir. Du gewährst Heidi eine beschränkte Lizenz, es im Dienst zu zeigen, auch den Personen, mit denen du zusammengeführt wirst oder an einem Tisch sitzt, solange das für den Stammtisch nötig ist. Veröffentliche kein Material, an dem du keine Rechte hast.",
        ],
      },
      {
        heading: "Keine regulierte Beratung.",
        body: [
          "Der Stammtisch ist für Sprache und Alltag. Erteile keine Rechts-, Steuer-, Migrations- oder medizinische Beratung. Wenn eine Frage eine amtliche Antwort braucht, verweise auf ch.ch oder die Gemeinde, oder auf die zuständige Stelle.",
        ],
      },
      {
        heading: "Verantwortung.",
        body: [
          "Du und die lernende Person handelt jeweils in eigener Verantwortung. Heidi stellt euch vor und hilft bei der Terminfindung. Sie ist nicht Partei des Treffens, beaufsichtigt es nicht und ist bei einem persönlichen Treffen nicht dabei und nicht dafür verantwortlich. Die Haftung von Heidi ist soweit beschränkt, wie das Schweizer Recht das zulässt. Die Haftung für Vorsatz und grobe Fahrlässigkeit kann nicht ausgeschlossen werden (Art. 100 OR). Zwingender Verbraucherschutz bleibt unberührt, soweit er gilt.",
        ],
      },
      {
        heading: "Recht und Ende.",
        body: [
          "Es gilt Schweizer Recht. Zuständig sind die Gerichte in Zürich, soweit nicht ein zwingender Gerichtsstand des Verbraucherschutzes etwas anderes vorschreibt. Jede Seite kann jederzeit aufhören. Du kannst dein Tutorprofil ausblenden oder löschen. Heidi kann ein Profil entfernen oder den Dienst einstellen.",
        ],
      },
    ],
    contactLabel: "Kontakt",
  },
};

export const LEARNER_TERMS: Record<LegalLang, LegalDoc> = {
  en: {
    title: "Heidi Stammtisch terms for learners (unpaid)",
    intro: [
      "These terms apply when you use Stammtisch at fragheidi.ch to find a language-exchange partner or to book a table with someone who likes to help. Heidi is a language and everyday-life helper for people in Switzerland, a project of bitbaum, not a registered company. Heidi is for adults 18 or older. By using these features, you agree to these terms. The German version is binding.",
    ],
    parts: [
      {
        heading: "Who may take part.",
        body: [
          "You must be 18 or older. You confirm this yourself when you opt in. People who offer to tutor must also be 18 or older.",
        ],
      },
      {
        heading: "Unpaid help.",
        body: [
          "Anyone who sits down as a tutor is a volunteer. They are not employed by Heidi, bitbaum or Cato, and they are not Heidi’s agent. They have no duty to offer you a session, and you have no claim to one. Heidi does not check their qualifications unless it clearly says that a particular badge or label has been verified. If paid tutoring is ever offered, new terms will be published first.",
        ],
      },
      {
        heading: "How you behave.",
        body: [
          "Be respectful. No harassment, no discrimination, no sexual content. Do not sell anything, or solicit business, donations or contacts. Do not ask anyone for money, identity documents or bank details. If something breaks these rules, use the report button. Heidi may hide a profile, end a session or suspend an account, and may notify the authorities in serious cases.",
        ],
      },
      {
        heading: "Safety, in the app and in person.",
        body: [
          "You can meet in the Heidi app at a Stammtisch table, or in person. In-person meetings are allowed only in a public place. Tell someone where you are going. You may leave at any time. Heidi is not present at an in-person meeting and is not responsible for it. There is a report button on profiles and at the table. You can block a person so you are not seated together again.",
        ],
      },
      {
        heading: "AI writing help.",
        body: [
          "In the app you can tap to fix your text or to suggest a reply. Those buttons run only when you tap them. “Fix my text” sends the draft you chose to a free AI model. “Suggest a reply” sends the recent messages of that conversation, including messages written by the other person. If someone in a conversation with you taps “suggest a reply”, your recent messages in that conversation are sent too.",
          "When you send a message, it is also checked automatically for safety and kindness. Only that line, written by you, is sent; the original is not stored, and the moderation log keeps a code, not the wording. That check is done by Groq in the United States, and the transfer is safeguarded by standard contractual clauses.",
          "The companies that may see text from the writing buttons, and how they may use it, are explained in the privacy information. Do not put sensitive information in text you ask AI to rewrite, or in messages you send.",
        ],
      },
      {
        heading: "What you post.",
        body: [
          "You keep the rights to what you write or add, including an avatar or emoji. You give Heidi a limited licence to show it in the service, including to the people you match or sit with, for as long as it is needed to run Stammtisch. Do not post material you have no right to use.",
        ],
      },
      {
        heading: "No regulated advice.",
        body: [
          "Stammtisch is for language and everyday conversation, not for legal, tax, immigration or medical advice. For official questions, use ch.ch or your Gemeinde, or the relevant authority. A volunteer’s answer is not professional advice.",
        ],
      },
      {
        heading: "Responsibility.",
        body: [
          "You and the other person act on your own responsibility. Heidi introduces you and helps with scheduling. It is not a party to the session, does not supervise it, and is not present at or responsible for an in-person meeting. Heidi’s liability is limited as far as Swiss law allows. Liability for intent and gross negligence cannot be excluded (Art. 100 of the Swiss Code of Obligations). Mandatory consumer protections, where they apply, stay in force.",
        ],
      },
      {
        heading: "Law and ending.",
        body: [
          "Swiss law applies. The courts in Zurich have jurisdiction, without taking away any mandatory consumer protection that names another court. You can leave at any time, and you can hide or delete your profile. Heidi can remove a profile or close the service.",
        ],
      },
    ],
    contactLabel: "Contact",
  },
  de: {
    title: "Heidi-Stammtischbedingungen für Lernende (unentgeltlich)",
    intro: [
      "Diese Bedingungen gelten, wenn du den Stammtisch auf fragheidi.ch nutzt, um ein Sprachangebot zu finden oder einen Tisch mit jemandem zu reservieren, der gerne hilft. Heidi ist eine Sprach- und Alltagshilfe für Menschen in der Schweiz, ein Projekt von bitbaum, kein eingetragenes Unternehmen. Heidi ist für Erwachsene ab 18 Jahren. Wenn du diese Funktionen nutzt, stimmst du diesen Bedingungen zu. Massgeblich ist die deutsche Fassung.",
    ],
    parts: [
      {
        heading: "Wer teilnehmen darf.",
        body: [
          "Du musst 18 Jahre oder älter sein. Das bestätigst du selbst, wenn du dich anmeldest. Wer als Tutorin oder Tutor hilft, muss ebenfalls 18 Jahre oder älter sein.",
        ],
      },
      {
        heading: "Unentgeltliche Hilfe.",
        body: [
          "Wer als Tutorin oder Tutor am Tisch sitzt, hilft freiwillig. Die Person ist nicht bei Heidi, bitbaum oder Cato angestellt und nicht deren Stellvertretung. Sie muss dir kein Treffen anbieten, und du hast keinen Anspruch darauf. Heidi prüft Qualifikationen nicht, ausser sie sagt klar, dass ein bestimmtes Kennzeichen geprüft wurde. Falls später bezahltes Tutorat angeboten wird, erscheinen zuerst neue Bedingungen.",
        ],
      },
      {
        heading: "Verhalten.",
        body: [
          "Sei respektvoll. Keine Belästigung, keine Diskriminierung, keine sexuellen Inhalte. Verkaufe nichts und wirb nicht um Geschäfte, Spenden oder Kontakte. Frage niemanden nach Geld, Ausweisen oder Bankdaten. Wenn etwas gegen diese Regeln verstösst, nutze den Melde-Knopf. Heidi kann ein Profil ausblenden, ein Treffen beenden oder ein Konto sperren und in schweren Fällen die Behörden informieren.",
        ],
      },
      {
        heading: "Sicherheit, in der App und vor Ort.",
        body: [
          "Ihr könnt euch in der Heidi-App an einem Stammtisch-Tisch treffen oder persönlich. Persönliche Treffen sind nur an einem öffentlichen Ort erlaubt. Sag jemandem, wohin du gehst. Du kannst jederzeit gehen. Heidi ist bei einem persönlichen Treffen nicht dabei und nicht dafür verantwortlich. Auf Profilen und am Tisch gibt es einen Melde-Knopf. Du kannst eine Person blockieren, damit ihr nicht wieder zusammengesetzt werdet.",
        ],
      },
      {
        heading: "Hilfe beim Schreiben.",
        body: [
          "In der App kannst du tippen, damit Heidi deinen Text verbessert oder eine Antwort vorschlägt. Diese Knöpfe laufen nur, wenn du sie antippst. «Text verbessern» schickt den Entwurf, den du gewählt hast, an ein kostenloses KI-Modell. «Antwort vorschlagen» schickt die letzten Nachrichten dieses Gesprächs, auch die der anderen Person. Wenn jemand in einem Gespräch mit dir «Antwort vorschlagen» antippt, werden auch deine letzten Nachrichten in diesem Gespräch geschickt.",
          "Wenn du eine Nachricht sendest, wird sie ausserdem automatisch auf Sicherheit und einen respektvollen Ton geprüft. Nur diese von dir geschriebene Zeile wird geschickt; das Original wird nicht gespeichert, und im Moderationsprotokoll bleibt nur ein Code, nicht der Wortlaut. Diese Prüfung macht Groq in den Vereinigten Staaten; die Übermittlung ist durch Standardvertragsklauseln abgesichert.",
          "Welche Unternehmen Text von den Schreib-Knöpfen sehen können und wie sie ihn verwenden dürfen, steht in den Datenschutzhinweisen. Lege keine empfindlichen Angaben in einen Text, den du von der KI umschreiben lässt, und auch nicht in Nachrichten, die du sendest.",
        ],
      },
      {
        heading: "Was du veröffentlichst.",
        body: [
          "Die Rechte an dem, was du schreibst oder hinzufügst, etwa ein Avatar oder Emoji, bleiben bei dir. Du gewährst Heidi eine beschränkte Lizenz, es im Dienst zu zeigen, auch den Personen, mit denen du zusammengeführt wirst oder an einem Tisch sitzt, solange das für den Stammtisch nötig ist. Veröffentliche kein Material, an dem du keine Rechte hast.",
        ],
      },
      {
        heading: "Keine regulierte Beratung.",
        body: [
          "Der Stammtisch ist für Sprache und Alltag, nicht für Rechts-, Steuer-, Migrations- oder medizinische Beratung. Für amtliche Fragen nutze ch.ch oder deine Gemeinde, oder die zuständige Stelle. Die Antwort einer freiwilligen Person ist keine Fachberatung.",
        ],
      },
      {
        heading: "Verantwortung.",
        body: [
          "Du und die andere Person handelt jeweils in eigener Verantwortung. Heidi stellt euch vor und hilft bei der Terminfindung. Sie ist nicht Partei des Treffens, beaufsichtigt es nicht und ist bei einem persönlichen Treffen nicht dabei und nicht dafür verantwortlich. Die Haftung von Heidi ist soweit beschränkt, wie das Schweizer Recht das zulässt. Die Haftung für Vorsatz und grobe Fahrlässigkeit kann nicht ausgeschlossen werden (Art. 100 OR). Zwingender Verbraucherschutz bleibt unberührt, soweit er gilt.",
        ],
      },
      {
        heading: "Recht und Ende.",
        body: [
          "Es gilt Schweizer Recht. Zuständig sind die Gerichte in Zürich, soweit nicht ein zwingender Gerichtsstand des Verbraucherschutzes etwas anderes vorschreibt. Du kannst jederzeit aufhören und dein Profil ausblenden oder löschen. Heidi kann ein Profil entfernen oder den Dienst einstellen.",
        ],
      },
    ],
    contactLabel: "Kontakt",
  },
};

export const PRIVACY_ADDITIONS: Record<LegalLang, LegalDoc> = {
  en: {
    title: "Stammtisch profiles, bookings and AI writing help",
    intro: [],
    parts: [
      {
        heading: "What we collect.",
        body: [
          "If you opt in to a language-exchange or tutor profile, Heidi stores: your chosen handle (a real name is not required), the languages you speak or are learning and your level, your availability, an avatar or emoji if you choose one, and a short bio if you write one. There are no photo uploads. Your date of birth is stored only to confirm that you are 18 or older, and your city is stored for matching and nearby tables; neither is shown on your profile. For bookings we store the request, the acceptance or refusal, and a history of tables booked. Heidi also stores the messages it mediates at a table, private exchange conversations, reports you send or that concern you, blocks, and that you confirmed you are 18 or older.",
        ],
      },
      {
        strong: true,
        body: [
          "Sensitive data: don’t put health, religion or asylum status in your profile, and don’t put that kind of information in text you ask AI to rewrite, or in messages you send.",
        ],
      },
      {
        heading: "Visibility.",
        body: [
          "Profiles are off by default. Only you can switch one on. A switched-on profile is visible only to other signed-in users who also use this feature, not to search engines or to the public internet. You can hide or delete it at any time; it then disappears from lists at once. Date of birth and city are not shown on the profile. Messages at a table are read by the people at that table and, on the way, by the language-model companies named below. Private exchange conversations are read only by the people in that conversation, and by those companies when a writing button is used or a message is checked at send time, as described below.",
        ],
      },
      {
        heading: "Purpose.",
        body: [
          "We use this data to confirm that you are an adult, to match people, including nearby tables, to schedule and introduce a table, to keep the service safe, to handle reports, to help you fix a text or suggest a reply when you ask, and to check messages at send time for safety and kindness.",
        ],
      },
      {
        heading: "AI writing help.",
        body: [
          "“Fix my text” and “suggest a reply” run only when you tap them. “Fix my text” sends the draft you chose. “Suggest a reply” sends the recent messages of that conversation, including messages written by the other person. If someone in a conversation with you taps “suggest a reply”, your recent messages in that conversation are sent too. These buttons may send that text to Groq LLC in the United States and, when we use it, to OpenRouter, Inc. in the United States, which may pass it on to the model provider that answers. We have no data-processing agreement with OpenRouter. Groq says it does not use API inputs or outputs to train its models, but it may log inputs for up to 30 days if it is investigating a fault or abuse, and the data is processed in the United States. OpenRouter itself does not store your prompts unless it has turned that on, but the free models it routes to may be run by providers that log inputs or use them to improve their models. Because part of this path has no data-processing agreement, these buttons run only with your explicit consent, given each time you tap them (Art. 6(1)(a) and Art. 49(1)(a) GDPR; Art. 17(1)(a) nDSG). You can simply not use the button. Don’t put sensitive information in messages you ask AI to rewrite.",
          "When you send a message, it is also checked automatically for safety and kindness. Only your own line is sent, to Groq LLC in the United States. Heidi does not store the original wording, and the moderation log keeps a code, not the text. This transfer is safeguarded by standard contractual clauses. The legal basis is our legitimate interest in safe, respectful conversations (Art. 6(1)(f) GDPR; under the nDSG, an overriding interest).",
          "Heidi is not suitable for data covered by professional confidentiality.",
        ],
      },
      {
        heading: "Legal basis for profiles and bookings.",
        body: [
          "Matching, booking, nearby tables and the messages needed for a table or a private exchange are processed to perform the contract with you (Art. 6(1)(b) GDPR; under the nDSG, to conclude or perform the contract). Your date of birth is processed only to confirm that you are 18 or older, so that the service stays for adults. Optional fields (bio, avatar or emoji, extra profile text) are processed with your consent (Art. 6(1)(a) GDPR), which you can withdraw by clearing or deleting them. Safety, blocking, reports, moderation and the automatic check at send time are processed on the basis of legitimate interests (Art. 6(1)(f) GDPR; under the nDSG, an overriding interest): keeping users safe and conversations respectful. Heidi is for adults 18 or older.",
        ],
      },
      {
        heading: "Retention.",
        body: [
          "Your profile stays until you hide or delete it, or delete your account. Table messages are deleted once the table has gone quiet, as the privacy page already says, except lines held for a report. Private exchange conversations are deleted after 365 days of inactivity. Booking history goes with the profile, unless it is needed for a report. Reports and the moderation log are kept for up to 2 years, for safety. A kinder-wording event is kept only as a code, not as the original line. Blocks, your date of birth and the fact that you confirmed you are 18 or older are kept for as long as the account exists, or until they are no longer needed for safety. Events without message text are still counted for 90 days, with nobody’s id on them once the account is deleted.",
        ],
      },
      {
        heading: "No sale, no ads.",
        body: [
          "We do not sell this data and we do not use it for advertising, in line with the rest of this page.",
        ],
      },
      {
        heading: "Where it sits, and who else sees it.",
        body: [
          "Profiles, bookings, date of birth, city, blocks and reports sit on Heidi’s server, operated by Hetzner in Falkenstein, Germany. The automatic check at send time is sent to Groq LLC in the United States, as described above. Text from the writing buttons may also be read by Groq LLC and OpenRouter, Inc., both in the United States, as described above. Account mail, if any is sent, uses the mail vendor already named on this page, Resend.",
        ],
      },
      {
        heading: "Your rights.",
        body: [
          "You can ask to see, correct or delete your data, or object to processing that is based on legitimate interests, including the automatic check at send time, or withdraw consent for optional fields and for a future use of the writing buttons. Write to {contact}, the contact already used on this page and on the legal notice. You can also complain to the Swiss Federal Data Protection and Information Commissioner (FDPIC), or to the data protection authority where you live.",
        ],
      },
    ],
  },
  de: {
    title: "Stammtisch-Profile, Buchungen und Hilfe beim Schreiben",
    intro: [],
    parts: [
      {
        heading: "Was wir erheben.",
        body: [
          "Wenn du ein Sprach- oder Tutorprofil einschaltest, speichert Heidi: deinen gewählten Namen (ein bürgerlicher Name ist nicht nötig), die Sprachen, die du sprichst oder lernst, und dein Niveau, deine Verfügbarkeit, einen Avatar oder ein Emoji, falls du eines wählst, und eine kurze Bio, falls du eine schreibst. Es gibt keine Foto-Uploads. Dein Geburtsdatum speichern wir nur, um zu prüfen, dass du 18 Jahre oder älter bist, und deine Stadt für das Zusammenführen und für Tische in der Nähe; beides erscheint nicht auf deinem Profil. Bei Buchungen speichern wir die Anfrage, die Zusage oder Absage und eine Geschichte der reservierten Tische. Heidi speichert ausserdem die Nachrichten, die sie an einem Tisch vermittelt, private Austauschgespräche, Meldungen von dir oder über dich, Blockierungen und die Bestätigung, dass du 18 Jahre oder älter bist.",
        ],
      },
      {
        strong: true,
        body: [
          "Besonders schützenswerte Daten: lege keine Angaben zu Gesundheit, Religion oder Asylstatus in dein Profil, und auch nicht in einen Text, den du von der KI umschreiben lässt, oder in Nachrichten, die du sendest.",
        ],
      },
      {
        heading: "Sichtbarkeit.",
        body: [
          "Profile sind standardmässig ausgeschaltet. Nur du kannst eines einschalten. Ein eingeschaltetes Profil sehen nur andere angemeldete Nutzerinnen und Nutzer, die diese Funktion ebenfalls nutzen, nicht Suchmaschinen und nicht das offene Internet. Du kannst es jederzeit ausblenden oder löschen; es verschwindet dann sofort aus den Listen. Geburtsdatum und Stadt erscheinen nicht auf dem Profil. Nachrichten an einem Tisch lesen die Leute an diesem Tisch und unterwegs die unten genannten Sprachmodell-Unternehmen. Private Austauschgespräche lesen nur die Personen in diesem Gespräch, und diese Unternehmen, wenn ein Schreib-Knopf genutzt wird oder eine Nachricht beim Senden geprüft wird, wie unten beschrieben.",
        ],
      },
      {
        heading: "Zweck.",
        body: [
          "Wir nutzen diese Daten, um zu bestätigen, dass du volljährig bist, um Leute zusammenzubringen, auch an Tischen in der Nähe, um einen Tisch zu vereinbaren und euch vorzustellen, den Dienst sicher zu halten, Meldungen zu bearbeiten, dir auf Wunsch beim Verbessern eines Textes oder beim Vorschlagen einer Antwort zu helfen und Nachrichten beim Senden auf Sicherheit und einen respektvollen Ton zu prüfen.",
        ],
      },
      {
        heading: "Hilfe beim Schreiben.",
        body: [
          "«Text verbessern» und «Antwort vorschlagen» laufen nur, wenn du sie antippst. «Text verbessern» schickt den Entwurf, den du gewählt hast. «Antwort vorschlagen» schickt die letzten Nachrichten dieses Gesprächs, auch die der anderen Person. Wenn jemand in einem Gespräch mit dir «Antwort vorschlagen» antippt, werden auch deine letzten Nachrichten in diesem Gespräch geschickt. Diese Knöpfe können den Text an Groq LLC in den Vereinigten Staaten schicken und, wenn wir sie nutzen, an OpenRouter, Inc. in den Vereinigten Staaten, die ihn an den Modell-Anbieter weitergeben können, der antwortet. Mit OpenRouter haben wir keinen Auftragsverarbeitungsvertrag. Groq gibt an, API-Eingaben und -Ausgaben nicht zum Trainieren seiner Modelle zu verwenden, kann Eingaben aber bis zu 30 Tage protokollieren, wenn es eine Störung oder einen Missbrauch abklärt; die Daten werden in den Vereinigten Staaten verarbeitet. OpenRouter selbst speichert deine Eingaben nicht, sofern es das nicht eingeschaltet hat; die kostenlosen Modelle, an die es weiterleitet, können aber von Anbietern betrieben werden, die Eingaben protokollieren oder sie zur Verbesserung ihrer Modelle verwenden. Weil auf diesem Weg teilweise kein Auftragsverarbeitungsvertrag besteht, laufen diese Knöpfe nur mit deiner ausdrücklichen Einwilligung, die du jedes Mal gibst, wenn du sie antippst (Art. 6 Abs. 1 lit. a und Art. 49 Abs. 1 lit. a DSGVO; Art. 17 Abs. 1 lit. a nDSG). Du kannst den Knopf einfach nicht verwenden. Lege keine empfindlichen Angaben in Nachrichten, die du von der KI umschreiben lässt.",
          "Wenn du eine Nachricht sendest, wird sie ausserdem automatisch auf Sicherheit und einen respektvollen Ton geprüft. Nur deine eigene Zeile wird geschickt, an Groq LLC in den Vereinigten Staaten. Heidi speichert den Originalwortlaut nicht, und im Moderationsprotokoll bleibt nur ein Code, nicht der Text. Diese Übermittlung ist durch Standardvertragsklauseln abgesichert. Rechtsgrundlage ist unser berechtigtes Interesse an sicheren, respektvollen Gesprächen (Art. 6 Abs. 1 lit. f DSGVO; nach nDSG ein überwiegendes Interesse).",
          "Für Daten aus einem Beruf mit Schweigepflicht ist Heidi nicht geeignet.",
        ],
      },
      {
        heading: "Rechtsgrundlage für Profile und Buchungen.",
        body: [
          "Zusammenführen, Buchen, Tische in der Nähe und die Nachrichten, die für einen Tisch oder ein privates Austauschgespräch nötig sind, bearbeiten wir zur Erfüllung des Vertrags (Art. 6 Abs. 1 lit. b DSGVO; nach nDSG zur Vorbereitung oder Abwicklung des Vertrags). Dein Geburtsdatum bearbeiten wir nur, um zu prüfen, dass du 18 Jahre oder älter bist, damit der Dienst für Erwachsene bleibt. Optionale Felder (Bio, Avatar oder Emoji, zusätzlicher Profiltext) bearbeiten wir mit deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie zurückziehen, indem du die Felder leerst oder das Profil löschst. Sicherheit, Blockierungen, Meldungen, Moderation und die automatische Prüfung beim Senden stützen sich auf berechtigte Interessen (Art. 6 Abs. 1 lit. f DSGVO; nach nDSG auf ein überwiegendes Interesse): den Schutz der Nutzerinnen und Nutzer und respektvolle Gespräche. Heidi ist für Erwachsene ab 18 Jahren.",
        ],
      },
      {
        heading: "Aufbewahrung.",
        body: [
          "Dein Profil bleibt, bis du es ausblendest oder löschst oder dein Konto löschst. Nachrichten am Tisch werden gelöscht, wenn der Tisch still geworden ist, wie es auf der Datenschutzerklärung schon steht, ausser Sätze, die für eine Meldung gebraucht werden. Private Austauschgespräche werden nach 365 Tagen ohne Nutzung gelöscht. Die Buchungsgeschichte wird mit dem Profil gelöscht, sofern sie nicht für eine Meldung nötig ist. Meldungen und das Moderationsprotokoll bewahren wir zum Schutz der Nutzerinnen und Nutzer bis zu 2 Jahre auf. Ein Ereignis «freundlichere Fassung» bleibt nur als Code gespeichert, nicht als Originalzeile. Blockierungen, dein Geburtsdatum und die Bestätigung, dass du 18 Jahre oder älter bist, bleiben, solange das Konto besteht oder sie für die Sicherheit noch nötig sind. Ereignisse ohne Nachrichtentext zählen wir weiterhin 90 Tage; nach einer Kontolöschung ohne deine Kennung.",
        ],
      },
      {
        heading: "Kein Verkauf, keine Werbung.",
        body: [
          "Wir verkaufen diese Daten nicht und nutzen sie nicht für Werbung, wie auf dieser Seite bereits festgehalten.",
        ],
      },
      {
        heading: "Wo sie liegen und wer sie sonst sieht.",
        body: [
          "Profile, Buchungen, Geburtsdatum, Stadt, Blockierungen und Meldungen liegen auf Heidis Server bei Hetzner in Falkenstein, Deutschland. Die automatische Prüfung beim Senden geht an Groq LLC in den Vereinigten Staaten, wie oben beschrieben. Text von den Schreib-Knöpfen können zusätzlich Groq LLC und OpenRouter, Inc. lesen, beide in den Vereinigten Staaten, wie oben beschrieben. Konto-Mails, falls welche verschickt werden, laufen über den auf dieser Seite bereits genannten Versanddienst Resend.",
        ],
      },
      {
        heading: "Deine Rechte.",
        body: [
          "Du kannst Auskunft, Berichtigung oder Löschung verlangen, der Bearbeitung widersprechen, soweit sie auf berechtigten Interessen beruht, einschliesslich der automatischen Prüfung beim Senden, oder die Einwilligung für optionale Felder und für eine künftige Nutzung der Schreib-Knöpfe widerrufen. Schreib an {contact}, den Kontakt, der auf dieser Seite und im Impressum bereits gilt. Du kannst dich auch beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) beschweren, oder bei der Datenschutzbehörde deines Wohnorts.",
        ],
      },
    ],
  },
};
