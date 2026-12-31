import type { Exam } from "./exam.ts";

const SEEN = "2026-12-31";

/**
 * The exams the site prepares for, national languages first. Those whose
 * provider's pages could not be read carry no figures: their row says who
 * holds them and links there.
 */
export const EXAMS: readonly Exam[] = [
  {
    id: "fide",
    name: "fide",
    provider: "Geschäftsstelle fide",
    courses: ["de-ch", "fr-ch", "it-ch"],
    levels: ["A1", "A2", "B1"],
    parts: {
      A2: [{ skills: ["speaking", "listening"], minutes: 40, tasks: ["introduce", "askInfo", "rolePlay"] }, { skills: ["reading", "writing"], minutes: 60 }],
      B1: [{ skills: ["speaking", "listening"], minutes: 40, tasks: ["introduce", "rolePlay", "opinion"] }, { skills: ["reading", "writing"], minutes: 60 }],
    },
    result: { kind: "level" },
    modular: true,
    unlimited: true,
    source: { url: "https://fide-service.ch/de/sprachnachweise/fide-test", seen: SEEN },
  },
  {
    id: "goethe",
    name: "Goethe-Zertifikat",
    provider: "Goethe-Institut",
    courses: ["de-ch"],
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    // The site refuses automatic reading and the figures found are of 2021, before the new C1: none is given.
    source: { url: "https://www.goethe.de/de/spr/prf.html", seen: SEEN },
  },
  {
    id: "telc",
    name: "telc Deutsch",
    provider: "telc gGmbH",
    courses: ["de-ch"],
    levels: ["A1", "A2", "B1", "B2", "C1"],
    source: { url: "https://www.telc.net", seen: SEEN },
  },
  {
    id: "oesd",
    name: "ÖSD",
    provider: "Österreichisches Sprachdiplom Deutsch",
    courses: ["de-ch"],
    levels: ["A1", "A2", "B1", "B2", "C1"],
    parts: {
      A1: [{ skills: ["reading"], minutes: 25 }, { skills: ["listening"], minutes: 10 }, { skills: ["writing"], minutes: 20 }, { skills: ["speaking"], minutes: 10, tasks: ["introduce", "rolePlay"] }],
      A2: [{ skills: ["reading"], minutes: 30 }, { skills: ["listening"], minutes: 15 }, { skills: ["writing"], minutes: 30 }, { skills: ["speaking"], minutes: 10, tasks: ["introduce", "plan"] }],
      B1: [{ skills: ["reading"], minutes: 65 }, { skills: ["listening"], minutes: 40 }, { skills: ["writing"], minutes: 60 }, { skills: ["speaking"], minutes: 15, tasks: ["plan", "talk"], partner: true }],
      B2: [{ skills: ["reading"], minutes: 90 }, { skills: ["listening"], minutes: 30 }, { skills: ["writing"], minutes: 90 }, { skills: ["speaking"], minutes: [15, 25], tasks: ["talk", "discuss"] }],
      C1: [{ skills: ["reading"], minutes: 90 }, { skills: ["listening"], minutes: 40 }, { skills: ["writing"], minutes: 90 }, { skills: ["speaking"], minutes: [15, 20], tasks: ["talk", "discuss"] }],
    },
    modular: true,
    source: { url: "https://osd.at", seen: SEEN },
  },
  {
    id: "kde",
    name: "Kantonaler Deutschtest Zürich",
    provider: "Kanton Zürich",
    courses: ["de-ch"],
    levels: ["A2", "B1"],
    parts: { B1: [{ skills: ["listening", "speaking"], tasks: ["introduce", "talk"] }] , A2: [{ skills: ["reading", "writing"] }] },
    source: { url: "https://www.zh.ch/de/migration-integration/einbuergerung/kantonaler-deutschtest.html", seen: SEEN },
  },
  {
    id: "delf",
    name: "DELF",
    provider: "France Éducation international",
    courses: ["fr-ch"],
    levels: ["A1", "A2", "B1", "B2"],
    parts: {
      A1: [{ skills: ["listening"], minutes: 20 }, { skills: ["reading"], minutes: 30 }, { skills: ["writing"], minutes: 30 }, { skills: ["speaking"], minutes: [5, 7], tasks: ["introduce", "askInfo", "rolePlay"] }],
      A2: [{ skills: ["listening"], minutes: 25 }, { skills: ["reading"], minutes: 30 }, { skills: ["writing"], minutes: 45 }, { skills: ["speaking"], minutes: [6, 8], tasks: ["introduce", "talk", "rolePlay"] }],
      B1: [{ skills: ["listening"], minutes: 25 }, { skills: ["reading"], minutes: 45 }, { skills: ["writing"], minutes: 45 }, { skills: ["speaking"], minutes: 15, tasks: ["introduce", "rolePlay", "opinion"] }],
      B2: [{ skills: ["listening"], minutes: 30 }, { skills: ["reading"], minutes: 60 }, { skills: ["writing"], minutes: 60 }, { skills: ["speaking"], minutes: 20, tasks: ["opinion", "discuss"] }],
    },
    result: { kind: "points", need: 50, of: 100, each: { need: 5, of: 25 } },
    unlimited: true,
    source: { url: "https://www.france-education-international.fr/diplome/delf-tout-public", seen: SEEN },
  },
  {
    id: "tcf-irn",
    name: "TCF IRN",
    provider: "France Éducation international",
    courses: ["fr-ch"],
    levels: ["A1", "A2", "B1", "B2"],
    parts: { B1: [{ skills: ["listening"], minutes: 20 }, { skills: ["reading"], minutes: 35 }, { skills: ["writing"], minutes: 30 }, { skills: ["speaking"], minutes: 10, tasks: ["introduce", "rolePlay", "opinion"] }] },
    result: { kind: "level" },
    source: { url: "https://www.france-education-international.fr/test/tcf-irn", seen: SEEN },
  },
  {
    id: "dalf",
    name: "DALF",
    provider: "France Éducation international",
    courses: ["fr-ch"],
    levels: ["C1", "C2"],
    parts: { C1: [{ skills: ["listening"], minutes: 40 }, { skills: ["reading"], minutes: 50 }, { skills: ["writing"], minutes: 150 }, { skills: ["speaking"], minutes: 30, tasks: ["talk", "discuss"] }] },
    result: { C1: { kind: "points", need: 50, of: 100, each: { need: 5, of: 25 } }, C2: { kind: "points", need: 50, of: 100, each: { need: 10, of: 50 } } },
    unlimited: true,
    source: { url: "https://www.france-education-international.fr/diplome/dalf", seen: SEEN },
  },
  {
    id: "celi",
    name: "CELI",
    provider: "Università per Stranieri di Perugia",
    courses: ["it-ch"],
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    source: { url: "https://www.cvcl.it", seen: SEEN },
  },
  {
    id: "plida",
    name: "PLIDA",
    provider: "Società Dante Alighieri",
    courses: ["it-ch"],
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    parts: { B1: [{ skills: ["listening"], minutes: 40 }, { skills: ["reading"], minutes: 40 }, { skills: ["writing"], minutes: 60 }, { skills: ["speaking"], minutes: 15, tasks: ["introduce", "rolePlay", "talk"] }] },
    result: { B1: { kind: "points", need: 18, of: 30, each: { need: 18, of: 30 } } },
    source: { url: "https://cms.plida.dante.global/wp-content/uploads/2022/11/Quaderno-delle-specifiche-PLIDA-B1.pdf", seen: SEEN },
  },
  {
    id: "rumantsch",
    name: "Examens da rumantsch",
    provider: "Geschäftsstelle fide",
    courses: ["rm"],
    levels: ["A1", "A2", "B1"],
    parts: { B1: [{ skills: ["speaking"], minutes: [10, 15], tasks: ["introduce", "talk"] }] },
    unlimited: true,
    source: { url: "https://fide-service.ch/de/sprachnachweise/rumantsch", seen: SEEN },
  },
  {
    id: "cambridge",
    name: "Cambridge English",
    provider: "Cambridge University Press & Assessment",
    courses: ["en"],
    levels: ["B1", "B2", "C1"],
    parts: {
      B1: [{ skills: ["reading"], minutes: 45 }, { skills: ["writing"], minutes: 45 }, { skills: ["listening"], minutes: 30 }, { skills: ["speaking"], minutes: [10, 12], tasks: ["introduce", "plan"], partner: true }],
      B2: [{ skills: ["reading"], minutes: 75 }, { skills: ["writing"], minutes: 80 }, { skills: ["listening"], minutes: 40 }, { skills: ["speaking"], minutes: 14, tasks: ["introduce", "talk", "discuss"], partner: true }],
      C1: [{ skills: ["reading"], minutes: 90 }, { skills: ["writing"], minutes: 90 }, { skills: ["listening"], minutes: 40 }, { skills: ["speaking"], minutes: 15, tasks: ["introduce", "talk", "discuss"], partner: true }],
    },
    unlimited: true,
    source: { url: "https://www.cambridgeenglish.org/exams-and-tests/", seen: SEEN },
  },
  {
    id: "ielts",
    name: "IELTS",
    provider: "British Council, IDP, Cambridge",
    courses: ["en"],
    levels: ["B1", "B2", "C1", "C2"],
    result: { kind: "level" },
    source: { url: "https://takeielts.britishcouncil.org/take-ielts/test-format", seen: SEEN },
  },
  {
    id: "toeic",
    name: "TOEIC",
    provider: "ETS",
    courses: ["en"],
    levels: ["A2", "B1", "B2", "C1"],
    result: { kind: "level" },
    source: { url: "https://www.ets.org/toeic.html", seen: SEEN },
  },
];

export function examById(id: string): Exam | undefined {
  return EXAMS.find((exam) => exam.id === id);
}
