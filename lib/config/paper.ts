import type { SourceId } from "../research/sources.ts";
import type { SectorLocale } from "./sectors.ts";
import { INVENTORY } from "../domain/inventory/current.ts";
import { COURSES } from "../course/registry.ts";
import { courseData } from "../course/data.ts";
import { explainedIn } from "../course/explained.ts";
import { CHECK_SIZE } from "../domain/check/forms.ts";
import { EXAMS } from "../exams/exams.ts";
import { QUESTIONS } from "../exams/citizenship/questions.ts";
import { INDUSTRY_IDS } from "../situations/industries/names.ts";
import { MOMENTS } from "../situations/moments/index.ts";

/**
 * Counted from the packs, not typed: this page said "nineteen scenes" and
 * "2,482 practice questions" on 2026-11-28, when there were 37 and 4,006.
 */
const SCENE_COUNT = INVENTORY.situations.scenes;
const QUESTION_COUNT = INVENTORY.questions;
const WORD_COUNT = INVENTORY.vocabulary.words;
const TOPIC_COUNT = INVENTORY.grammar.topics;
// Counted from the registry, so «one active course» cannot outlive the day a course is added.
const COURSE_COUNT = COURSES.length;
const OPEN = COURSES.filter((course) => course.status !== "building");
const OPEN_COURSES = OPEN.length;
/** «Swiss French: … scenes, … grammar topics»: the open courses beside the first, each counted from its own pack. */
const otherCourses = (lang: "de" | "en") =>
  OPEN.slice(1)
    .map((course) => {
      const data = courseData(course.id);
      const scenes = data.situations.reduce((sum, pack) => sum + pack.situations.length, 0);
      const topics = data.display.grammar.length;
      return `${(course.names[lang] ?? course.names.en).name}: ${scenes} ${lang === "de" ? "Szenen" : "scenes"}, ${topics} ${lang === "de" ? "Grammatikthemen" : "grammar topics"}`;
    })
    .join("; ");
/** «Swiss French in English or German»: the languages each open course is explained in, read from the course. */
const explained = (lang: "de" | "en") => OPEN.map((course) => `${(course.names[lang] ?? course.names.en).name} ${lang === "de" ? "auf" : "in"} ${explainedIn(course.id, lang)}`).join("; ");

/**
 * The white paper: what Heidi does, how it is built, and how to check it.
 *
 * WHAT IT IS FOR. Four readers, one question in four accents — a researcher
 * (is the linguistics defensible), a procurement officer (what does it claim
 * and who is liable for the gap), a journalist (what is actually new), an
 * investor (is the discipline real). All four are asking: should I believe
 * this. `/method` answers "why these teaching choices", `/technology` answers
 * "what can machines do with this language", `/about` says who we are. None of
 * them answers why the SOFTWARE is shaped like this.
 *
 * REWRITTEN AFTER A FLAT REVIEW, and the note is here because the first
 * version was a specific and repeatable mistake: "very poorly written and has
 * too much stuff that kills customer confidence."
 *
 * It was accurate and it read as a confession. It opened by telling the reader
 * they were in a market for lemons — which casts the person you want as a
 * customer as a dupe, in the first sentence. Every section then led with a
 * limitation: the gate section opened on a model inventing a sound law, the
 * situations section on nobody having reviewed them. Six sections, each
 * beginning with what is wrong.
 *
 * THE FACTS DID NOT CHANGE. The order and the framing did, on one rule:
 * CAPABILITY FIRST, THEN ITS EDGE. Every section now states what the product
 * does, and then where that stops — which is the same information a reader can
 * act on, in the order a reader can act on it. A limitation stated after a
 * capability is a boundary; the same sentence first is an apology.
 *
 * That is not a licence to soften. `/organisations` still says there are no
 * customers, the situations pages say their lines are machine-checked, and
 * §8's register is enforced by the test suite. Confidence and honesty are not
 * in tension here — leading with the weakness was never more
 * honest, only less useful.
 *
 * WHY IT IS NOT A PDF. A snapshot drifts from the product the day it is
 * posted, and the whole claim is that this can be checked. Every section ends
 * in something a reader can open.
 *
 * GERMAN AND ENGLISH, like `sectors`, `investors` and `roadmap`: writing about
 * the project rather than interface copy, and seven machine-checked
 * translations of an argument nobody here can read back would be six
 * liabilities.
 */

export type PaperSection = {
  /** Stable id: a URL fragment, so a paragraph can be cited by link. */
  id: string;
  title: string;
  /** Short label for the table of contents — the title is too long for a rail. */
  short: string;
  /** The argument. Each string is a paragraph. */
  body: readonly string[];
  /** What a reader can open to check this section, rather than take it. */
  check?: readonly { label: string; segment: string }[];
  /** Ids from `lib/research/sources.ts`. Rendered as citations at the foot. */
  sources?: readonly SourceId[];
};

export type Paper = {
  title: string;
  lead: string;
  standfirst: string;
  sections: readonly PaperSection[];
};

const EN: Paper = {
  title: "How Heidi is built, and how to check it",
  standfirst:
    "A working document about the engineering. It lives on the site rather than as a PDF, because a snapshot drifts from the product the day it is posted — and every section here ends in something you can open.",
  lead: "Heidi teaches the languages people live and work in here: Zurich German for those who already speak German and still cannot follow the lunch table, and Swiss Standard German, Swiss French, Swiss Italian and English from the very beginning. This is how it works, and how to verify any of it.",
  sections: [
    {
      id: "what",
      short: "What it does",
      title: "Lessons, real messages and conversation",
      body: [
        "The same learner can follow a guided path, use chat for a real message, or rehearse a situation with a partner. The path puts what you are learning for ahead of what you find interesting, keeps to a lesson you chose yourself, and finishes a session you left before it starts a new one. Feedback in a conversation is never counted as something you have mastered.",
        "Paste something a Zurich speaker actually sent you. Heidi explains it — what was said, which words did the work, and why the sentence is shaped the way it is. Then it offers the words worth keeping, and brings them back later on a schedule built from the spacing research rather than from a marketing calendar.",
        `Around that sit the things a learner needs next: a grammar section of ${TOPIC_COUNT} topics, ${WORD_COUNT} words chosen because they block sentences rather than because they are common, ${SCENE_COUNT} scenes of what is actually said — at the Gemeinde, in the laundry room, at the doctor's and during a working shift — and ${QUESTION_COUNT} practice questions built from that same checked material and held to the same gate. Those are the figures for Zurich German. The younger courses are smaller and growing: ${otherCourses("en")}.`,
        "Authored course material supplies the exercise bank. Conversational responses and drafts are generated, and the variety checks can catch some errors. They do not establish that every generated claim is correct.",
      ],
      check: [
        { label: "Open the chat and paste something", segment: "chat" },
        { label: "The grammar, as forms with sources", segment: "grammar" },
      ],
    },
    {
      id: "hard",
      short: "Why it is hard",
      title: "Swiss German is not one language, and it is not written down",
      body: [
        "Swiss German is a family, not a language. The dialect of Zurich and the dialect of Valais differ enough that Swiss television subtitles one for the other. Teaching «Swiss German» in general is therefore teaching nothing in particular — so Heidi teaches one variety properly and says which one, everywhere, in the interface and in the data.",
        "It also has no settled orthography. There is no authority to be right against, which means a product cannot mark a learner's spelling wrong without inventing a standard — and it means dialect exists mostly as speech, so the written material a model could learn from is thin and largely research-licensed.",
        "Those two facts are why the market looks the way it does. Most voices sold as Swiss German are Swiss STANDARD German: the written standard read aloud with an accent. It is a different language from the one at the lunch table, and a learner buying it has been sold the thing they already understand. The economics of that are well described — a buyer who cannot judge quality before buying degrades the whole market — and it is the reason everything below exists.",
      ],
      check: [
        { label: "Every dialect area, and what each claim rests on", segment: "dialect" },
        { label: "What the field can do, with the numbers", segment: "technology" },
      ],
      sources: ["akerlof", "ferguson-1959"],
    },
    {
      id: "variety",
      short: "The variety is data",
      title: "Course records and variety packs",
      body: [
        "The course registry gives each course a permanent name and a language pack: its words, its grammar, its spelling and what speech technology can do for it. The exercises are built from situations written for that course, and the builder refuses a situation written for another language.",
        "That is what makes the product reviewable by the people qualified to review it. A native speaker can read the whole of what Heidi asserts about Zurich German in an afternoon and mark what is wrong, without reading a line of code. A linguist can check a rule against an atlas. Neither has to take our word for anything.",
        `${COURSE_COUNT} courses run on this engine, from Zurich German to Romansh, and ${OPEN_COURSES} of them can be learned here today. What is not open yet is written and opens next. Progress is kept per course, on the device and on the server, and a learner chooses between the open courses. The meanings are files of their own beside a course, so a course can be explained in more languages without being written again: ${explained("en")}. A Ukrainian test pack exercises the same question builder from a language outside Switzerland.`,
      ],
      check: [{ label: `The ${TOPIC_COUNT} grammar topics`, segment: "grammar" }],
    },
    {
      id: "content",
      short: "Situations and exams",
      title: "One situation, described once, spoken in every course",
      body: [
        `A job interview is the same event in every language: who sits there, what you want from it, what can go wrong. That is written once. A course adds only what is said, and a meaning file says it in the reader's language. ${MOMENTS.length} such situations exist today, and a course that has not written one yet simply does not show it, so nobody meets a page half in another language.`,
        `Work is sorted the same way. ${INDUSTRY_IDS.length} industries, from banking to the building site, are a record each: their situations, a learning path, and the page an employer reads. The next industry, language or country is content to write and not a program to change.`,
        "No list of industries covers the job somebody really has. So a learner can hand in their own: a job description, a page about the workplace or a few sentences. A model plans a path from it, choosing from the written situations and naming the ones only this work has; those are written when they are opened, in the same shape as every other situation, so the same questions, speaking tasks and progress apply. The language check runs on every line, a refused draft is written once more and then not shown, and each conversation names the model that wrote it and says that no person has checked it. The text that was handed in is not kept.",
        `The exams follow the same rule. ${EXAMS.length} certificates are listed with their parts, what is needed to pass, and whether the State Secretariat for Migration accepts them for a permit or the passport; each figure was read on the provider's or the authority's own page, and where a provider publishes none, the page says so. The ${QUESTIONS.length} questions about Switzerland name their official source under every answer. They are our own and not a canton's test, and the page says that too.`,
      ],
      check: [
        { label: "Which certificate counts for what", segment: "exams" },
        { label: "Questions for the citizenship test", segment: "exams/citizenship" },
        { label: "The industries, as an employer sees them", segment: "organisations" },
      ],
    },
    {
      id: "gate",
      short: "The gate",
      title: "Every line is checked before you see it",
      body: [
        "A deterministic gate sits between the model and the learner. Every generated line is checked against that file's own list of forms belonging to other dialects — as code, with a severity threshold, not as a second model asked politely. A flagged line is marked rather than quietly removed, so anything drifting stays visible.",
        "Three further guards sit beside it, each added after a specific failure. A sound correspondence may only be cited if the language file vouches for it. A word glossed against itself is dropped. An answer that loops is refused and retried rather than shipped. Together they remove the failure modes that matter most here: a fluent, confident explanation that is wrong in a way the learner cannot detect.",
        "What the gate does not do is check a single fact. It governs rules and form, not whether a particular gloss is right, so a model can still be confidently wrong about one word. Closing that needs a Zurich lexicon to check against, it is the next piece of linguistic work, and it is on the roadmap rather than implied to be done.",
      ],
      check: [
        { label: "The rules the gate enforces", segment: "method" },
        { label: "What is being built next", segment: "roadmap" },
      ],
    },
    {
      id: "measure",
      short: "How it is measured",
      title: "A question must not give its answer away",
      body: [
        "A learner who is good at tests can often pick the right answer without understanding a word: it is the longest, or the odd one out, or the one that repeats a word from the question. So every question is tried against such tricks by code before anybody sees it. One that a trick can solve is not asked. We found one such trick ourselves in December 2026: where a course is explained in several languages, the right answer sometimes stood in another language than the wrong ones. Every answer now has to be in the reader's language, and a test holds every open course to it.",
        `For an organization there is a check before and after. It has two forms of ${CHECK_SIZE} questions, and the questions are never asked in practice, so a better result cannot come from having seen them. A manager sees the average, and only from three people; never what one person got wrong.`,
        "What this does not show is whether somebody manages better at work. It measures understanding on a phone: of written lines, and in a second part of lines that are heard. In Standard German, French, Italian and English a machine voice reads those, and the screen says so. Zurich German is never read by a machine, so its listening part waits until people have recorded the lines. That is why a pilot ends with asking the people themselves.",
      ],
      check: [{ label: "The check, for care homes", segment: "organisations/care" }],
    },
    {
      id: "refuse",
      short: "What we will not claim",
      title: "A register of claims we do not make",
      body: [
        "The specification carries a list of sentences this product may not say, and it is enforced by tests rather than remembered by people. No promise to transcribe dialect. No score for pronunciation. No measurement of learning that is really a measurement of usage.",
        "Each is refused because it cannot be made honestly today. Nothing transcribes this dialect reliably, so dictation writes what you want to SAY in a language you already have, and says so. Nobody can assess pronunciation in a variety with no standard, so the speaking page reports how long you spoke and where the pauses fell — facts about a recording rather than a verdict about a person.",
        "Writing that list down is the point. It is the part of a product that is cheapest to write and most expensive to keep, so it is kept where it costs something: in the test suite, which fails the build the day a sentence on this site makes one of these claims.",
      ],
      check: [
        { label: "What is measured, and what is refused", segment: "technology" },
        { label: "Record yourself and see what is measured", segment: "speaking" },
      ],
    },
    {
      id: "privacy",
      short: "Where your data is",
      title: "The device keeps what it can",
      body: [
        "Without an account, the words you keep, their review schedule, your recordings and what those recordings measured live in your browser and nowhere else: the server is never sent them. With an account your progress is saved with it, so a second device has it too, and the sign-up page says so before anything is sent. Recordings stay on the device either way.",
        "A message you paste is sent to a model to be answered, and without an account it is never written down on our side. Where audio leaves the device it is for one named purpose, stated on the same screen rather than in a policy page. A Zurich German recording is sent only when you tap to ask whether a machine understood you: that one recording, once, and it is not kept.",
        "For an institution the relevant limit is this: chat messages are answered by model vendors under those vendors' own terms, and Heidi has not been reviewed for material covered by professional confidentiality, so it is not suitable for it today. It is named here because it is the first question a procurement officer asks.",
      ],
      check: [{ label: "What is stored, and where", segment: "privacy" }],
    },
    {
      id: "check",
      short: "How to check us",
      title: "How to check all of this in an afternoon",
      body: [
        "Read the language file for Zurich German — one file, and the whole of what we assert about Zurich German. Compare the technology page against the published word error rates; the best verifiable figure in the field is 12.1 %, and those weights are not released. Run the test suite; the command is in the readme.",
        "Then use it against something we do not control. Paste a message from a real Zurich speaker and see whether the explanation holds. That is the measurement that matters and the one we cannot stage.",
        "If a line is wrong, tell us — the feedback window is on every page. The situation lines were written for this product and machine-checked for Zurich forms, and a correction from somebody who grew up with this language is worth more to us than any feature on the roadmap.",
      ],
      check: [
        { label: "What changed, and when", segment: "changelog" },
        { label: "Send a correction", segment: "contribute" },
        { label: "For schools, clinics and employers", segment: "organisations" },
      ],
    },
  ],
};

const DE: Paper = {
  title: "Wie Heidi gebaut ist, und wie man das prüft",
  standfirst:
    "Ein Arbeitsdokument über die Technik. Es steht auf der Website und nicht als PDF, weil eine Momentaufnahme ab dem Tag der Veröffentlichung vom Produkt abdriftet — und jeder Abschnitt hier endet in etwas, das du öffnen kannst.",
  lead: "Heidi bringt Menschen die Sprachen bei, in denen man hier lebt und arbeitet: Zürichdeutsch für alle, die schon Deutsch können und am Mittagstisch trotzdem nichts verstehen, und Schweizer Hochdeutsch, Französisch der Romandie, Schweizer Italienisch und Englisch von Anfang an. Hier steht, wie das funktioniert und wie du jede einzelne Aussage nachprüfst.",
  sections: [
    {
      id: "what",
      short: "Was es tut",
      title: "Lektionen, echte Nachrichten und Gespräche",
      body: [
        "Du kannst einem Lernweg folgen, im Chat eine echte Nachricht bearbeiten oder mit jemandem eine Situation üben. Heidi berücksichtigt deine Ziele und deine ausdrückliche Wahl. Eine unterbrochene Übung hat Vorrang. Rückmeldungen aus dem Gespräch werden nicht automatisch als Nachweis für eine Fähigkeit gespeichert.",
        "Füg ein, was dir jemand aus Zürich wirklich geschrieben hat. Heidi erklärt es — was gesagt wurde, welche Wörter die Arbeit tun und warum der Satz so gebaut ist. Danach bietet sie die Wörter an, die zu behalten sich lohnt, und bringt sie später zurück, nach einem Plan aus der Forschung zum verteilten Lernen und nicht aus einem Marketingkalender.",
        `Darum herum steht, was eine Lernende als Nächstes braucht: ${TOPIC_COUNT} Grammatikthemen, ${WORD_COUNT} Wörter — ausgewählt, weil sie Sätze blockieren, nicht weil sie häufig sind —, ${SCENE_COUNT} Szenen aus dem Alltag und aus einer echten Schicht und ${QUESTION_COUNT} Übungsfragen, gebaut aus genau diesem geprüften Material und vom selben Gate geprüft. Das sind die Zahlen für Zürichdeutsch. Die jüngeren Kurse sind kleiner und wachsen: ${otherCourses("de")}.`,
        "Die Aufgabenbank entsteht aus erarbeitetem Kursmaterial. Heidi generiert Gesprächsantworten und Entwürfe. Die Sprachprüfung kann bestimmte Fehler erkennen. Sie bestätigt nicht, dass jede generierte Aussage stimmt.",
      ],
      check: [
        { label: "Den Chat öffnen und etwas einfügen", segment: "chat" },
        { label: "Die Grammatik, als Formen mit Quellen", segment: "grammar" },
      ],
    },
    {
      id: "hard",
      short: "Warum es schwierig ist",
      title: "Schweizerdeutsch ist nicht eine Sprache, und es ist nicht verschriftet",
      body: [
        "Schweizerdeutsch ist eine Familie, keine Sprache. Zürichdeutsch und Walliserdeutsch unterscheiden sich so weit, dass das Schweizer Fernsehen das eine für das andere untertitelt. «Schweizerdeutsch» im Allgemeinen zu unterrichten heisst deshalb, nichts Bestimmtes zu unterrichten — Heidi unterrichtet eine Varietät richtig und sagt überall, welche.",
        "Dazu kommt: Es gibt keine festgelegte Rechtschreibung. Es existiert keine Instanz, gegen die man recht haben könnte — ein Produkt kann eine Schreibweise also nicht als falsch markieren, ohne eine Norm zu erfinden. Und die Mundart lebt vor allem als gesprochene Sprache, weshalb das geschriebene Material, aus dem ein Modell lernen könnte, dünn und meist forschungslizenziert ist.",
        "Diese beiden Tatsachen erklären, wie der Markt aussieht. Die meisten Stimmen, die als Schweizerdeutsch verkauft werden, sind Schweizer HOCHDEUTSCH: die geschriebene Norm, mit Akzent vorgelesen. Das ist eine andere Sprache als die am Mittagstisch, und wer sie kauft, hat gekauft, was er ohnehin versteht. Die Ökonomie dahinter ist gut beschrieben — wer Qualität vor dem Kauf nicht beurteilen kann, verdirbt den ganzen Markt — und sie ist der Grund für alles Weitere.",
      ],
      check: [
        { label: "Jedes Dialektgebiet, und worauf jede Aussage beruht", segment: "dialect" },
        { label: "Was die Technik kann, mit Zahlen", segment: "technology" },
      ],
      sources: ["akerlof", "ferguson-1959"],
    },
    {
      id: "variety",
      short: "Die Varietät ist Daten",
      title: "Kursdaten und Sprachpakete",
      body: [
        "Die Kursregistrierung verbindet eine feste Kurskennung mit einem Sprachpaket. Das Paket enthält Wortschatz, Grammatik, Schreibweisen und Angaben zur Sprachtechnik. Aus den passenden Situationspaketen erzeugt Heidi die Übungen. Beim Aufbau der Aufgabenbank prüft Heidi die Zuordnung von Kurs und Mundart.",
        "Genau das macht das Produkt für die Leute prüfbar, die es prüfen können. Eine Muttersprachlerin liest an einem Nachmittag alles, was Heidi über Zürichdeutsch behauptet, und streicht an, was nicht stimmt — ohne eine Zeile Code zu lesen. Eine Linguistin hält eine Regel gegen einen Atlas. Keine von beiden muss uns etwas glauben.",
        `Auf dieser Maschine laufen ${COURSE_COUNT} Kurse, von Zürichdeutsch bis Rätoromanisch; ${OPEN_COURSES} davon kann man hier heute lernen. Was noch nicht offen ist, ist geschrieben und geht als Nächstes auf. Der Fortschritt wird pro Kurs gespeichert, auf dem Gerät und auf dem Server, und Lernende wählen zwischen den offenen Kursen. Die Bedeutungen liegen als eigene Dateien neben dem Kurs. So kann ein Kurs in weiteren Sprachen erklärt werden, ohne dass man ihn neu schreibt: ${explained("de")}. Ein ukrainisches Testpaket nutzt denselben Aufgabengenerator mit einer Sprache von ausserhalb der Schweiz.`,
      ],
      check: [{ label: `Die ${TOPIC_COUNT} Grammatikthemen`, segment: "grammar" }],
    },
    {
      id: "content",
      short: "Situationen und Prüfungen",
      title: "Eine Situation, einmal beschrieben, in jedem Kurs gesprochen",
      body: [
        `Ein Vorstellungsgespräch ist in jeder Sprache dasselbe Ereignis: wer da sitzt, was du erreichen willst, was schiefgehen kann. Das wird einmal geschrieben. Ein Kurs ergänzt nur, was gesagt wird, und eine Bedeutungsdatei sagt es in der Sprache der Lesenden. ${MOMENTS.length} solche Situationen gibt es heute. Hat ein Kurs eine noch nicht geschrieben, zeigt er sie nicht; so steht niemand auf einer Seite, die halb in einer anderen Sprache ist.`,
        `Die Arbeit ist gleich geordnet. ${INDUSTRY_IDS.length} Branchen, von der Bank bis zur Baustelle, sind je ein Datensatz: ihre Situationen, ein Lernweg und die Seite, die ein Arbeitgeber liest. Die nächste Branche, Sprache oder das nächste Land ist Inhalt, den man schreibt, und kein Programm, das man umbaut.`,
        "Keine Liste von Branchen trifft die Stelle, die jemand wirklich hat. Darum kann man die eigene abgeben: eine Stellenbeschreibung, eine Seite über den Arbeitsort oder ein paar Sätze. Ein Modell plant daraus einen Weg; es wählt aus den geschriebenen Situationen und benennt die, die es nur an dieser Stelle gibt. Diese werden beim Öffnen geschrieben, in derselben Form wie jede andere Situation, darum gelten dieselben Fragen, Sprechaufgaben und derselbe Fortschritt. Die Sprachprüfung läuft über jede Zeile, ein abgelehnter Entwurf wird einmal neu geschrieben und sonst nicht gezeigt, und jedes Gespräch nennt das Modell, das es geschrieben hat, und sagt, dass kein Mensch es geprüft hat. Der abgegebene Text wird nicht behalten.",
        `Für die Prüfungen gilt dieselbe Regel. ${EXAMS.length} Zertifikate stehen da mit ihren Teilen, der Bestehensgrenze und der Auskunft, ob das Staatssekretariat für Migration sie für eine Bewilligung oder den Pass anerkennt. Jede Zahl wurde auf der Seite des Anbieters oder der Behörde gelesen, und wo ein Anbieter keine nennt, steht das da. Die ${QUESTIONS.length} Fragen zur Schweiz nennen unter jeder Antwort ihre amtliche Quelle. Es sind unsere eigenen und nicht der Test eines Kantons, und auch das steht auf der Seite.`,
      ],
      check: [
        { label: "Welches Zertifikat wofür zählt", segment: "exams" },
        { label: "Fragen für den Einbürgerungstest", segment: "exams/citizenship" },
        { label: "Die Branchen, wie ein Arbeitgeber sie sieht", segment: "organisations" },
      ],
    },
    {
      id: "gate",
      short: "Das Gate",
      title: "Jede Zeile wird geprüft, bevor du sie siehst",
      body: [
        "Zwischen Modell und Lernender steht ein deterministisches Gate. Jede erzeugte Zeile wird gegen die Liste der Formen anderer Mundarten aus dieser Datei geprüft — als Code, mit einer Schwelle, nicht als zweites Modell, das man höflich fragt. Eine auffällige Zeile wird markiert und nicht stillschweigend entfernt, damit Abdrift sichtbar bleibt.",
        "Drei weitere Wächter stehen daneben, jeder nach einem konkreten Vorfall entstanden. Eine Lautentsprechung darf nur zitiert werden, wenn die Sprachdatei sie kennt. Ein Wort, das mit sich selbst erklärt wird, fällt weg. Eine kreisende Antwort wird verworfen und neu geholt statt ausgeliefert. Zusammen entfernen sie die Fehler, auf die es hier ankommt: eine flüssige, selbstsichere Erklärung, die auf eine Weise falsch ist, die die Lernende nicht bemerken kann.",
        "Was das Gate nicht prüft, ist ein einzelner Fakt. Es regelt Regeln und Form, nicht ob eine bestimmte Bedeutung stimmt — ein Modell kann also bei einem einzelnen Wort weiterhin selbstsicher falsch liegen. Das zu schliessen braucht ein Zürcher Lexikon, es ist die nächste linguistische Arbeit, und es steht auf dem Fahrplan, statt als erledigt angedeutet zu werden.",
      ],
      check: [
        { label: "Die Regeln, die das Gate durchsetzt", segment: "method" },
        { label: "Was als Nächstes gebaut wird", segment: "roadmap" },
      ],
    },
    {
      id: "measure",
      short: "Wie gemessen wird",
      title: "Eine Frage darf ihre Antwort nicht verraten",
      body: [
        "Wer gut in Tests ist, findet die richtige Antwort oft, ohne ein Wort zu verstehen: Sie ist die längste, sie fällt auf, oder sie wiederholt ein Wort aus der Frage. Darum probiert Code solche Tricks an jeder Frage aus, bevor sie jemand sieht. Eine Frage, die ein Trick löst, wird nicht gestellt. Einen solchen Trick haben wir im Dezember 2026 selbst gefunden: Wo ein Kurs in mehreren Sprachen erklärt wird, stand die richtige Antwort manchmal in einer anderen Sprache als die falschen. Heute muss jede Antwort in der Sprache der Lernenden stehen, und ein Test hält jeden offenen Kurs daran.",
        `Für Organisationen gibt es einen Test vorher und nachher. Er hat zwei Fassungen mit je ${CHECK_SIZE} Fragen, und diese Fragen kommen beim Üben nie vor; ein besseres Ergebnis kann also nicht daher kommen, dass jemand sie schon kannte. Die Leitung sieht den Durchschnitt, und den erst ab drei Personen; nie, was jemand falsch gemacht hat.`,
        "Was das nicht zeigt: ob jemand bei der Arbeit besser zurechtkommt. Gemessen wird das Verstehen auf dem Handy: bei geschriebenen Sätzen und in einem zweiten Teil bei gehörten. Auf Hochdeutsch, Französisch, Italienisch und Englisch liest sie eine Maschinenstimme vor, und das steht auf dem Bildschirm. Zürichdeutsch liest nie eine Maschine, darum wartet dieser Hörteil, bis Menschen die Sätze aufgenommen haben. Darum fragen wir am Ende eines Piloten die Leute selbst.",
      ],
      check: [{ label: "Der Test, für Pflegeheime", segment: "organisations/care" }],
    },
    {
      id: "refuse",
      short: "Was wir nicht behaupten",
      title: "Ein Register der Aussagen, die wir nicht machen",
      body: [
        "Die Spezifikation führt eine Liste von Sätzen, die dieses Produkt nicht sagen darf, und Tests setzen sie durch, statt dass Menschen sich an sie erinnern. Kein Versprechen, Mundart zu transkribieren. Keine Note für die Aussprache. Kein Mass für Gelerntes, das in Wahrheit ein Mass für Nutzung ist.",
        "Jede Ablehnung steht da, weil sich die Sache heute nicht ehrlich machen lässt. Nichts schreibt diese Mundart zuverlässig auf — also schreibt die Diktierfunktion das mit, was du SAGEN willst, in einer Sprache, die du schon hast, und sagt das auch. Niemand kann Aussprache in einer Varietät ohne Norm beurteilen — also zeigt die Sprechseite, wie lange du gesprochen hast und wo die Pausen lagen. Tatsachen über eine Aufnahme statt eines Urteils über einen Menschen.",
        "Diese Liste aufzuschreiben ist der Punkt. Sie ist der Teil eines Produkts, der am billigsten zu schreiben und am teuersten zu halten ist — darum steht sie dort, wo sie etwas kostet: in der Testsuite, die den Build anhält, sobald ein Satz auf dieser Website eine dieser Aussagen macht.",
      ],
      check: [
        { label: "Was gemessen wird, und was nicht", segment: "technology" },
        { label: "Sich aufnehmen und sehen, was gemessen wird", segment: "speaking" },
      ],
    },
    {
      id: "privacy",
      short: "Wo deine Daten sind",
      title: "Das Gerät behält, was es behalten kann",
      body: [
        "Ohne Konto liegen gemerkte Wörter, ihr Wiederholungsplan, deine Aufnahmen und deren Messwerte in deinem Browser und sonst nirgends: Der Server bekommt sie nie. Mit Konto wird dein Lernstand mit dem Konto gespeichert, damit ihn auch ein zweites Gerät hat, und die Anmeldeseite sagt das, bevor etwas gesendet wird. Aufnahmen bleiben in beiden Fällen auf dem Gerät.",
        "Eine Nachricht, die du einfügst, geht an ein Modell, damit sie beantwortet wird, und ohne Konto wird sie bei uns nie gespeichert. Wo Ton das Gerät verlässt, geschieht das zu einem genannten Zweck, gesagt auf demselben Bildschirm statt in einer Datenschutzseite. Eine Aufnahme auf Zürichdeutsch wird nur gesendet, wenn du antippst, ob dich eine Maschine verstanden hat: diese eine Aufnahme, einmal, und sie wird nicht aufbewahrt.",
        "Für eine Institution ist die entscheidende Grenze diese: Chat-Nachrichten werden von Modellanbietern nach deren eigenen Bedingungen beantwortet, und Heidi ist nicht für Material unter Berufsgeheimnis geprüft; dafür eignet sie sich heute nicht. Es steht hier, weil es die erste Frage einer Beschaffungsstelle ist.",
      ],
      check: [{ label: "Was gespeichert wird, und wo", segment: "privacy" }],
    },
    {
      id: "check",
      short: "Wie du uns prüfst",
      title: "Wie man das alles an einem Nachmittag prüft",
      body: [
        "Lies die Sprachdatei für Zürichdeutsch — eine Datei, und darin alles, was wir über Zürichdeutsch behaupten. Halt die Technikseite gegen die veröffentlichten Wortfehlerraten; die beste nachprüfbare Zahl im Feld liegt bei 12,1 %, und diese Gewichte sind nicht veröffentlicht. Lass die Testsuite laufen; der Befehl steht im Readme.",
        "Und dann benutz es an etwas, das wir nicht kontrollieren. Füg eine Nachricht einer echten Zürcher Sprecherin ein und sieh, ob die Erklärung trägt. Das ist die Messung, auf die es ankommt, und die einzige, die wir nicht inszenieren können.",
        "Wenn eine Zeile falsch ist, sag es uns — das Rückmelde-Fenster ist auf jeder Seite. Die Sätze der Situationen wurden für dieses Produkt geschrieben und maschinell auf Zürcher Formen geprüft, und eine Korrektur von jemandem, der mit dieser Sprache aufgewachsen ist, ist uns mehr wert als jede Funktion auf dem Fahrplan.",
      ],
      check: [
        { label: "Was sich geändert hat, und wann", segment: "changelog" },
        { label: "Eine Korrektur schicken", segment: "contribute" },
        { label: "Für Schulen, Kliniken und Arbeitgeber", segment: "organisations" },
      ],
    },
  ],
};

export const PAPER: Record<SectorLocale, Paper> = { de: DE, en: EN };

/** Every source the paper cites, for the orphan check in `sources.test.ts`. */
export function paperSources(): SourceId[] {
  const ids = new Set<SourceId>();
  for (const paper of Object.values(PAPER)) {
    for (const section of paper.sections) {
      for (const id of section.sources ?? []) ids.add(id);
    }
  }
  return [...ids];
}
