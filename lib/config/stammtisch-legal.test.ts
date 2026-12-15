import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { AVATARS, avatarOf } from "../domain/exchange/languages.ts";
import { exchangeEnabled } from "../domain/exchange/enabled.ts";
import { tutorsEnabled } from "../domain/exchange/tutors.ts";
import { MODERATION_RETENTION_MS } from "../domain/exchange/moderation.ts";
import { EXCHANGE_MESSAGE_RETENTION_MS } from "../domain/exchange/service.ts";
import { CONTACT_EMAIL } from "./site.ts";
import {
  LEARNER_TERMS,
  PRIVACY_ADDITIONS,
  SAFETY_PART,
  SENSITIVE_PART,
  TUTOR_TERMS,
  legalLang,
  partAt,
  said,
  type LegalDoc,
} from "./stammtisch-legal.ts";

/**
 * The terms and the privacy section for Stammtisch profiles, language
 * exchange and unpaid tutors were written by the legal adviser, and the code
 * has to be what they say. Each promise in the text that code could break is
 * tied here to the code that would break it.
 *
 * Source scans where the fact is about a screen (there is no jsdom here);
 * the database half of the same promises is in `exchange/service.test.ts`,
 * `exchange/tone.test.ts` and `exchange/moderation.test.ts`.
 */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");

function sources(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const path = `${dir}/${e.name}`;
    if (e.isDirectory()) return sources(path);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [path] : [];
  });
}

const DOCS: [string, Record<"de" | "en", LegalDoc>][] = [
  ["tutor terms", TUTOR_TERMS],
  ["learner terms", LEARNER_TERMS],
  ["privacy section", PRIVACY_ADDITIONS],
];
/** The document as a reader gets it: every paragraph through `said`, as the pages do. */
const textOf = (doc: LegalDoc) => [doc.title, ...doc.intro, ...doc.parts.flatMap((p) => [p.heading ?? "", ...p.body])].map(said).join("\n");
const ALL_LEGAL = DOCS.flatMap(([, doc]) => [textOf(doc.de), textOf(doc.en)]).join("\n");

function strings(value: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) strings(v, path ? `${path}.${k}` : k, out);
  return out;
}

describe("the legal text as it is published", () => {
  test("both languages have the same paragraphs in the same places", () => {
    for (const [name, doc] of DOCS) {
      assert.equal(doc.de.parts.length, doc.en.parts.length, name);
      assert.equal(doc.de.intro.length, doc.en.intro.length, name);
      doc.de.parts.forEach((part, i) => {
        assert.equal(part.body.length, doc.en.parts[i]!.body.length, `${name}, part ${i}`);
        assert.equal(Boolean(part.heading), Boolean(doc.en.parts[i]!.heading), `${name}, part ${i}`);
        assert.equal(Boolean(part.strong), Boolean(doc.en.parts[i]!.strong), `${name}, part ${i}`);
      });
    }
    assert.equal(TUTOR_TERMS.en.parts.length, 10);
    assert.equal(LEARNER_TERMS.en.parts.length, 9);
    assert.equal(PRIVACY_ADDITIONS.en.parts.length, 10);
  });

  test("no editorial instruction, no note to the adviser, no bracketed blank and no markup is public copy", () => {
    assert.doesNotMatch(ALL_LEGAL, /Add a section|for example|Ergänzung für die Datenschutzerklärung|etwa als Abschnitt|Keep the existing|bleibt und wird angepasst/);
    assert.doesNotMatch(ALL_LEGAL, /Causius|Notes? for|Final text|out of scope/i);
    assert.doesNotMatch(ALL_LEGAL, /\[[^\]]*\]|\*\*|^#/m);
    for (const locale of LOCALES) {
      const left = strings(getDictionary(locale).stammtisch, "stammtisch").filter(([path, text]) => /privacyPending/.test(path) || /Causius|Platzhalter|Placeholder|Espace réservé|Segnaposto|Заглушка/.test(text));
      assert.deepEqual(left, [], `${locale}: a placeholder for the legal text is still in the dictionary`);
    }
    for (const file of [...sources("app"), ...sources("lib")]) {
      assert.doesNotMatch(read(file), /TODO\(Causius\)|privacyPending|data-privacy-pending/, file);
    }
  });

  test("the only address in it is the site's contact address, and the terms end on it", () => {
    // The adviser wrote this address; if the site's ever changes, the text is no longer theirs word for word.
    assert.equal(CONTACT_EMAIL, "cato@" + "orangecat.ch");
    const addresses = ALL_LEGAL.match(/[\w.+-]+@[\w.-]+\.\w+/g) ?? [];
    assert.equal(addresses.length, 2, "the rights paragraph names the address, once in each language");
    for (const address of addresses) assert.equal(address, CONTACT_EMAIL);
    assert.doesNotMatch(ALL_LEGAL, /\{\w+\}/, "an unfilled blank");
    assert.match(textOf(PRIVACY_ADDITIONS.en), new RegExp(`Write to ${CONTACT_EMAIL.replaceAll(".", "\\.")}, the contact already used on this page`));
    for (const doc of [TUTOR_TERMS, LEARNER_TERMS]) {
      assert.equal(doc.en.contactLabel, "Contact");
      assert.equal(doc.de.contactLabel, "Kontakt");
    }
    assert.match(read("app/[locale]/_components/shared/legal-doc.tsx"), /mailto:\$\{CONTACT_EMAIL\}/);
  });

  test("German for German and dialect readers, English for everybody else, and the page says so", () => {
    assert.equal(legalLang("de"), "de");
    assert.equal(legalLang("gsw"), "de");
    for (const locale of ["en", "fr", "it", "rm", "ru"]) assert.equal(legalLang(locale), "en", locale);
    for (const page of ["app/[locale]/privacy/page.tsx", "app/[locale]/stammtisch/terms/page.tsx"]) {
      assert.match(read(page), /<OtherLanguage asked=\{locale\} got=\{(legal|lang)\} reason="byDesign"/, page);
    }
    for (const doc of [TUTOR_TERMS, LEARNER_TERMS]) {
      assert.match(textOf(doc.en), /The German version is binding\./);
      assert.match(textOf(doc.de), /Massgeblich ist die deutsche Fassung\./);
    }
  });

  test("it is on the pages: a section of the privacy page, the terms page, and the way to both from the exchange and the tutors", () => {
    const privacy = read("app/[locale]/privacy/page.tsx");
    assert.match(privacy, /id=\{PRIVACY_SECTION_ID\}/);
    assert.match(privacy, /<LegalParts parts=\{PRIVACY_ADDITIONS\[legal\]\.parts\}/);
    // The table of flows above it is still there, with its Stammtisch row.
    assert.match(privacy, /FLOWS\.map\(\(flow\) =>/);
    const terms = read("app/[locale]/stammtisch/terms/page.tsx");
    assert.match(terms, /<LegalText doc=\{learner\}/);
    assert.match(terms, /<LegalText doc=\{tutor\}/);
    // The exchange's legal lines are one component, under the opt-in form and in the messenger's profile sheet.
    for (const page of ["app/[locale]/stammtisch/exchange/page.tsx", "app/[locale]/stammtisch/exchange/[id]/page.tsx"]) assert.match(read(page), /<ExchangeLegal locale=\{locale\}/, page);
    assert.match(read("app/[locale]/_components/stammtisch/exchange/exchange.tsx"), /\{body\}\s*\{legal\}/);
    assert.match(read("app/[locale]/_components/stammtisch/exchange/messenger.tsx"), /\{legal\}/);
    const exchange = read("app/[locale]/_components/stammtisch/exchange/legal.tsx");
    assert.match(exchange, /href\(locale, TERMS_SEGMENT\)\}#\$\{TERMS_IDS\.learner\}/);
    assert.match(exchange, /href\(locale, "privacy"\)\}#\$\{PRIVACY_SECTION_ID\}/);
    assert.match(exchange, /partAt\(PRIVACY_ADDITIONS\[lang\], SENSITIVE_PART\)/);
    for (const file of ["app/[locale]/_components/shared/legal-doc.tsx", "app/[locale]/_components/stammtisch/exchange/legal.tsx", "app/[locale]/stammtisch/tutors/page.tsx"]) {
      assert.match(read(file), /\bsaid\(/, `${file} prints a paragraph without putting the address back`);
    }
    const tutors = read("app/[locale]/stammtisch/tutors/page.tsx");
    assert.match(tutors, /href\(locale, TERMS_SEGMENT\)\}#\$\{TERMS_IDS\.tutor\}/);
    assert.match(tutors, /href\(locale, "privacy"\)\}#\$\{PRIVACY_SECTION_ID\}/);
  });

  test("a long legal title breaks at a syllable on a phone instead of running off the edge", () => {
    const css = read("app/globals.css");
    assert.match(css, /\.legal-headings :is\(h1, h2, h3\) \{\s*hyphens: auto;\s*-webkit-hyphens: auto;\s*overflow-wrap: anywhere;\s*\}/);
    const terms = read("app/[locale]/stammtisch/terms/page.tsx");
    // Hyphenation goes by the language of the element: the wrapper names the text's language, not the page's.
    assert.equal((terms.match(/<div lang=\{lang\} className="legal-headings( contents)?">/g) ?? []).length, 2, "the learner terms' title and the tutor terms' title");
    // Around a BandHeader the wrapper must be `contents`: the band bleeds past
    // the page padding (-mx-5), and a wrapper box clipped it by 40px at 320px
    // (layout audit, 2026-12-14). Its only job is to scope the rule above.
    assert.match(terms, /<div lang=\{lang\} className="legal-headings contents">\s*<BandHeader /);
    for (const page of ["app/[locale]/privacy/page.tsx", "app/[locale]/impressum/page.tsx"]) assert.match(read(page), /<div className="legal-headings contents">\s*<BandHeader /, page);
    // The longest title there is: one word of 27 letters.
    assert.ok(LEARNER_TERMS.de.title.split(/\s+/).some((word) => word.length >= 24));
  });

  test("the Stammtisch row of the privacy page points at the section and names the two years a report is kept", () => {
    for (const locale of LOCALES) {
      const row = getDictionary(locale).privacy.detail.stammtisch;
      assert.match(row, /2/, `${locale}: the row still says a report is kept only until it is decided`);
      assert.doesNotMatch(row, /until it is decided|bis sie entschieden ist|jusqu'à ce qu'il soit traité|finché viene decisa|fin ch'ella è decidida|пока её не рассмотрят|bis si entschide isch/, locale);
    }
    assert.match(getDictionary("en").privacy.detail.stammtisch, /for up to 2 years.*in the section further down\.$/);
    assert.match(getDictionary("de").privacy.detail.stammtisch, /bis zu 2 Jahre.*im Abschnitt weiter unten\.$/);
    assert.match(textOf(PRIVACY_ADDITIONS.en), /kept for up to 2 years/);
    assert.match(textOf(PRIVACY_ADDITIONS.de), /bis zu 2 Jahre/);
  });
});

describe("A1: the writing buttons run only when they are tapped", () => {
  const WRITING_ROUTE = "/api/stammtisch/assist";

  test("the text says so, in both languages and in all three documents", () => {
    for (const [name, doc] of DOCS) {
      assert.match(textOf(doc.en), /run only when you tap them\./, name);
      assert.match(textOf(doc.de), /laufen nur, wenn du sie antippst\./, name);
    }
  });

  test("one component calls the writing route, from a click and from nothing else: no effect, no timer, no call on typing", () => {
    const callers = sources("app").filter((file) => !file.startsWith("app/api/") && read(file).includes(WRITING_ROUTE));
    // Two files name the route. The buttons ask Heidi to write (a POST, on a tap). The meter beside them only reads
    // how many taps are left today (a GET that reaches no model, below): it sends no draft and no message.
    assert.deepEqual(callers, ["app/[locale]/_components/stammtisch/assist-buttons.tsx", "app/[locale]/_components/stammtisch/writing-meter.tsx"]);
    const meter = read(callers[1]!);
    assert.equal(meter.split(WRITING_ROUTE).length - 1, 1);
    assert.match(meter, /fetch\("\/api\/stammtisch\/assist", \{ cache: "no-store" \}\)/);
    assert.doesNotMatch(meter, /method:|body:|\bsend\(|draft/);
    const buttons = read(callers[0]!);
    assert.doesNotMatch(buttons, /useEffect|useLayoutEffect|useMemo|setTimeout|setInterval|requestAnimationFrame|IntersectionObserver|onChange|onFocus|onBlur|onKey|onInput|onMouse|onPointer/);
    // The request is made in `tap`, and `tap` is called by the two buttons' clicks only.
    assert.equal(buttons.split(WRITING_ROUTE).length - 1, 1);
    assert.match(buttons, /async function tap\(mode: "fix" \| "reply"\) \{[\s\S]*?send<[^>]+>\("\/api\/stammtisch\/assist"/);
    const calls = [...buttons.matchAll(/\btap\(/g)].length;
    const clicks = [...buttons.matchAll(/onClick=\{\(\) => tap\("(fix|reply)"\)\}/g)].map((m) => m[1]);
    assert.deepEqual(clicks, ["fix", "reply"]);
    assert.equal(calls, clicks.length + 1, "`tap` is called somewhere that is not a button's click");
  });

  test("the screens that show the buttons hand them the draft and call no model themselves", () => {
    for (const file of ["app/[locale]/_components/stammtisch/exchange/messenger.tsx", "app/[locale]/_components/stammtisch/table.tsx"]) {
      const screen = read(file);
      assert.match(screen, /<AssistButtons /, file);
      assert.doesNotMatch(screen, /\/api\/stammtisch\/assist|\/api\/chat|\/api\/check/, file);
    }
  });

  test("Heidi writes on a POST only: the route's GET reads today's count and reaches no model, so opening or reading a page cannot start one", () => {
    const route = read("app/api/stammtisch/assist/route.ts");
    assert.deepEqual([...route.matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)\b/g)].map((m) => m[1]), ["GET", "POST"]);
    const get = route.slice(route.indexOf("export async function GET"), route.indexOf("export async function POST"));
    // The count, and nothing that writes: no draft is read, no model is asked, no unit is taken.
    assert.match(get, /writingMeter\(run, me\.actorId/);
    assert.doesNotMatch(get, /\bassist\(|assistDeps|wired\.ts|body\(request\)|complete|\btake\(/);
    assert.match(route.slice(route.indexOf("export async function POST")), /\bassist\(/);
  });
});

describe("A2: a kinder wording leaves a code, never a line", () => {
  test("the text says so", () => {
    assert.match(textOf(PRIVACY_ADDITIONS.en), /Heidi does not store the original wording, and the moderation log keeps a code, not the text/);
    assert.match(textOf(PRIVACY_ADDITIONS.de), /Heidi speichert den Originalwortlaut nicht, und im Moderationsprotokoll bleibt nur ein Code, nicht der Text/);
  });

  test("the moderation log has no column a message could be written to, and a message has one body", () => {
    const schema = read("lib/db/schema.ts");
    const columns = (table: string) => {
      const start = schema.indexOf(`"${table}",`);
      assert.ok(start > 0, table);
      const body = schema.slice(start, schema.indexOf("\n);", start));
      return [...body.matchAll(/^ {4}\w+: \w+\("(\w+)"/gm)].map((m) => m[1]);
    };
    assert.deepEqual(columns("exchange_moderation_log"), ["id", "at", "action", "actor_id", "target_id", "detail"]);
    // `client_id` is the id the sender's browser gave the message (letters, digits, at most 64: `isClientId`), so a
    // retry stores nothing twice. It holds no words: a message still has one body.
    assert.deepEqual(columns("exchange_messages"), ["conversation_id", "seq", "author_id", "body", "flags", "created_at", "client_id"]);
    assert.match(read("lib/domain/exchange/service.ts"), /isClientId = \(value: unknown\): value is string => typeof value === "string" && \/\^\[A-Za-z0-9_-\]\{8,64\}\$\/\.test\(value\)/);
  });

  test("the send path logs the code and stores the line that is sent, not the one that was written", () => {
    const service = read("lib/domain/exchange/service.ts");
    const log = /logModeration\(run, \{ action: "tone_rewritten",[^\n]*\n/.exec(service)?.[0] ?? "";
    assert.ok(log, "the kinder wording is no longer logged");
    // What is logged is ids and at most a code computed from the line: never the line itself as the detail.
    assert.doesNotMatch(log, /detail: (written|text|original|body|line)\b\s*[,}]/);
    assert.doesNotMatch(log, /\b(body|excerpt|message):/);
    const tone = read("lib/domain/exchange/tone.ts");
    assert.doesNotMatch(tone, /INSERT INTO|UPDATE \w+ SET|console\.(log|info|warn|error)\([^)]*\btext\b/, "the rewrite itself writes a line down");
  });
});

describe("A3: nowhere does the site say a model company keeps or learns nothing", () => {
  const CLAIM =
    /no[- ]retention|zero[- ]data[- ]retention|zero retention|\bZDR\b|not used (for|to) train|never (used )?(for|to) train|is not kept there|are not kept there|providers? (that|who|which) (keep|store|log) nothing|logging is (switched )?off|training is (switched )?off|Anbieter[n]?, die nichts speichern|wird dort nicht gespeichert|nicht zum Training verwendet|fournisseurs qui ne conservent rien|n’y est pas conservé|qui ne le conserve pas|fornitori che non conservano nulla|lì non viene conservata|che non la conserva|purschiders che na conservan nagut|che na la tegna betg|là na vegn ella betg tegnida|провайдеры, которые ничего не хранят|там не сохраняется|Aabüüter, wo nüt speichered|wird det nöd gspeicheret/i;

  test("no interface string in any language claims it", () => {
    for (const locale of LOCALES) {
      const found = strings(getDictionary(locale), "").filter(([, text]) => CLAIM.test(text)).map(([path]) => path);
      assert.deepEqual(found, [], `${locale}: ${found.join(", ")}`);
    }
  });

  test("no page, component or module says it either, in copy or in a comment", () => {
    const found = [...sources("app"), ...sources("lib")].filter((file) => !file.startsWith("lib/i18n/dictionaries/") && CLAIM.test(read(file)));
    assert.deepEqual(found, []);
  });

  test("what the text says instead: no processing agreement, inputs may be logged, free models may learn from them", () => {
    const en = textOf(PRIVACY_ADDITIONS.en);
    assert.match(en, /We have no data-processing agreement with OpenRouter\./);
    assert.match(en, /it may log inputs for up to 30 days/);
    assert.match(en, /may be run by providers that log inputs or use them to improve their models/);
    const de = textOf(PRIVACY_ADDITIONS.de);
    assert.match(de, /Mit OpenRouter haben wir keinen Auftragsverarbeitungsvertrag\./);
    assert.match(de, /kann Eingaben aber bis zu 30 Tage protokollieren/);
    assert.match(de, /die Eingaben protokollieren oder sie zur Verbesserung ihrer Modelle verwenden/);
  });
});

describe("A4: a profile takes an emoji, never a picture", () => {
  test("the text says so", () => {
    assert.match(textOf(PRIVACY_ADDITIONS.en), /There are no photo uploads\./);
    assert.match(textOf(PRIVACY_ADDITIONS.de), /Es gibt keine Foto-Uploads\./);
  });

  test("an avatar is one of a closed list of emoji, whatever is sent", () => {
    assert.ok(AVATARS.length > 0);
    for (const avatar of AVATARS) assert.ok(Array.from(avatar).length <= 4 && !/[a-z0-9/.:]/i.test(avatar), avatar);
    for (const sent of ["https://example.com/me.jpg", "data:image/png;base64,AAAA", "<img src=x>", "", null, 7, { url: "x" }]) {
      assert.ok((AVATARS as readonly unknown[]).includes(avatarOf(sent)), String(sent));
    }
  });

  test("no exchange or tutor screen has a file field or draws a picture, and no route reads a file", () => {
    const screens = [
      ...sources("app/[locale]/_components/stammtisch"),
      ...sources("app/[locale]/stammtisch"),
    ];
    assert.ok(screens.length >= 10);
    // The one upload is a voice note (PRD T04): a recording from the microphone, sent as a form.
    // Those two files may build and read a form; neither may take a file or a picture.
    const VOICE_SCREEN = "app/[locale]/_components/stammtisch/exchange/voice-note.tsx";
    const VOICE_ROUTE = "app/api/stammtisch/exchange/conversations/[id]/voice/route.ts";
    for (const file of screens) {
      assert.doesNotMatch(read(file), /type="file"|<img\b|<Image\b|next\/image|FileReader|capture=|accept="image|createObjectURL/, file);
      if (file !== VOICE_SCREEN) assert.doesNotMatch(read(file), /FormData/, file);
    }
    assert.match(read(VOICE_SCREEN), /useRecorder/, "the voice note is recorded, not picked from the device");
    const routes = [...sources("app/api/stammtisch"), ...sources("lib/domain/exchange")];
    assert.ok(routes.length >= 20);
    for (const file of routes) {
      assert.doesNotMatch(read(file), /\.blob\(\)|multipart\/form-data|image\/(png|jpe?g|webp)/, file);
      if (file !== VOICE_ROUTE) assert.doesNotMatch(read(file), /\.formData\(\)|\.arrayBuffer\(\)/, file);
    }
    assert.match(read(VOICE_ROUTE), /readAudioUpload\(/, "the voice route reads only an audio upload");
    const schema = read("lib/db/schema.ts");
    const exchangeTables = schema.slice(schema.indexOf('"exchange_profiles"'), schema.indexOf('"tutor_reviews"'));
    // The voice note's recording is the one binary column (T04); no other bytes, and no picture anywhere.
    const voiceAudio = /"exchange_voice_notes",[\s\S]*?audio: bytea\("audio"\)/;
    assert.match(exchangeTables, voiceAudio);
    assert.doesNotMatch(exchangeTables.replace(voiceAudio, ""), /photo|picture|image_url|bytea/i);
  });
});

describe("A5: the line that Heidi is not for confidential professional matters is still there", () => {
  test("on the privacy page's vendor note, in every language, and in the new section", () => {
    assert.match(read("app/[locale]/privacy/page.tsx"), /\{t\.vendorsNote\}/);
    const WORD: Record<string, RegExp> = {
      de: /Schweigepflicht ist Heidi (darum )?heute nicht geeignet/,
      en: /not suitable today for personal data from a profession bound by confidentiality/,
      fr: /secret professionnel/,
      it: /segreto professionale/,
      rm: /secret professiunal/,
      ru: /профессиональн/,
      gsw: /Schwiigepflicht|Schweigepflicht/,
    };
    for (const locale of LOCALES) assert.match(getDictionary(locale).privacy.vendorsNote, WORD[locale]!, locale);
    assert.match(textOf(PRIVACY_ADDITIONS.en), /Heidi is not suitable for data covered by professional confidentiality\./);
    assert.match(textOf(PRIVACY_ADDITIONS.de), /Für Daten aus einem Beruf mit Schweigepflicht ist Heidi nicht geeignet\./);
  });
});

describe("meeting in person: allowed, in a public place only; the app stays an option", () => {
  test("both sets of terms say it, in the paragraph the tutors' page prints", () => {
    for (const [doc, at] of [[TUTOR_TERMS, SAFETY_PART.tutor], [LEARNER_TERMS, SAFETY_PART.learner]] as const) {
      const en = partAt(doc.en, at);
      assert.equal(en.heading, "Safety, in the app and in person.");
      assert.match(en.body[0]!, /You can meet in the Heidi app at a Stammtisch table, or in person\. In-person meetings are allowed only in a public place\./);
      const de = partAt(doc.de, at);
      assert.equal(de.heading, "Sicherheit, in der App und vor Ort.");
      assert.match(de.body[0]!, /in der Heidi-App an einem Stammtisch-Tisch treffen oder persönlich\. Persönliche Treffen sind nur an einem öffentlichen Ort erlaubt\./);
    }
    assert.match(read("app/[locale]/stammtisch/tutors/page.tsx"), /partAt\(TUTOR_TERMS\[lang\], SAFETY_PART\.tutor\)/);
    assert.equal(partAt(PRIVACY_ADDITIONS.en, SENSITIVE_PART).strong, true);
  });

  test("the code of conduct a tutor ticks no longer says «only in the app», in any language", () => {
    const PUBLIC: Record<string, RegExp> = {
      de: /in der App oder persönlich nur an einem öffentlichen Ort/,
      en: /in the app or, in person, only in a public place/,
      fr: /dans l’app ou, en personne, uniquement dans un lieu public/,
      it: /nell’app o, di persona, solo in un luogo pubblico/,
      rm: /en l’app u, en persuna, mo en in lieu public/,
      ru: /в приложении или лично только в общественном месте/,
      gsw: /i de App oder persönlich nur amene öffentliche Ort/,
    };
    for (const locale of LOCALES) {
      const conduct = getDictionary(locale).stammtisch.tutors.conduct;
      assert.match(conduct, PUBLIC[locale]!, locale);
      assert.doesNotMatch(conduct, /keep conversations in the app|bleibe mit Gesprächen in der App|garde les conversations|tengo le conversazioni|tegn las conversaziuns|веду разговоры в приложении|bliib mit de Gspröch/, locale);
    }
  });

  test("nothing stored says how people meet, so there is no value that could forbid it", () => {
    const schema = read("lib/db/schema.ts");
    const tutors = schema.slice(schema.indexOf('pgTable("tutor_profiles"'), schema.indexOf('"tutor_reviews"'));
    assert.doesNotMatch(tutors, /online|in_person|meeting|venue|location|place/i);
  });
});

describe("the two switches: the environment decides, when the page is asked for", () => {
  const put = (values: Record<string, string | undefined>) => {
    for (const [k, v] of Object.entries(values)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  };
  const withEnv = <T>(values: Record<string, string | undefined>, run: () => T): T => {
    const before = Object.fromEntries(Object.keys(values).map((k) => [k, process.env[k]]));
    put(values);
    try {
      return run();
    } finally {
      put(before);
    }
  };

  test("unset is off; set is on; and a change of the environment is seen by the next call, with nothing remembered", () => {
    withEnv({ HEIDI_EXCHANGE_ENABLED: undefined, HEIDI_TUTORS_ENABLED: undefined }, () => {
      assert.equal(exchangeEnabled(), false);
      assert.equal(tutorsEnabled(), false);
      process.env.HEIDI_EXCHANGE_ENABLED = "1";
      assert.equal(exchangeEnabled(), true, "the switch was read before it was set and kept");
      assert.equal(tutorsEnabled(), false, "the exchange's switch turned the tutors on");
      process.env.HEIDI_TUTORS_ENABLED = "1";
      assert.equal(tutorsEnabled(), true);
      process.env.HEIDI_EXCHANGE_ENABLED = "0";
      assert.equal(exchangeEnabled(), false);
      assert.equal(tutorsEnabled(), false, "tutors need the exchange");
      delete process.env.HEIDI_EXCHANGE_ENABLED;
      assert.equal(exchangeEnabled(), false);
    });
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "true", HEIDI_EXCHANGE_ENABLED: "true" }), true);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "true" }), false);
    assert.equal(tutorsEnabled({}), false);
    assert.equal(exchangeEnabled({}), false);
  });

  test("neither default was flipped and neither is written in: on means the environment said 1 or true", () => {
    assert.match(read("lib/domain/exchange/enabled.ts"), /const value = \(env\.HEIDI_EXCHANGE_ENABLED \?\? ""\)\.trim\(\)\.toLowerCase\(\);\n\s*return value === "1" \|\| value === "true";/);
    assert.match(read("lib/domain/exchange/tutors.ts"), /const value = \(env\.HEIDI_TUTORS_ENABLED \?\? ""\)\.trim\(\)\.toLowerCase\(\);\n\s*return \(value === "1" \|\| value === "true"\) && exchangeEnabled\(env\);/);
  });

  test("nothing bakes them in at build time: no public variable, no build-time env, no value kept in a module, no client reads them", () => {
    const NAMES = /HEIDI_(EXCHANGE|TUTORS)_ENABLED/;
    const config = read("next.config.mjs");
    assert.doesNotMatch(config, NAMES, "next.config.mjs inlines the switch into the build");
    for (const file of [...sources("app"), ...sources("lib")]) {
      const code = read(file);
      assert.doesNotMatch(code, /NEXT_PUBLIC_(HEIDI_)?(EXCHANGE|TUTORS)/, `${file}: a NEXT_PUBLIC_ switch is fixed when the site is built`);
      // Read through the two functions only, so there is one place that says what on means.
      if (!/lib\/domain\/exchange\/(enabled|tutors)\.ts$/.test(file)) assert.doesNotMatch(code, /process\.env\.HEIDI_(EXCHANGE|TUTORS)_ENABLED/, file);
      // Asked inside a function, each time: a value kept at the top of a module is the one from when it was first loaded.
      assert.doesNotMatch(code, /^(export )?(const|let|var) [^\n=]*=[^\n]*\b(exchangeEnabled|tutorsEnabled)\(/m, `${file}: the switch is read once, when the module loads`);
      if (/^"use client";/.test(code)) assert.doesNotMatch(code, /\b(exchangeEnabled|tutorsEnabled)\(|domain\/exchange\/enabled/, `${file}: a client component cannot read the server's environment`);
    }
  });

  test("every page and route that asks a switch is rendered on request, never prerendered", () => {
    const asking = sources("app").filter((file) => /\b(exchangeEnabled|tutorsEnabled|exchangeGate|tutorsGate)\(/.test(read(file)) && /\/(page|route|layout)\.tsx?$/.test(file));
    assert.ok(asking.length >= 14, asking.join(", "));
    for (const file of asking) {
      const code = read(file);
      // A route that only answers POST/PATCH/DELETE is never prerendered; everything else says so itself.
      const onlyWrites = /\/route\.ts$/.test(file) && !/export async function GET\b/.test(code);
      if (!onlyWrites) assert.match(code, /^export const dynamic = "force-dynamic";$/m, `${file} could be prerendered with the switch as it was at build time`);
      assert.doesNotMatch(code, /generateStaticParams|"use cache"|force-static|export const revalidate/, file);
    }
    for (const page of ["app/[locale]/stammtisch/terms/page.tsx", "app/[locale]/stammtisch/exchange/page.tsx", "app/[locale]/stammtisch/exchange/[id]/page.tsx"]) {
      assert.match(read(page), /if \(!exchangeEnabled\(\)[^\n]*\) notFound\(\);/, page);
    }
    assert.match(read("app/[locale]/stammtisch/tutors/page.tsx"), /if \(!tutorsEnabled\(\)[^\n]*\) notFound\(\);/);
    assert.match(read("app/[locale]/stammtisch/terms/page.tsx"), /const tutor = tutorsEnabled\(\) \? TUTOR_TERMS\[lang\] : null;/);
  });
});

describe("the second final text (v2): what changed is what is published", () => {
  const ALL = ALL_LEGAL;

  test("the address is fragheidi.ch, and the old host is nowhere in it", () => {
    for (const doc of [TUTOR_TERMS, LEARNER_TERMS]) {
      assert.match(textOf(doc.en), /at fragheidi\.ch/);
      assert.match(textOf(doc.de), /fragheidi\.ch/);
    }
    assert.doesNotMatch(ALL, /heidi\.orangecat\.ch/);
  });

  test("the check at send time: automatic, Groq in the United States, standard contractual clauses, in every document", () => {
    for (const [name, doc] of DOCS) {
      assert.match(textOf(doc.en), /When you send a message, it is also checked automatically for safety and kindness\./, name);
      assert.match(textOf(doc.en), /Groq(?: LLC)? in the United States/, name);
      assert.match(textOf(doc.en), /safeguarded by standard contractual clauses/, name);
      assert.match(textOf(doc.de), /Wenn du eine Nachricht sendest, wird sie ausserdem automatisch auf Sicherheit und einen respektvollen Ton geprüft\./, name);
      assert.match(textOf(doc.de), /Groq(?: LLC)? in den Vereinigten Staaten/, name);
      assert.match(textOf(doc.de), /durch Standardvertragsklauseln abgesichert/, name);
    }
    // The first text called it an offer made on a tap; it is not one.
    assert.doesNotMatch(ALL, /If Heidi offers a kinder wording|Wenn Heidi eine freundlichere Fassung/);
  });

  test("a suggested reply is disclosed to both sides, in every document", () => {
    for (const [name, doc] of DOCS) {
      assert.match(textOf(doc.en), /including messages written by the other person\. If someone in a conversation with you taps “suggest a reply”, your recent messages in that conversation are sent too\./, name);
      assert.match(textOf(doc.de), /auch die der anderen Person\. Wenn jemand in einem Gespräch mit dir «Antwort vorschlagen» antippt, werden auch deine letzten Nachrichten in diesem Gespräch geschickt\./, name);
    }
  });

  test("retention as the code keeps it: 365 idle days for conversations, two years for reports and the log, no twelve-month profile deletion", () => {
    const en = textOf(PRIVACY_ADDITIONS.en);
    const de = textOf(PRIVACY_ADDITIONS.de);
    assert.match(en, /Private exchange conversations are deleted after 365 days of inactivity\./);
    assert.match(de, /Private Austauschgespräche werden nach 365 Tagen ohne Nutzung gelöscht\./);
    assert.match(en, /Reports and the moderation log are kept for up to 2 years, for safety\./);
    assert.match(de, /Meldungen und das Moderationsprotokoll bewahren wir zum Schutz der Nutzerinnen und Nutzer bis zu 2 Jahre auf\./);
    assert.match(en, /Your profile stays until you hide or delete it, or delete your account\./);
    assert.doesNotMatch(ALL, /12 months of inactivity|12 Monaten ohne Nutzung/);
    assert.equal(EXCHANGE_MESSAGE_RETENTION_MS, 365 * 86_400_000);
    assert.equal(MODERATION_RETENTION_MS, 730 * 86_400_000);
  });

  test("date of birth and city: stored, and said to be stored and not shown", () => {
    assert.match(textOf(PRIVACY_ADDITIONS.en), /Your date of birth is stored only to confirm that you are 18 or older, and your city is stored for matching and nearby tables; neither is shown on your profile\./);
    assert.match(textOf(PRIVACY_ADDITIONS.de), /Dein Geburtsdatum speichern wir nur, um zu prüfen, dass du 18 Jahre oder älter bist, und deine Stadt für das Zusammenführen und für Tische in der Nähe; beides erscheint nicht auf deinem Profil\./);
    assert.match(textOf(PRIVACY_ADDITIONS.en), /Date of birth and city are not shown on the profile\./);
  });
});
