# Scale audit, 2026-12-14: what stops a second course

Asked by the owner on 2026-12-14: Heidi must take Bernese, Valais and
Liechtenstein German next, then other Swiss languages, then languages in
other scripts (CJK, Arabic, Hebrew, Cyrillic, Nordic), without rewriting the
app each time. This is a read of the code at `5102dcf`, with file and line
for every finding, and what was done about each the same day.

## Verdict

The engine is mostly pack-driven: the rule check (`lib/variety/check.ts`),
the prompts (`lib/variety/prompt.ts`) and the dialect pages read the pack.
What blocked a second course was around the engine, in five places:

| # | Blocker | Size | Status 2026-12-14 |
|---|---|---|---|
| 1 | The taught variety's name written into the interface strings | ~75 strings × 7 locales, 1 placeholder in use | **Fixed** (`0e65af0`): course names per locale in `lib/course/registry.ts`, tokens in the dictionaries, test `lib/i18n/course-words.test.ts` |
| 2 | Zurich-only modules that bypass the pack seam | `lib/variety/guided.ts:1-7`, `authored.ts:28`, `reading.ts:92`, `fields.ts:11` (one-entry `BY_PACK` maps) | **Fixed** (branch `claude/heidi-product`): one registry `lib/variety/content.ts`, each pack's content in `packs/<pack>-content.ts`; the four modules only ask `contentFor`; test `lib/variety/content.test.ts` |
| 3 | German as the bridge language baked into the engine | `questions/standard.ts:57,225`, `situations/near-miss.ts:30,103`, `questions/bank.ts:60`, `situations/lines.ts:38-41`, `practice/levels.ts:114`, `variety/repair.ts:36`, `practice/kinds/spot.ts:36`, `variety/purity.ts:109-247` | **Fixed** (2026-12-15): `BridgeGrammar` (word classes, infinitive, reader's ending, reflexive, familiar address, noun suffix, words said too, near-miss tables) and `Orthography` (length-mark folds, vowel swaps, polite address) on the pack; Zurich carries exactly the data used before (bank, purity, repair, look-alikes, spot items, levels fingerprinted identical), a bridge without grammar gets none; test `lib/variety/bridge-grammar.test.ts` |
| 4 | Text code that only works in Latin script with spaces | `text/look-alike.ts:14` deletes non-Latin letters; 27 whitespace splits on target text (`practice/kinds/build.ts:10`, `chat/build-own.ts:26`, `practice/claim.ts:14`, `conjugation-leaks.ts`); `practice/compare.ts:39` strips marks (breaks kana); fonts latin+cyrillic only (`app/fonts.ts:2`); no `dir` on target spans | **Mostly fixed** (2026-12-15): `tokensOf` (`lib/text/words.ts`, `Intl.Segmenter`) for tiles, claims, levels, conjugation leaks and examples; script-aware fold in `text/look-alike.ts` and `practice/compare.ts`; `dir={DISPLAY.dir}` beside every `lang={DISPLAY.tag}` outside chat/speaking/reading/stammtisch/play; test `lib/text/target-text.test.ts`. Open: fonts per script, the chat's own splits |
| 5 | One course per server | 41 importers of `variety/active`, 35 module-level constants derived from it | By design today (`registry.ts:44-56`); plan below |

Smaller findings: the chat's control words name Zurich
(`i18n/dictionaries/retarget.ts:41-45`, `domain/chat/everyday.ts:22`); the
chat answer schema has a `dialect` field (`domain/chat/types.ts:91`), which
assumes a written standard beside a spoken variety; three course lists
(`course/registry.ts`, `course/catalogue.ts:43`, `config/languages.ts:33`);
`WORD_CLASSES` defined twice with different shapes (`variety/pack.ts:396`,
`variety/packs/word-class-de.ts:19`); `fold` written four times with
different rules; `STRIPE_LOCALES` twice (`pay/service.ts:43`, `pay/plus.ts:62`);
`dialects/pure.ts:78` has a field called `zurich`.

Still in the dictionaries, as course content that belongs in the pack:
`practice.lessons` and `grammar.topics` (Zurich grammar, ×7 locales) and the
situation scenes' prose. The test names these groups, so they cannot grow
unnoticed.

## Correctness of content: the gates

A course must not teach another course's forms, and must not teach a wrong
form. What checks that, as of today:

1. **Rule check** (`lib/variety/check.ts`): known foreign and Standard German
   forms, per pack. It cannot see an untranslated word: the model evaluation
   found «Sind Sie verheiratet?» passing it (see the model report).
2. **Purity guard** (`lib/dialects/purity.ts`, `5102dcf`): every course
   sentence against the SDS atlas; a word that is another area's majority
   form and not the course's fails the test unless written down with its
   reason. First run: 7 homographs settled, 5 forms waiting for a native
   reviewer (`lib/variety/packs/gsw-zh-purity.ts`).
3. **Status ladder** on every cell of the dialect grid: attested, verified,
   contested. Unknown never borrows Zurich's form.
4. **Native review**: no situation line is native-reviewed yet (0 of 1162).
   This is the gap no code closes: each new course needs at least two native
   reviewers before its lines are called checked.

## Plan, in order

1. ~~Pack-seam the four Zurich-only modules (2), so a second pack is data only.~~ Done 2026-12-14.
2. ~~Move the bridge-language assumptions (3) into the pack (`bridge` data:
   closed word classes, near-miss lists, register regexes).~~ Done 2026-12-15.
3. One text layer for target text: `Intl.Segmenter` words, script-aware
   fold and compare, `dir` on target spans, fonts per script (4).
4. Two courses on one domain: one build per course behind path routing,
   progress keyed by the stored `course` column, which already exists; a
   per-request pack after that (5).
5. Course content out of the dictionaries into packs.
