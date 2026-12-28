/**
 * The organisations that have this problem on somebody else's behalf.
 *
 * WHY A PAGE AT ALL. Every learner Heidi has is one person solving their own
 * problem. These are the places where the SAME problem is somebody's operating
 * risk, training budget or legal duty — and where the person who suffers it is
 * usually not the person who can buy the fix. A care assistant does not
 * procure software; a Heimleitung does.
 *
 * THE RULE THIS FILE INHERITS, from `investors.ts`, and it matters more here
 * because sales copy is where it is hardest to keep: NOTHING CLAIMED THAT IS
 * NOT TRUE TODAY. There are no customers, no pilots, no case studies and no
 * testimonials, because there are none of those things. `no-clients` is a
 * standing rule of this studio: what exists publicly is Pilots and Concepts,
 * and calling anything else a client is a lie.
 *
 * So the page does the one honest thing available to a product with no
 * customers, which is also the thing that actually opens a conversation with
 * an institution: describe the MOMENT their problem happens, in enough detail
 * that a reader who lives it recognises it, and then ask whether we have it
 * right. `unknown` on every row is not modesty — it is the question that turns
 * a page into a meeting.
 *
 * WHY THIS ONE PAGE IS NOT IN SEVEN LANGUAGES. The site is seven because its
 * readers are learners from everywhere. The reader here is a Swiss institution,
 * and Swiss institutions run in German — with English as the second language of
 * every HR department in Zurich. Seven machine-checked translations of a sales
 * argument nobody has reviewed would be six liabilities. The chrome around it
 * stays localised, exactly as the data room does.
 */

import { SITUATIONS } from "../situations/active.ts";
import type { StatusFigure } from "../domain/situations/module.ts";

/** The care scenes, counted from the pack: the offer names the figure the product has. */
const CARE = SITUATIONS.find((pack) => pack.id === "care")?.situations ?? [];
const CARE_LINES = CARE.reduce((sum, scene) => sum + scene.phrases.length, 0);

export type SectorId =
  | "care"
  | "hospitals"
  | "schools"
  | "languageSchools"
  | "relocation"
  | "employers";

export type Copy = { de: string; en: string };

export type Sector = {
  id: SectorId;
  name: Copy;
  /**
   * The specific moment the problem happens.
   *
   * A scene, not a benefit. "Improve communication" is what every vendor says
   * and describes nothing; a reader who has stood in the room recognises the
   * room. This is the only field that has to be vivid, and it is the one that
   * decides whether the rest gets read.
   */
  moment: Copy;
  /** What it costs them — the reason it is a budget line and not a wish. */
  stake: Copy;
  /** What Heidi actually does about it today. Present tense, no roadmap. */
  offer: Copy;
  /**
   * What we would have to learn from them before promising anything.
   *
   * Every row has one, and they are real questions rather than rhetorical
   * ones. A product with no customers that writes as though it has them is
   * making the single most expensive mistake available to it.
   */
  unknown: Copy;
  /** A verifiable fact, where one exists. Not every sector has one. */
  fact?: { text: Copy; source: string };
  /**
   * A screen recording of the real app doing this sector's work, where one
   * exists: a file in `public/videos`, recorded from the live site with a
   * script, never staged. `caption` says when and how it was made.
   */
  video?: { src: string; poster: string; caption: Copy };
  /**
   * A page on this site where the offer above can be READ before anybody
   * talks to us. A route segment below the locale, or absent.
   *
   * WHY IT EXISTS. This file's own rule is that nothing is claimed that is not
   * true today, and the `care` row broke it for months: it said Heidi
   * "practises the sentences that are actually said on your ward" when the
   * product held forty-eight words, none of which was said on a ward. The
   * claim was not corrected by softening the sentence — it was corrected by
   * building the thing and pointing at it.
   *
   * So a row with proof links to it, and a row without one simply has no link.
   * That asymmetry is the most useful thing on the page: a reader can see
   * exactly which of the six we have built for and which are still a
   * description of their problem.
   */
  proof?: { segment: string; label: Copy };
  /**
   * The situations of the pack this sector's people meet, as scene ids. The
   * sector page lists them, each a link; a test checks every id exists, so a
   * renamed scene cannot leave a dead row on a page that sells.
   */
  scenes: readonly string[];
  /**
   * The same sector's situations in the OTHER open courses, by course id. A
   * course has its own scenes with their own ids, so they are named, not
   * guessed; `sector-courses.test.ts` holds every id to its course.
   */
  courseScenes: Readonly<Record<string, readonly string[]>>;
  /**
   * What a pilot looks like for THIS sector: small, free, a few weeks, and a
   * question we answer together at the end. An offer, never a claim.
   */
  pilot: Copy;
};

export const SECTORS: readonly Sector[] = [
  {
    id: "care",
    name: { de: "Alters- und Pflegeheime", en: "Care and nursing homes" },
    moment: {
      de: "Eine Bewohnerin mit Demenz verliert ihre Zweitsprachen zuerst. Am Ende bleibt das Züridütsch ihrer Kindheit. Die Pflegefachfrau im Spätdienst ist vor zwei Jahren aus Lissabon gekommen und hat Hochdeutsch gelernt — nicht dieses.",
      en: "A resident with dementia loses her second languages first. What is left is the Zurich German of her childhood. The carer on the late shift arrived from Lisbon two years ago and learned Standard German — not that.",
    },
    stake: {
      de: "Das ist keine Komfortfrage. Wer nicht verstanden wird, wird falsch eingeschätzt: Schmerz wird zu Unruhe, ein Wunsch wird zu Widerstand.",
      en: "This is not a comfort question. Somebody who is not understood is misread: pain becomes agitation, a request becomes resistance.",
    },
    /**
     * REWRITTEN THE DAY THE CONTENT EXISTED, and the old sentence is worth
     * recording: "sie übt genau die Sätze, die auf Ihrer Abteilung wirklich
     * fallen" — practises the sentences actually said on your ward. That was
     * false in two ways at once. There were no ward sentences in the product
     * at all, and even now that there are several hundred, they are lines
     * we WROTE for scenes of a shift, checked by the dialect gate, not lines anybody
     * recorded on your corridor.
     *
     * What replaces it says what is there, names the number, and sends the
     * reader to read it. A Heimleitung can judge the content herself in two
     * minutes, which is a better argument than any sentence here could be.
     */
    offer: {
      de: `Ihre Leute üben die Gespräche einer Schicht, bevor sie sie führen: ${CARE.length} Situationen aus dem Heimalltag, von der Übergabe über die Medikamentenrunde bis zum Rundgang in der Nacht, mit ${CARE_LINES} Sätzen, maschinell auf Zürcher Formen geprüft. Ihre eigenen Leute können sie gegenlesen. Lesen Sie sie, bevor Sie mit uns reden.`,
      en: `Your people practise the conversations of a shift before they have them: ${CARE.length} situations from a care home, from the handover through the medication round to the round at night, with ${CARE_LINES} lines, machine-checked for Zurich forms. Your own people can check them. Read them before you talk to us.`,
    },
    proof: {
      segment: "situations",
      label: { de: "Die Pflege-Szenen ansehen", en: "Read the care scenes" },
    },
    unknown: {
      de: "Wir wissen nicht, ob Ihr Personal in diesem Moment ein Handy in der Hand haben darf. Das entscheidet alles am Ablauf.",
      en: "We do not know whether your staff may hold a phone at that moment. That decides everything about how this would work.",
    },
    // Every care scene of the pack, as it grows: a new one appears here by itself.
    scenes: CARE.map((scene) => scene.id),
    video: {
      src: "/videos/care-shift.mp4",
      poster: "/videos/care-shift.jpg",
      caption: {
        de: "Aufgenommen am 1. Dezember 2026 in Heidi, auf einem Handy-Bildschirm, 1,5-fach beschleunigt, ohne Ton: die Übergabe üben, dann eine Nachricht einer Kollegin in den Chat einfügen und verstehen.",
        en: "Recorded on 1 December 2026 in Heidi, on a phone-sized screen, sped up 1.5 times, no sound: practising the handover, then pasting a colleague's message into the chat and understanding it.",
      },
    },
    courseScenes: { "de-ch": ["handover", "morning-care", "pain", "relative-phone"], "fr-ch": ["handover", "morning-care", "pain", "relative-phone"] },
    pilot: {
      de: "Vier Wochen, eine Station oder ein Team, zehn bis fünfzehn Mitarbeitende, kostenlos. Ihre Leute treten über einen Link bei und machen am Anfang und am Ende dieselbe kurze Prüfung: zehn Fragen zu den Pflege-Situationen. Wer bei Ihnen Zürichdeutsch spricht, liest die Sätze gegen, und wir korrigieren, was nicht stimmt. Am Ende sehen Sie das Ergebnis vorher und nachher als Durchschnitt, nie die Antworten einer einzelnen Person, und wir fragen gemeinsam, ob es im Alltag geholfen hat.",
      en: "Four weeks, one ward or team, ten to fifteen staff, free. Your people join by a link and take the same short check at the start and at the end: ten questions on the care situations. Whoever on your team speaks Zurich German checks the lines, and we correct what is wrong. At the end you see the result before and after as an average, never one person's answers, and we ask together whether it helped on the floor.",
    },
  },
  {
    id: "hospitals",
    name: { de: "Spitäler und Notaufnahmen", en: "Hospitals and emergency care" },
    moment: {
      de: "Bei der Triage antwortet eine Patientin auf die Schmerzfrage — im Dialekt, weil Schmerz keine Fremdsprache spricht. Der Assistenzarzt hat in Heidelberg studiert.",
      en: "At triage a patient answers the question about her pain — in dialect, because pain does not speak a second language. The junior doctor trained in Heidelberg.",
    },
    stake: {
      de: "Ein Missverständnis in der Anamnese kann medizinisch zählen. Es ist kein Servicethema.",
      en: "A misunderstanding in a patient history can matter medically. It is not a service issue.",
    },
    offer: {
      de: "Verstehen zuerst: was gesagt wurde, sofort und nachlesbar. Kein Ersatz für professionelles Dolmetschen: der Moment davor.",
      en: "Understanding first: what was said, immediately and re-readable. Not a substitute for professional interpreting: the moment before it.",
    },
    unknown: {
      de: "Ob so etwas in Ihrem Setting überhaupt zulässig ist, bevor es nützlich wäre. Das ist Ihre Frage, nicht unsere.",
      en: "Whether this is permissible in your setting at all, before it could be useful. That is your question, not ours.",
    },
    // Its own four first (`gsw-zh-hospital.ts`), then what it shares with care and everyday life.
    scenes: ["emergency", "admission", "discharge", "shift-colleagues", "pain", "pain-detail", "doctor-rounds", "medication-round", "relative-phone", "pharmacy"],
    courseScenes: { "de-ch": ["emergency", "admission", "discharge", "shift-colleagues", "pain", "handover", "relative-phone"], "fr-ch": ["emergency", "admission", "discharge", "shift-colleagues", "pain", "handover", "relative-phone"] },
    pilot: {
      de: "Vier Wochen mit einem Team, das freiwillig mitmacht, kostenlos. Zuerst nur zum Üben, ausserhalb des Patientenkontakts, bis geklärt ist, was in Ihrem Setting zulässig ist. Dann fragen wir, welche Momente auf der Station fehlen.",
      en: "Four weeks with a team that volunteers, free. Practice only at first, away from patient contact, until it is clear what is permissible in your setting. Then we ask which moments on the ward are missing.",
    },
  },
  {
    id: "schools",
    name: { de: "Schulen und Kindergärten", en: "Schools and kindergartens" },
    moment: {
      de: "Der Kindergarten im Kanton Zürich wird auf Mundart geführt — so hat es die Stimmbevölkerung 2011 beschlossen. Am Elternabend merken die Eltern, dass sie nicht der Sprache ihres Kindes folgen können, sondern der ihres Lehrplans.",
      en: "Kindergarten in the canton of Zurich is conducted in dialect — the electorate decided that in 2011. At the parents' evening the parents discover they cannot follow their own child's school language.",
    },
    stake: {
      de: "Eltern, die den Elternabend nicht verstehen, erscheinen als Eltern, die sich nicht interessieren. Das ist derselbe Irrtum wie in der Pflege, nur mit anderen Folgen.",
      en: "Parents who cannot follow the parents' evening look like parents who are not interested. That is the same misreading as in care, with different consequences.",
    },
    offer: {
      de: "Mundart verstehen für Eltern — und für neu zugezogene Lehrpersonen, die in derselben Lage sind und es seltener sagen.",
      en: "Dialect comprehension for parents — and for newly arrived teachers, who are in the same position and say so less often.",
    },
    unknown: {
      de: "Ob so etwas von der Schule kommen sollte oder von der Gemeinde. Wir vermuten Letzteres und haben es nie geprüft.",
      en: "Whether this should come from the school or from the municipality. We suspect the latter and have never checked.",
    },
    fact: {
      text: {
        de: "2011 nahm die Zürcher Stimmbevölkerung die Initiative «JA zur Mundart im Kindergarten» mit rund 54 Prozent an; seit August 2012 ist Mundart dort grundsätzlich Unterrichtssprache.",
        en: "In 2011 Zurich voters passed the initiative «YES to dialect in kindergarten» with about 54 per cent; since August 2012 dialect has been the kindergarten language of instruction.",
      },
      source: "https://www.zh.ch/de/news-uebersicht/medienmitteilungen/2011/11/311_unterrichtssprache.html",
    },
    // Its own four first (`gsw-zh-school.ts`), then what it shares with everyday life.
    scenes: ["kindergarten-pickup", "parents-evening", "sick-call", "playground", "school-parents", "appointment", "municipality"],
    courseScenes: { "de-ch": ["kindergarten-pickup", "parents-evening", "sick-call", "playground", "parent-teacher-talk", "appointment-email"], "fr-ch": ["kindergarten-pickup", "parents-evening", "sick-call", "playground", "school-parents", "appointment"] },
    pilot: {
      de: "Ein Elternabend als Probe, kostenlos: Die Eltern bekommen eine Woche vorher den Link zur Situation «Elternabend». Danach fragen wir sie und Sie, was sie verstanden haben und was gefehlt hat.",
      en: "One parents' evening as a trial, free: parents get the link to the parents' evening situation a week before. Afterwards we ask them and you what they understood and what was missing.",
    },
  },
  {
    id: "languageSchools",
    name: { de: "Sprachschulen", en: "Language schools" },
    moment: {
      de: "Ihre Kursteilnehmerin besteht B2 und versteht am Mittagstisch trotzdem nichts. Sie glaubt, das liege an ihr.",
      en: "Your student passes B2 and still understands nothing at the lunch table. She concludes it is her fault.",
    },
    stake: {
      de: "Es liegt nicht an ihr und nicht an Ihrem Unterricht — sie hat die andere Sprache gelernt. Aber erklärt hat es ihr niemand, und der Frust landet bei Ihnen.",
      en: "It is not her fault and not your teaching — she learned the other language. But nobody told her that, and the disappointment lands with you.",
    },
    offer: {
      de: "Der Dialektteil, den kein Hochdeutsch-Lehrmittel abdeckt, als Ergänzung zu Ihrem Unterricht statt als Konkurrenz.",
      en: "The dialect half no Standard German course covers, as a complement to your teaching rather than a competitor.",
    },
    unknown: {
      de: "Ob Sie so etwas lieber weiterverkaufen oder empfehlen. Das ändert das ganze Modell.",
      en: "Whether you would rather resell this or recommend it. That changes the entire model.",
    },
    scenes: ["small-talk", "at-work", "indirect-no", "restaurant", "tram", "shopping", "apero"],
    courseScenes: { "de-ch": ["new-neighbours", "supermarket", "train-counter", "registration-office", "first-workday", "job-interview"], "fr-ch": ["neighbours", "shopping", "tram", "restaurant", "bakery", "at-work"], en: ["small-talk", "asking-the-way", "restaurant", "hotel", "airport", "at-work"] },
    pilot: {
      de: "Eine Klasse probiert Heidi vier Wochen neben Ihrem Kurs, kostenlos. Danach entscheiden Sie, ob Sie es empfehlen, anbieten oder lassen, und wir wissen, was Ihren Leuten gefehlt hat.",
      en: "One class tries Heidi for four weeks alongside your course, free. Afterwards you decide whether to recommend it, offer it or leave it, and we learn what your students were missing.",
    },
  },
  {
    id: "relocation",
    /**
     * NOT A REMOVAL COMPANY, and the old name said otherwise.
     *
     * «Relocation-Firmen» was read as Zügelfirmen — the people who carry the
     * boxes. The reader meant here is the opposite end of that trade: the
     * agencies and in-house mobility teams who move a consultant neurologist
     * from Heidelberg to a Zurich hospital and handle the permit, the school
     * place, the residence registration and the first six weeks.
     *
     * The name now says which profession arrives, because that is the detail
     * that makes the right reader recognise themselves in one line — and
     * because a page that has to be explained has already lost them.
     */
    name: {
      de: "Relocation-Dienste für Fachkräfte",
      en: "Relocation services for professionals",
    },
    moment: {
      de: "Sie holen eine Oberärztin aus Heidelberg an ein Zürcher Spital: Bewilligung, Anmeldung, Schulplatz, Versicherung. Alles läuft. Was als Erstes bricht, ist die Visite auf der Abteilung — und das Gespräch mit der Hauswartin am Abend.",
      en: "You bring a consultant from Heidelberg to a Zurich hospital: permit, registration, a school place, insurance. All of it runs. The first thing that breaks is the ward round — and the conversation with the caretaker that evening.",
    },
    stake: {
      de: "Ihr Leistungskatalog endet genau dort, wo das eigentliche Problem beginnt — und Sie haben den Menschen im Moment der höchsten Aufmerksamkeit. Wer nach acht Wochen wieder geht, geht selten wegen der Wohnung.",
      en: "Your service catalogue ends exactly where the real problem starts — and you have the person at the moment of highest attention. Somebody who leaves after eight weeks rarely leaves over the flat.",
    },
    offer: {
      de: "Etwas, das Sie am ersten Tag mitgeben können und das in Woche drei noch benutzt wird. Kein Kurstermin, den eine Assistenzärztin im Schichtbetrieb ohnehin absagt — sondern eine echte Nachricht, erklärt, auf dem Handy, in Sekunden.",
      en: "Something you can hand over on day one that is still in use in week three. Not a course slot a junior doctor on shifts will cancel anyway — a real message, explained, on a phone, in seconds.",
    },
    unknown: {
      de: "Was Sie heute stattdessen mitgeben, und ob Sprache bei Ihnen überhaupt im Mandat steht oder beim Arbeitgeber liegt. Wenn das heute funktioniert, ist diese Seite falsch.",
      en: "What you hand over instead today — and whether language is in your mandate at all or sits with the employer. If that works today, this page is wrong.",
    },
    // Its own four first (`gsw-zh-moving.ts`), then what it shares with everyday life.
    scenes: ["apartment-viewing", "apartment-handover", "health-insurance", "new-doctor", "municipality", "neighbours", "laundry-room", "bank", "tram"],
    courseScenes: { "de-ch": ["registration-office", "flat-viewing", "apartment-handover", "health-insurance", "repair", "new-doctor", "landlord-letter", "bank-account", "insurer-letter", "new-neighbours"], "fr-ch": ["municipality", "apartment-viewing", "apartment-handover", "health-insurance", "repair", "new-doctor", "neighbours", "laundry-room"] },
    pilot: {
      de: "Die nächsten fünf Fachkräfte, die Sie begleiten, bekommen Heidi am ersten Tag, kostenlos. Nach drei Wochen fragen wir sie, ob sie es noch benutzen und wofür.",
      en: "The next five professionals you place get Heidi on day one, free. After three weeks we ask them whether they still use it, and for what.",
    },
  },
  {
    id: "employers",
    name: { de: "Arbeitgeber mit internationalen Teams", en: "Employers with international teams" },
    moment: {
      de: "Die Sitzung läuft auf Englisch. Sobald sie informell wird, kippt sie in den Dialekt — und informell ist der Moment, in dem entschieden wird.",
      en: "The meeting runs in English. The moment it turns informal it switches to dialect — and informal is when things get decided.",
    },
    stake: {
      de: "Wer den Teil nicht hört, sitzt dabei und ist nicht dabei. Das ist eine Frage von Beförderung und Verbleib, nicht von Wohlbefinden.",
      en: "Somebody who cannot follow that part is present without taking part. That is a question of promotion and retention, not of wellbeing.",
    },
    offer: {
      de: "Verstehen, ohne dass der Raum auf Hochdeutsch wechseln muss. Genau diese Rücksicht nimmt Ihre Leute sonst aus dem Gespräch. Dieselben Büro-Situationen gibt es auch auf Hochdeutsch, Französisch und Englisch.",
      en: "Understanding without the room having to switch to Standard German — the courtesy that otherwise takes your people out of the conversation. The same office situations are there in Standard German, French and English too.",
    },
    unknown: {
      de: "Ob das HR kauft oder ein Team. Wir haben beides noch nie gefragt.",
      en: "Whether HR buys this or a team does. We have never asked either.",
    },
    // Its own four first (`gsw-zh-work.ts`), then what it shares with everyday life.
    scenes: ["team-meeting", "coffee-break", "office-phone", "review-talk", "at-work", "small-talk", "apero", "indirect-no", "restaurant"],
    courseScenes: { "de-ch": ["team-meeting", "coffee-break", "office-phone", "review-talk", "first-workday", "email-to-manager", "job-interview"], "fr-ch": ["team-meeting", "coffee-break", "office-phone", "review-talk", "at-work"], en: ["team-meeting", "video-call", "coffee-break", "office-phone", "review-talk", "at-work", "job-interview"] },
    pilot: {
      de: "Ein Team, vier Wochen, kostenlos. Danach fragen wir die Leute, ob sie vom informellen Teil mehr mitbekommen, und Sie, ob es sich im Team bemerkbar macht.",
      en: "One team, four weeks, free. Afterwards we ask your people whether they follow more of the informal part, and you whether the team notices.",
    },
  },
];

/** The two languages this page is written in. See the header for why. */
export type SectorLocale = "de" | "en";

/**
 * Which of the two to show a reader.
 *
 * German for the German-speaking locales including the dialect one, English for
 * everyone else — a French-speaking reader in Zurich is far likelier to want
 * the English sales argument than a machine-translated French one.
 */
export function sectorLocale(locale: string): SectorLocale {
  return locale === "de" || locale === "gsw" ? "de" : "en";
}

/**
 * What this page must never say, kept as data so a test can enforce it.
 *
 * Sales copy is where "nothing untrue" is hardest to hold — every one of these
 * is a phrase that would write itself into a B2B page and every one would be
 * false today.
 */
/**
 * What actually happens if somebody writes, in the order it happens.
 *
 * THE PAGE'S REAL DEFECT WAS NOT LENGTH. It described six problems well and
 * then offered one mail link at the bottom of all six — which asks a reader to
 * commit to an unknown process at an unknown price by composing an email from
 * nothing. "Not helpful or actionable" was the verdict, and the second half
 * was the sharper one.
 *
 * Somebody deciding whether to start a conversation is really asking three
 * things: what do I have to do, what does it cost me, and what do I get. A
 * product with no customers can still answer all three honestly. So these say
 * exactly what the next three steps are, including that the first two are free
 * and that nobody signs anything.
 *
 * IN `Copy`, GERMAN AND ENGLISH ONLY, for the same reason as the sectors: the
 * reader is a Swiss institution, and seven machine-checked translations of an
 * unreviewed commitment would be six liabilities. See `sectorLocale`.
 *
 * NOTHING HERE IS A CLAIM ABOUT THE PAST. Every line describes what we would
 * do, which is the only tense available to a product in this position, and
 * `FORBIDDEN_CLAIMS` applies to every word of it.
 */
export const HOW_IT_STARTS: readonly { step: Copy; detail: Copy }[] = [
  {
    step: { de: "Sie schreiben, wir antworten mit Fragen", en: "You write, we answer with questions" },
    detail: {
      de: "Kein Verkaufsgespräch. Wir wollen wissen, wo genau dieser Moment passiert, wer dabei ein Handy in der Hand haben darf und was heute stattdessen getan wird.",
      en: "Not a sales call. We want to know where exactly that moment happens, who is allowed to hold a phone during it, and what is done instead today.",
    },
  },
  {
    step: { de: "Sie bekommen einen Zugang, Ihre Leute einen Link", en: "You get an account, your people a link" },
    detail: {
      de: "Eine Seite für Sie, mit Plätzen, Teams und Teilnahme, und ein Beitrittslink für Ihre Leute: auf dem eigenen Handy, im Browser, ohne Firmen-E-Mail. Vier Wochen, kostenlos, bevor irgendjemand über Geld redet.",
      en: "A page for you, with seats, teams and who takes part, and a join link for your people: on their own phone, in the browser, no work email needed. Four weeks, free, before anybody talks about money.",
    },
  },
  {
    step: { de: "Wir bauen Ihre Szenen — oder sagen ab", en: "We build your scenes — or say no" },
    detail: {
      de: "Wenn es taugt, schreiben wir die Sätze für Ihren Betrieb, geprüft auf Zürcher Formen wie alle anderen, und Ihr Team übt sie wie jede andere Situation. Sie stehen dann allen Lernenden offen; Namen und Vertrauliches kommen nicht hinein. Wenn nicht, sagen wir das. Preise stehen hier keine, weil wir noch nie einen verlangt haben — eine erfundene Zahl wäre schlechter als gar keine.",
      en: "If it holds up, we write the lines for your setting, checked for Zurich forms like every other, and your team practises them like any other situation. They are then open to every learner; no names and nothing confidential go into them. If it does not, we say so. There are no prices here because we have never charged one — an invented number would be worse than none.",
    },
  },
];

/**
 * What Heidi is NOT for, said on the page that addresses care homes and
 * hospitals.
 *
 * The page describes a ward round and a handover, and invites a manager to
 * let staff "work with it for a week". Read together that suggests Heidi sits
 * next to the bed. It does not, and its data handling could not carry it
 * there: every chat message is answered by a company in the United States,
 * each under that company's own terms
 * (`privacy.ts`, the privacy page). So the page says where the line is, in
 * the same place it makes the offer.
 */
export const DATA_BOUNDARY: { title: Copy; body: Copy; link: Copy } = {
  title: { de: "Wofür Heidi nicht da ist", en: "What Heidi is not for" },
  body: {
    de: "Heidi ist zum Üben da und zum Verstehen, abseits von Bewohnerinnen, Bewohnern, Patientinnen und Patienten. Sie ist kein Werkzeug für die Pflege oder die Behandlung, übersetzt keine Gespräche am Bett und ersetzt keine Dolmetscherin. Geben Sie keine Namen, keine Gesundheitsangaben und nichts ein, womit sich eine Person erkennen lässt: Die Antworten im Chat kommen von Unternehmen in den USA, die sie nach ihren eigenen Nutzungsbedingungen bearbeiten.",
    en: "Heidi is for practising and for understanding, away from residents and patients. It is not a tool for care or treatment, does not interpret conversations at the bedside and does not replace an interpreter. Do not enter names, health details or anything that identifies a person: chat answers come from companies in the United States, which process them under their own terms of service.",
  },
  link: { de: "Was mit Ihren Worten geschieht", en: "What happens to your words" },
};

export const FORBIDDEN_CLAIMS: readonly string[] = [
  "our customers",
  "unsere Kunden",
  "case study",
  "Fallstudie",
  "trusted by",
  "vertrauen auf",
  "proven",
  "bewährt",
  "clients",
  "Referenzen",
];

/**
 * The words of a sector page (`/organisations/<sector>`), in the two
 * languages the sector argument is written in. Here and not in the seven
 * dictionaries for the reason at the top of this file.
 */
/**
 * What a home's director asks before saying yes, answered where they read it.
 * Every answer is a fact held elsewhere in the code, cited beside it, so the
 * page cannot promise more than the product does:
 *
 * - hosting: `HOSTING` in privacy.ts (read from the machine: Hetzner fsn1);
 * - the chat's vendors and where they are: `VENDOR_PLACES`;
 * - what a manager sees: the team share (`groups.shareBody`): situations,
 *   never sentences or mistakes, and only after the person turns it on;
 * - time: «Etwa fünf Minuten» for a team's first situation (`groups.startLead`);
 * - who: the Impressum (bitbaum, not a registered company, source open);
 * - price: none is set, so none is shown; the pilot is free (every `pilot`).
 */
export const DECISION_FAQ: readonly { q: Copy; a: Copy }[] = [
  {
    q: { de: "Was kostet es?", en: "What does it cost?" },
    a: {
      de: "Der Pilot kostet nichts. Danach vereinbaren wir den Preis pro Platz direkt mit Ihnen. Wer geht, gibt seinen Platz frei, und eine neue Person tritt über denselben Link bei. Einen Listenpreis nennen wir erst, wenn ihn jemand bezahlt hat.",
      en: "The pilot costs nothing. After it we agree a price per seat with you directly. Whoever leaves frees their seat, and a new person joins by the same link. We will publish a list price once someone has paid it.",
    },
  },
  {
    q: { de: "Welche Sprachen gibt es?", en: "Which languages are there?" },
    a: {
      de: "Welche heute offen sind und was jede für Ihren Bereich enthält, steht auf der Seite Ihres Bereichs. Sie können Ihrem Team mehrere geben: zum Beispiel zuerst Hochdeutsch und danach Zürichdeutsch. Jede Person lernt in ihrem eigenen Tempo.",
      en: "Your sector's page lists the ones open today and what each holds for your sector. You can give your team more than one: Standard German first and Zurich German after it, for example. Each person learns at their own pace.",
    },
  },
  {
    q: { de: "Wie viel Zeit braucht es?", en: "How much time does it take?" },
    a: {
      de: "Eine Situation dauert etwa fünf Minuten, auf dem eigenen Handy, im Browser, ohne App aus einem Store. Wann und wie oft, entscheiden Ihre Leute; es gibt keinen Kurstermin, den eine Schicht verschieben müsste.",
      en: "One situation takes about five minutes, on their own phone, in the browser, with no app to install. When and how often is up to your people; there is no class a shift has to move for.",
    },
  },
  {
    q: { de: "Was sehe ich als Leitung?", en: "What do I see as a manager?" },
    a: {
      de: "Wer beigetreten ist und wer die Prüfung vorher und nachher gemacht hat. Ergebnisse nur als Durchschnitt, erst ab drei Personen. Wie weit jemand in den Situationen ist, nur wenn die Person es selbst freigibt, und nie, welche Sätze sie geübt oder was sie falsch gemacht hat. Wer eine Situation beherrscht, bekommt einen Nachweis, den Sie über einen Link prüfen können.",
      en: "Who has joined and who has taken the check before and after. Results only as an average, and only from three people. How far someone has got in the situations only once they choose to show it, and never which lines they practised or what they got wrong. Whoever masters a situation gets a certificate you can check by its link.",
    },
  },
  {
    q: { de: "Wo liegen die Daten?", en: "Where is the data?" },
    a: {
      de: "Unser Server steht bei Hetzner in Falkenstein, in Deutschland — nicht in der Schweiz. Was jemand in den Chat schreibt, beantworten Anbieter in den USA nach ihren eigenen Nutzungsbedingungen. Deshalb gehören keine Namen und keine Gesundheitsangaben hinein; geübt wird mit unseren Sätzen, nicht mit Ihren Fällen.",
      en: "Our server is at Hetzner in Falkenstein, Germany — not in Switzerland. What someone types into the chat is answered by vendors in the US under their own terms of service. So no names and no health details go in; practice uses our lines, not your cases.",
    },
  },
  {
    q: { de: "Wer steht dahinter?", en: "Who is behind it?" },
    a: {
      de: "Heidi ist ein Projekt von bitbaum, kein eingetragenes Unternehmen. Der Quelltext ist offen, jede Änderung ist öffentlich nachlesbar, und auf Ihre Anfrage antwortet ein Mensch, nicht ein Verkaufsteam.",
      en: "Heidi is a project of bitbaum, not a registered company. The source is open, every change can be read in public, and a person answers your request, not a sales team.",
    },
  },
  {
    q: { de: "Und wenn es nichts bringt?", en: "And if it does not help?" },
    a: {
      de: "Dann sagen wir das am Ende des Piloten, und Sie haben nichts bezahlt. Wir fragen Ihre Leute, ob es im Alltag geholfen hat, und zeigen Ihnen die Antworten.",
      en: "Then we say so at the end of the pilot, and you have paid nothing. We ask your people whether it helped at work and show you the answers.",
    },
  },
];

export const SECTOR_PAGE = {
  // The languages this sector can train in, each with what it has (`domain/orgs/sector-courses.ts`).
  coursesTitle: { de: "In welcher Sprache?", en: "In which language?" },
  coursesLead: {
    de: "Sie wählen, was Ihr Team braucht, auch mehrere. Öffnen Sie eine Situation und urteilen Sie selbst.",
    en: "You choose what your team needs, and it can be more than one. Open a situation and judge for yourself.",
  },
  courseSibling: { de: "Für Leute, die schon Deutsch können und die Mundart verstehen wollen.", en: "For people who already have German and want to follow the dialect." },
  courseZero: { de: "Von Anfang an, ohne Vorkenntnisse.", en: "From the very beginning, no knowledge needed." },
  // The languages are read from the course (`course/explained.ts`), never typed here.
  courseExplained: { de: "Erklärt auf {languages}.", en: "Explained in {languages}." },
  courseCheck: { de: "Test vorher und nachher", en: "check before and after" },
  videoTitle: { de: "So sieht es auf dem Handy aus", en: "What it looks like on a phone" },
  decisionTitle: { de: "Was eine Leitung wissen will", en: "What a manager wants to know" },
  back: { de: "Alle Bereiche", en: "All sectors" },
  // The module (`domain/situations/module.ts`): what the people learn, and how far it has come.
  moduleTitle: { de: "Das Modul", en: "The module" },
  // The hub (`/organisations`): the choice first, then how an organisation works with Heidi.
  chooseTitle: { de: "Welcher Bereich ist Ihrer?", en: "Which sector is yours?" },
  chooseLead: {
    de: "Jeder Bereich hat sein Modul: die Situationen, die Ihre Leute treffen, die Sätze, die sie hören, und die Wörter darin.",
    en: "Each sector has its module: the situations your people meet, the lines they hear, and the words in them.",
  },
  howTitle: { de: "So arbeiten Sie mit Heidi", en: "How you work with Heidi" },
  glanceOwn: { de: "Eigenes Modul", en: "Own module" },
  glanceShared: { de: "Mit Alltagssituationen", en: "With everyday situations" },
  moduleLead: {
    de: "Was Ihre Leute lernen: die Situationen, die Sätze, die sie hören, und die Wörter darin. Jeder Satz geht denselben Weg: geschrieben, von Menschen gelesen, die Zürichdeutsch sprechen, und dann von einer echten Stimme aufgenommen.",
    en: "What your people learn: the situations, the lines they will hear, and the words in them. Every line goes the same way: written, read by people who speak Zurich German, then recorded by a real voice.",
  },
  statusSituations: { de: "Situationen", en: "Situations" },
  statusOwn: { de: "eigens für diesen Bereich", en: "written for this sector" },
  /** In place of two equal figures, when every situation is the sector's own (`statusFigures`). */
  statusAllOwn: { de: "Situationen, alle eigens für diesen Bereich", en: "Situations, all written for this sector" },
  statusLines: { de: "Sätze", en: "Lines" },
  statusReviewed: { de: "von Muttersprachlern gelesen", en: "read by native speakers" },
  statusRecorded: { de: "von echten Stimmen aufgenommen", en: "recorded by real voices" },
  statusWords: { de: "Wörter darin", en: "words in them" },
  /**
   * In place of two zeros. «0 von Muttersprachlern gelesen» as a big number
   * was the first hard figure a Heimleitung read, and it read as a verdict.
   * It is a step not yet taken, and the pilot is where it is taken, so the
   * page says that, in words, with the truth intact.
   */
  pilotBrings: {
    de: "Noch nicht gegengelesen und noch nicht aufgenommen. Das ist der erste Schritt eines Piloten: Wer bei Ihnen Zürichdeutsch spricht, liest die Sätze gegen, wir korrigieren, was nicht stimmt, und erst danach nehmen echte Stimmen sie auf — keine Maschine.",
    en: "Not yet read by native speakers and not yet recorded. That is the first step of a pilot: whoever speaks Zurich German at your place reads the lines, we correct what is wrong, and only then do real voices record them — not a machine.",
  },
  /** Some of the module is the sector's own, the rest from other areas: both counted (`{own}`, `{rest}`). */
  ownNext: {
    de: "{own} davon sind für diesen Bereich geschrieben; die anderen {rest} stammen aus anderen Bereichen und kommen bei Ihnen auch vor.",
    en: "{own} of these were written for this sector; the other {rest} come from other areas and happen at your place too.",
  },
  /** None of the module is the sector's own yet. */
  ownNone: {
    de: "Die eigenen Situationen für diesen Bereich schreiben wir als Nächstes. Bis dahin üben Ihre Leute mit Situationen aus anderen Bereichen, die bei Ihnen auch vorkommen.",
    en: "This sector's own situations are what we write next. Until then your people practise with situations from other areas that happen at your place too.",
  },
  recordedNext: {
    de: "Aufnahmen kommen, sobald die Sätze gelesen sind: gesprochen von Menschen, die Zürichdeutsch sprechen, nicht von einer Maschine. Eine Zürichdeutsche Stimme, die wir verantworten könnten, gibt es heute nicht.",
    en: "Recordings come once the lines have been read: spoken by people who speak Zurich German, not by a machine. No Zurich German voice we could stand behind exists today.",
  },
  sampleTitle: { de: "Sätze, die Ihre Leute hören", en: "Lines your people will hear" },
  wordsTitle: { de: "Wörter daraus", en: "Words from them" },
  situationsTitle: { de: "Die Situationen, die Ihre Leute treffen", en: "The situations your people meet" },
  situationsLead: {
    de: "Jede ist ein Gespräch, Satz für Satz, mit dem Deutsch daneben, und jede lässt sich in ein paar Minuten auf dem Handy üben. Öffnen Sie eine und urteilen Sie selbst.",
    en: "Each is a conversation, line by line, with the German beside it, and each can be practised in a few minutes on a phone. Open one and judge for yourself.",
  },
  lines: { de: "Sätze", en: "lines" },
  tryChat: { de: "Oder fügen Sie eine echte Nachricht in den Chat ein", en: "Or paste a real message into the chat" },
  pilotTitle: { de: "So sieht ein Pilot aus", en: "What a pilot looks like" },
  formTitle: { de: "Pilot anfragen", en: "Ask for a pilot" },
  /** The low-commitment second door beside the first: see one situation before writing. */
  tryScene: { de: "Erst eine Situation ansehen", en: "Look at one situation first" },
  /** The terms in one line, under the call to action, so nobody scrolls to learn them. */
  terms: { de: "4 Wochen · kostenlos · ohne App aus einem Store", en: "4 weeks · free · no app to install" },
  more: { de: "Noch etwas, das wir wissen sollten?", en: "Anything else we should know?" },
  formLead: {
    de: "Wir melden uns innert zwei Arbeitstagen, mit Fragen statt mit einem Angebot.",
    en: "We reply within two working days, with questions rather than a quote.",
  },
  /** On the hub, where no sector page has chosen it: which room the pilot is for. */
  sector: { de: "Ihr Bereich", en: "Your sector" },
  name: { de: "Ihr Name", en: "Your name" },
  organisation: { de: "Organisation", en: "Organisation" },
  role: { de: "Ihre Rolle (freiwillig)", en: "Your role (optional)" },
  email: { de: "E-Mail", en: "Email" },
  people: { de: "Wie viele Leute ungefähr? (freiwillig)", en: "About how many people? (optional)" },
  message: { de: "Was sollen wir wissen? (freiwillig)", en: "Anything we should know? (optional)" },
  send: { de: "Pilot anfragen", en: "Ask for a pilot" },
  sending: { de: "Wird gesendet …", en: "Sending …" },
  sent: { de: "Danke. Wir melden uns bei Ihnen.", en: "Thank you. We will get back to you." },
  failed: {
    de: "Das hat nicht geklappt. Prüfen Sie die Felder oder schreiben Sie uns direkt:",
    en: "That did not go through. Check the fields or write to us directly:",
  },
  others: { de: "Andere Bereiche", en: "Other sectors" },
} satisfies Record<string, Copy>;

/** The words for each of a module's figures (`statusFigures`), so the sector page and the brief say them alike. */
export const FIGURE_LABEL = {
  situations: SECTOR_PAGE.statusSituations,
  allOwn: SECTOR_PAGE.statusAllOwn,
  own: SECTOR_PAGE.statusOwn,
  lines: SECTOR_PAGE.statusLines,
  reviewed: SECTOR_PAGE.statusReviewed,
  recorded: SECTOR_PAGE.statusRecorded,
} satisfies Record<StatusFigure["key"], Copy>;
