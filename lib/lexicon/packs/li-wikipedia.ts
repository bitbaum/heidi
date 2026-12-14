import type { Concept } from "../forms.ts";

/**
 * Liechtenstein: the word table of German Wikipedia «Liechtensteinische
 * Mundarten» (Lautentwicklung), with the recordings it embeds, read on
 * 2026-12-14. Three places stand for the three dialect regions the source
 * names: Mauren (Unterland), Schaan (Oberland), Triesenberg (Walser).
 *
 * The table's spellings follow Dieth («Dieth-Schreibung») and cite no
 * source of their own; the recordings (Wikimedia Commons, «Liechtenstein
 * German pronunciation», CC0) are speakers from those places saying them.
 * «Kʰ» is the table's K with a raised h: Liechtenstein's aspirated k where
 * Swiss German says ch (HLFL «Sprache»).
 *
 * For learners Liechtenstein is one area with Oberland as the reference
 * (owner decision 2026-12-14); the places are kept because the sources
 * give them, and the page shows them as notes.
 */
const AREA = "liechtensteinerisch";

export const LIECHTENSTEIN_WIKIPEDIA: readonly Concept[] = [
  {
    id: "li-stein",
    meaning: "Stein",
    forms: [
      { area: AREA, place: "Mauren", text: "Schtòò", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Stein»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 1", audio: "/audio/li/mauren-1.mp3" }] },
      { area: AREA, place: "Schaan", text: "Schtaa", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Stein»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 1", audio: "/audio/li/schaan-1.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Schtèi", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Stein»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 1", audio: "/audio/li/triesenberg-1.mp3" }] },
    ],
  },
  {
    id: "li-eiche",
    meaning: "Eiche",
    forms: [
      { area: AREA, place: "Mauren", text: "Òòcha", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Eiche»" }] },
      { area: AREA, place: "Mauren", text: "Aacha", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Eiche»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 2", audio: "/audio/li/mauren-2.mp3" }] },
      { area: AREA, place: "Schaan", text: "Aacha", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Eiche»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 2", audio: "/audio/li/schaan-2.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Èicha", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Eiche»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 2", audio: "/audio/li/triesenberg-2.mp3" }] },
    ],
  },
  {
    id: "li-laub",
    meaning: "Laub",
    forms: [
      { area: AREA, place: "Mauren", text: "Loob", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Laub»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 3", audio: "/audio/li/mauren-3.mp3" }] },
      { area: AREA, place: "Schaan", text: "Loob", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Laub»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 3", audio: "/audio/li/schaan-3.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Lòub", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Laub»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 3", audio: "/audio/li/triesenberg-3.mp3" }] },
    ],
  },
  {
    id: "li-riemen",
    meaning: "Riemen",
    forms: [
      { area: AREA, place: "Mauren", text: "Reema", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Riemen»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 4", audio: "/audio/li/mauren-4.mp3" }] },
      { area: AREA, place: "Schaan", text: "Riama", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Riemen»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 4", audio: "/audio/li/schaan-4.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Riema", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Riemen»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 4", audio: "/audio/li/triesenberg-4.mp3" }] },
    ],
  },
  {
    id: "li-blume",
    meaning: "Blume",
    forms: [
      { area: AREA, place: "Mauren", text: "Blòòma", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Blume»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 5", audio: "/audio/li/mauren-5.mp3" }] },
      { area: AREA, place: "Schaan", text: "Bluama", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Blume»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 5", audio: "/audio/li/schaan-5.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Bluema", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Blume»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 5", audio: "/audio/li/triesenberg-5.mp3" }] },
    ],
  },
  {
    id: "li-tief",
    meaning: "tief",
    forms: [
      { area: AREA, place: "Mauren", text: "tüüff", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «tief»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 6", audio: "/audio/li/mauren-6.mp3" }] },
      { area: AREA, place: "Schaan", text: "tüüff", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «tief»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 6", audio: "/audio/li/schaan-6.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "töuff", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «tief»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 6", audio: "/audio/li/triesenberg-6.mp3" }] },
    ],
  },
  {
    id: "li-abend",
    meaning: "Abend",
    forms: [
      { area: AREA, place: "Mauren", text: "Òòbet", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Abend»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 7", audio: "/audio/li/mauren-7.mp3" }] },
      { area: AREA, place: "Schaan", text: "Òòbet", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Abend»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 7", audio: "/audio/li/schaan-7.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Aabat", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Abend»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 7", audio: "/audio/li/triesenberg-7.mp3" }] },
    ],
  },
  {
    id: "li-wiese",
    meaning: "Wiese",
    forms: [
      { area: AREA, place: "Mauren", text: "Weesa", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Wiese»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 8", audio: "/audio/li/mauren-8.mp3" }] },
      { area: AREA, place: "Schaan", text: "Wesa", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Wiese»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 8", audio: "/audio/li/schaan-8.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Wisa", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Wiese»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 8", audio: "/audio/li/triesenberg-8.mp3" }] },
    ],
  },
  {
    id: "li-birne",
    meaning: "Birne",
    forms: [
      { area: AREA, place: "Mauren", text: "Biera", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Birne»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 9", audio: "/audio/li/mauren-9.mp3" }] },
      { area: AREA, place: "Schaan", text: "Bera", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Birne»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 9", audio: "/audio/li/schaan-9.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Bira", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Birne»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 9", audio: "/audio/li/triesenberg-9.mp3" }] },
    ],
  },
  {
    id: "li-turm",
    meaning: "Turm",
    forms: [
      { area: AREA, place: "Mauren", text: "Tuerm", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Turm»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 10", audio: "/audio/li/mauren-10.mp3" }] },
      { area: AREA, place: "Schaan", text: "Torm", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Turm»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 10", audio: "/audio/li/schaan-10.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Tura", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Turm»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 10", audio: "/audio/li/triesenberg-10.mp3" }] },
    ],
  },
  {
    id: "li-korn",
    meaning: "Korn",
    forms: [
      { area: AREA, place: "Mauren", text: "Kʰarn", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Korn»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 11", audio: "/audio/li/mauren-11.mp3" }] },
      { area: AREA, place: "Schaan", text: "Kʰòrn", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Korn»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 11", audio: "/audio/li/schaan-11.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Choora", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Korn»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 11", audio: "/audio/li/triesenberg-11.mp3" }] },
    ],
  },
  {
    id: "li-horn",
    meaning: "Horn",
    forms: [
      { area: AREA, place: "Mauren", text: "Hòrn", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Horn»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 12", audio: "/audio/li/mauren-12.mp3" }] },
      { area: AREA, place: "Schaan", text: "Hòrn", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Horn»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 12", audio: "/audio/li/schaan-12.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Hoora", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Horn»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 12", audio: "/audio/li/triesenberg-12.mp3" }] },
    ],
  },
  {
    id: "li-kaese",
    meaning: "Käse",
    forms: [
      { area: AREA, place: "Mauren", text: "Kʰääs", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Käse»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 13", audio: "/audio/li/mauren-13.mp3" }] },
      { area: AREA, place: "Schaan", text: "Kʰèès", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Käse»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 13", audio: "/audio/li/schaan-13.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Chääs", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Käse»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 13", audio: "/audio/li/triesenberg-13.mp3" }] },
    ],
  },
  {
    id: "li-eis",
    meaning: "Eis",
    forms: [
      { area: AREA, place: "Mauren", text: "Iis", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Eis»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 14", audio: "/audio/li/mauren-14.mp3" }] },
      { area: AREA, place: "Schaan", text: "Iis", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Eis»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 14", audio: "/audio/li/schaan-14.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Iisch", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Eis»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 14", audio: "/audio/li/triesenberg-14.mp3" }] },
    ],
  },
  {
    id: "li-hund",
    meaning: "Hund",
    forms: [
      { area: AREA, place: "Mauren", text: "Hunn", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Hund»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 15", audio: "/audio/li/mauren-15.mp3" }] },
      { area: AREA, place: "Schaan", text: "Hund", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Hund»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 15", audio: "/audio/li/schaan-15.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Hund", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Hund»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 15", audio: "/audio/li/triesenberg-15.mp3" }] },
    ],
  },
  {
    id: "li-ameise",
    meaning: "Ameise",
    forms: [
      { area: AREA, place: "Mauren", text: "Umpòòssa", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Ameise»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Mauren 16", audio: "/audio/li/mauren-16.mp3" }] },
      { area: AREA, place: "Schaan", text: "Umbäässa", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Ameise»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Schaan 16", audio: "/audio/li/schaan-16.mp3" }] },
      { area: AREA, place: "Triesenberg", text: "Aamässa", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Ameise»" }, { kind: "recording", source: "commons-liechtenstein-pronunciation", locator: "Triesenberg 16", audio: "/audio/li/triesenberg-16.mp3" }] },
    ],
  },
  {
    id: "li-wespe",
    meaning: "Wespe",
    forms: [
      { area: AREA, place: "Mauren", text: "Wèschpl", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Wespe»" }] },
      { area: AREA, place: "Schaan", text: "Wèschkì", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Wespe»" }] },
      { area: AREA, place: "Triesenberg", text: "Wäschgi", status: "attested", evidence: [{ kind: "reference", source: "wikipedia-liechtensteinische-mundarten", locator: "Lautentwicklung table, row «Wespe»" }] },
    ],
  },
];
