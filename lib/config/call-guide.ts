import type { CallGuide, CallOutcome, MailDraft } from "@bitbaum/adminkit/growth";
import { DEFAULT_COURSE } from "../course/registry.ts";
import { sectorCourses } from "../domain/orgs/sector-courses.ts";
import { SELF_SEATS } from "../domain/orgs/self-start.ts";
import { INDUSTRY_OFFERS } from "./industry-offers/index.ts";
import { SECTORS } from "./sectors.ts";
import { ASSISTANT_NAME } from "./site.ts";

/**
 * WHAT TO SAY ON THE PHONE, per customer type: the first half listens, the
 * second offers one small thing. Followed step by step during the call
 * (`@bitbaum/adminkit/growth/react`, `CallGuide`), so it is written to be
 * spoken: short sentences, Sie, Swiss spelling.
 *
 * Nothing is promised that is not true today: no customer, no effect, no
 * price after the pilot. The legal lines are the UWG's own (SR 241, Art. 3
 * Abs. 1 lit. u and v, read on fedlex.admin.ch on 2026-12-28).
 */
const B = ASSISTANT_NAME;

type Spoken = {
  /** Who is asked for: «Wer kümmert sich bei Ihnen um …?» */
  who: string;
  /** «Es geht um …» */
  topic: string;
  /** The question that lets them talk about their own day. */
  question: string;
  listen: string;
  /** What Heidi does about it: «{B} ist …», one sentence, true today. */
  pitch: string;
  /** Who takes part in the pilot. */
  team: string;
};

const STAFF = "neue Mitarbeitende";
const PHONE = `kurze Übungen auf dem Handy`;

const SPOKEN: Record<string, Spoken> = {
  care: {
    who: "die Einarbeitung oder die Weiterbildung in der Pflege",
    topic: "neue Pflegende, die Hochdeutsch gelernt haben und im Haus plötzlich Mundart hören",
    question: "Wie geht es neuen Leuten bei Ihnen, wenn im Rapport oder mit Bewohnerinnen und Bewohnern Mundart gesprochen wird?",
    listen: "Ein konkreter Moment (Rapport, Schmerzen, Angehörige am Telefon) und wie oft er vorkommt. Schreib ihre eigenen Worte auf.",
    pitch: `${B} ist genau dafür da: ${PHONE}, mit denen Pflegende die Situationen einer Schicht auf Zürichdeutsch verstehen lernen, vom Rapport bis zum Gespräch mit Angehörigen.`,
    team: "ein Team oder eine Station",
  },
  spitex: {
    who: "die Einarbeitung oder die Weiterbildung in der Pflege",
    topic: "neue Pflegende, die allein bei Kundinnen und Kunden zu Hause sind und dort Mundart hören",
    question: "Was machen neue Leute bei Ihnen, wenn sie allein in einer Wohnung stehen und die Mundart nicht verstehen?",
    listen: "Ein konkreter Moment, und wen sie dann anrufen.",
    pitch: `${B} ist genau dafür da: ${PHONE}, mit denen Pflegende Gespräche aus der Pflege auf Zürichdeutsch verstehen lernen. Die Szenen spielen heute im Heim, noch nicht in der Wohnung.`,
    team: "ein Team",
  },
  hospitals: {
    who: "die Bildung in der Pflege",
    topic: "Fachpersonen aus dem Ausland, die Hochdeutsch können und auf der Station Mundart hören",
    question: "Wie kommen neue Fachpersonen aus dem Ausland bei Ihnen mit, wenn Übergabe und Patientengespräch in Mundart laufen?",
    listen: "Welche Station, welcher Moment, und wer heute übersetzt.",
    pitch: `${B} ist genau dafür da: ${PHONE} für die Situationen der Station, etwa Eintritt, Schmerzen und Übergabe. Es ersetzt kein Dolmetschen, es übt das Verstehen vorher.`,
    team: "ein Team, das freiwillig mitmacht",
  },
  schools: {
    who: "die Zusammenarbeit mit neu zugezogenen Eltern",
    topic: "Eltern und neue Lehrpersonen, die Hochdeutsch lernen und rund um den Kindergarten Mundart hören",
    question: "Wie merken Sie am Elternabend oder am Telefon, dass Eltern die Mundart nicht verstehen?",
    listen: "Ob die Schule oder die Gemeinde dafür zuständig ist.",
    pitch: `${B} hilft beim Verstehen: ${PHONE}, mit denen Erwachsene die Mundart verstehen lernen, die sie rund um Schule und Alltag hören.`,
    team: "eine kleine Gruppe von Eltern oder Lehrpersonen",
  },
  languageSchools: {
    who: "die Deutschkurse",
    topic: "Teilnehmende, die im Kurs Hochdeutsch lernen und draussen Mundart hören",
    question: "Was sagen Ihre Teilnehmenden, wenn sie nach dem Kurs auf der Strasse kein Wort verstehen?",
    listen: "Ob sie Mundart heute im Kurs behandeln, und wie.",
    pitch: `${B} ergänzt Ihren Kurs, es ersetzt ihn nicht: ${PHONE} zwischen den Lektionen, mit denen Teilnehmende Mundart verstehen lernen.`,
    team: "eine Klasse",
  },
  relocation: {
    who: "die Betreuung der Fachkräfte nach dem Umzug",
    topic: "Fachkräfte, die gut ankommen und im Alltag trotzdem nichts verstehen, weil alle Mundart reden",
    question: "Womit kämpfen die Leute, die Sie betreuen, in den ersten Monaten mit der Sprache am meisten?",
    listen: "Ob Sprache Teil ihres Angebots ist, und wer sie bezahlt.",
    pitch: `${B} hilft genau in diesen ersten Monaten: ${PHONE}, mit denen Neuzugezogene die Mundart ihres Alltags verstehen lernen.`,
    team: "ein paar Personen, die Sie gerade betreuen",
  },
  employers: {
    who: "die Personalentwicklung",
    topic: "Mitarbeitende aus dem Ausland, die in der Sitzung mitkommen und in der Pause nicht mehr",
    question: "Was passiert in Ihren Teams, wenn das Gespräch in die Mundart wechselt?",
    listen: "Wer dann still wird, und ob das schon jemandem aufgefallen ist.",
    pitch: `${B} hilft beim Verstehen: ${PHONE}, mit denen ${STAFF} die Mundart verstehen lernen, die im Team gesprochen wird.`,
    team: "ein Team",
  },
};

/** An industry is spoken to with its own record, and with what is true of every one of them. */
for (const { id, sell } of INDUSTRY_OFFERS)
  SPOKEN[id] = {
    who: sell.who,
    topic: sell.topic,
    question: sell.question,
    listen: sell.listen,
    pitch: `${B} ist genau dafür da: ${PHONE}, mit denen Ihre Leute diese Gespräche vorher üben, in der Sprache, die ihnen fehlt.`,
    team: sell.team,
  };

/** A customer type added in the back office: nothing about their day is claimed. */
const ANY: Spoken = {
  who: "neue Mitarbeitende aus dem Ausland",
  topic: "Menschen, die Hochdeutsch gelernt haben und bei Ihnen Mundart hören",
  question: "Wie geht es neuen Leuten bei Ihnen, wenn um sie herum Mundart gesprochen wird?",
  listen: "Ein konkreter Moment, und wie oft er vorkommt.",
  pitch: `${B} hilft beim Verstehen: ${PHONE}, mit denen Menschen, die neu hier sind, Mundart verstehen lernen.`,
  team: "ein Team",
};

/** The types a phone guide is written for; research partners are written to, not called. */
export const GUIDE_TYPES = Object.keys(SPOKEN);

/** What a call or a mail to this type is about, after «Es geht um …». */
export const topicOf = (segment: string): string | undefined => SPOKEN[segment]?.topic;

/** Whether a pilot of this type measures with the check: promised on the phone only where it exists. */
const measured = (segment: string): boolean => {
  const sector = SECTORS.find((x) => x.id === (segment === "spitex" ? "care" : segment));
  return Boolean(sector && sectorCourses(sector).find((c) => c.course === DEFAULT_COURSE.id)?.check);
};

export function heidiCallGuide(segment: string, who: { caller: string; person?: string; avoid?: readonly string[] }): CallGuide {
  const s = SPOKEN[segment] ?? ANY;
  const hello = who.caller === B ? `Guten Tag, ich rufe von ${B} an.` : `Guten Tag, hier ist ${who.caller} von ${B}.`;
  return {
    goal: "Eine Person sagt Ja zu etwas Kleinem: Sie probiert eine Situation aus, oder ihr schaut es zwanzig Minuten zusammen an. Verkauft wird heute nichts.",
    before: [
      "Schau die Nummer im Telefonverzeichnis nach. Steht dort ein Stern oder gibt es keinen Eintrag, sind Werbeanrufe verboten: dann schreiben statt anrufen (UWG Art. 3 Abs. 1 lit. u).",
      "Ruf mit einer Nummer an, die angezeigt wird und selbst im Telefonverzeichnis steht (lit. v).",
      "Öffne die Beispielseite nebenbei. Dann kannst du beschreiben, was sie sehen werden.",
    ],
    steps: [
      {
        id: "person",
        title: "Die richtige Person",
        say: who.person ? `${hello} Könnte ich bitte mit ${who.person} sprechen?` : `${hello} Wer kümmert sich bei Ihnen um ${s.who}?`,
        listen: "Den Namen und die Funktion. Beides kommt unten in die Notiz.",
        answers: [
          { they: "Das bin ich", you: "Sehr gut, dann bin ich bei Ihnen richtig." },
          { they: "Ich verbinde Sie", you: "Vielen Dank. Wie heisst die Person, bitte?" },
          { they: "Worum geht es?", you: `Um ${s.topic}. Ich möchte zuerst hören, ob das bei Ihnen ein Thema ist.` },
          { they: "Die Person ist nicht da", you: "Wann erreiche ich sie am besten? Und wie heisst sie, bitte?", outcome: "later" },
          { they: "Schreiben Sie uns", you: "Gerne. An welche Adresse, und wer liest sie?", outcome: "info" },
        ],
      },
      {
        id: "time",
        title: "Zwei Minuten",
        say: `Es geht um ${s.topic}. Haben Sie zwei Minuten, oder passt es ein anderes Mal besser?`,
        answers: [
          { they: "Ja, kurz", you: "Danke. Ich habe eigentlich nur eine Frage." },
          { they: "Gerade nicht", you: "Kein Problem. Wann passt es Ihnen besser?", outcome: "later" },
          { they: "Nein, kein Interesse", you: "Alles klar, danke für die offene Antwort. Einen schönen Tag.", outcome: "no" },
        ],
      },
      {
        id: "question",
        title: "Ihre Lage",
        say: s.question,
        listen: s.listen,
        answers: [
          { they: "Ja, das kennen wir", you: "Können Sie mir ein Beispiel aus letzter Zeit erzählen?" },
          { they: "Das ist kein Problem", you: "Das freut mich. Was machen Sie, dass es bei Ihnen gut geht?", then: "today" },
          { they: "Wir haben Sprachkurse", you: "Gut. Kommen darin auch die Gespräche aus Ihrem Arbeitstag vor?" },
        ],
      },
      {
        id: "today",
        title: "Was sie heute tun",
        say: "Was machen Sie heute dafür? Und wer hilft, wenn jemand etwas nicht verstanden hat?",
        listen: "Zeit, Geld oder eine Person, die das heute auffängt. Das ist der Grund, warum es sich für sie lohnt.",
        answers: [
          { they: "Eigentlich nichts", you: "Das höre ich als ehrliche Antwort. Darf ich kurz sagen, was wir machen?" },
          { they: "Kolleginnen übersetzen", you: "Dann kostet es heute die Zeit von zwei Personen. Darf ich kurz sagen, was wir machen?" },
          { they: "Wir brauchen nichts", you: "Danke, dann will ich Sie nicht aufhalten. Einen schönen Tag.", outcome: "no" },
        ],
      },
      {
        id: "pitch",
        title: "Was wir tun",
        say: `${s.pitch} Ein paar Minuten am Tag genügen.`,
        answers: [
          { they: "Das klingt gut", you: "Dann schlage ich etwas ganz Kleines vor." },
          { they: "Was kostet das?", you: `Der Pilot kostet nichts: vier Wochen, ${s.team}, bis zu ${SELF_SEATS} Personen. Er endet von selbst. Nur wenn Sie danach weitermachen möchten, bekommen Sie eine Offerte.` },
          { they: "Bringt das etwas?", you: measured(segment) ? "Das messen wir mit Ihrem Team: zehn Fragen am Anfang, zehn neue nach ein paar Wochen, und Sie sehen den Durchschnitt. Versprechen kann ich Ihnen vorher nichts." : "Das fragen wir Ihre Leute: ob es ihnen hilft und ob sie weitermachen möchten. Sie sehen die Summen. Versprechen kann ich Ihnen vorher nichts." },
        ],
      },
      {
        id: "next",
        title: "Der nächste kleine Schritt",
        say: "Ich schicke Ihnen einen Link. Damit probieren Sie eine Situation selbst aus, auf dem Handy und ohne Konto. Wollen wir es danach zwanzig Minuten zusammen anschauen, diese oder nächste Woche?",
        listen: "Tag, Uhrzeit und die E-Mail-Adresse. Lies die Adresse laut vor.",
        answers: [
          { they: "Ja, gern", you: "Sehr gut. Welcher Tag passt Ihnen, und an welche Adresse schicke ich den Link?", outcome: "meeting" },
          { they: "Schicken Sie den Link", you: "Mache ich gleich nach dem Gespräch. An welche Adresse? Ich frage in ein paar Tagen kurz nach.", outcome: "info" },
          { they: "Das entscheidet jemand anderes", you: "Verstehe. Auf der Seite steht eine kurze Nachricht, die Sie einfach weiterleiten können. Wer entscheidet denn?", outcome: "referral" },
          { they: "Eher nicht", you: "Danke für die ehrliche Antwort. Darf ich noch fragen, was fehlt?", outcome: "no" },
        ],
      },
    ],
    objections: [
      { they: "Dafür haben wir kein Budget.", you: "Für den Pilot brauchen Sie keines. Erst wenn Ihr Team damit weitermachen will, sprechen wir über Geld." },
      { they: "Wir haben keine Zeit.", you: "Verstehe. Für Sie sind es etwa zehn Minuten am Anfang: ein Knopf und eine fertige Nachricht an Ihr Team. Ihre Leute üben, wann es ihnen passt." },
      { they: "Bei uns sollen alle Hochdeutsch reden.", you: `Einverstanden. Es geht ums Verstehen, nicht ums Sprechen. Hochdeutsch, Französisch und Italienisch kann man mit ${B} auch üben.` },
      { they: "Handys sind bei der Arbeit verboten.", you: "Das muss so bleiben können. Geübt wird vor oder nach der Arbeit, ein paar Minuten." },
      { they: "Was sehen Sie über unsere Leute?", you: `Sie sehen, wer dabei ist${measured(segment) ? " und wer den Check gemacht hat" : ""}, und Ergebnisse nur als Durchschnitt oder Summe ab drei Personen. Nie, was jemand übt oder falsch macht.` },
      { they: "Wer benutzt das schon?", you: "Noch keine Organisation. Sie wären bei den ersten. Darum ist der Pilot kostenlos, und Sie erreichen mich direkt." },
      { they: "Ist das künstliche Intelligenz?", you: "Im Chat ja. Geübt wird mit festen Sätzen und Situationen, und wer bei Ihnen Mundart spricht, kann sie gegenlesen." },
      { they: "Woher haben Sie unsere Nummer?", you: "Aus einer öffentlichen Liste oder von Ihrer Website. Wenn Sie nicht mehr angerufen werden möchten, notiere ich das sofort." },
      { they: "Rufen Sie nicht mehr an.", you: "Selbstverständlich. Ich notiere es jetzt. Entschuldigen Sie die Störung, und einen schönen Tag." },
    ],
    never: who.avoid ?? [],
    voicemail: `${hello} Es geht um ${s.topic}. Ich versuche es in den nächsten Tagen noch einmal. Einen schönen Tag.`,
  };
}

/** Results of a call after which a mail was promised. */
export const MAIL_AFTER: readonly CallOutcome[] = ["meeting", "interested", "info", "referral"];

/** The mail promised on the phone, ready to send. What only the caller knows stays in [brackets], and is not sent like that (`openBracket`). */
export function afterCallMail(outcome: CallOutcome, p: { name?: string; link: string; from: string; topic?: string }): MailDraft {
  const hello = p.name ? `Guten Tag ${p.name}` : "Guten Tag";
  const lines: Partial<Record<CallOutcome, { subject: string; body: string[] }>> = {
    meeting: {
      subject: "Unser Termin und der Link",
      body: ["Danke für das Gespräch. Wir sehen uns am [Tag und Uhrzeit], zwanzig Minuten genügen.", `Bis dahin können Sie schon eine Situation ausprobieren, auf dem Handy und ohne Konto: ${p.link}`, "Falls etwas dazwischenkommt, antworten Sie einfach auf diese E-Mail."],
    },
    referral: {
      subject: "Sprache im Alltag Ihres Teams: ein Versuch",
      body: [`Ich habe mit Ihrem Team telefoniert und Ihren Namen bekommen. Es geht um ${p.topic ?? "die Gespräche, die neue Mitarbeitende bei Ihnen führen"}.`, `So sieht eine Übung aus, auf dem Handy und ohne Konto: ${p.link}`, "Ist das bei Ihnen ein Thema? Eine Zeile genügt."],
    },
  };
  const usual = {
    subject: "Der Link zum Ausprobieren",
    body: ["Danke für das Gespräch. Hier ist der Link, den ich Ihnen versprochen habe. Sie probieren damit eine Situation selbst aus, auf dem Handy und ohne Konto:", p.link, "Der Pilot kostet nichts und endet von selbst. Wenn Sie möchten, starten Sie ihn auf derselben Seite. Ich frage in ein paar Tagen kurz nach."],
  };
  const { subject, body } = lines[outcome] ?? usual;
  return { subject, body: [hello, ...body, `Freundliche Grüsse\n${p.from}`].join("\n\n") };
}

export const openBracket = (text: string): boolean => /\[[^\]\n]{2,60}\]/.test(text);

/** A call-back is due this many days after the promised mail went out («Ich frage in ein paar Tagen kurz nach»). */
export const ASK_AGAIN_DAYS = 4;
