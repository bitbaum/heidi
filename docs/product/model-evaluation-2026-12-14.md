# Which models can write the course's language: measured 2026-12-14

Asked by the owner on 2026-12-14: "test all those models and have real
statistics and real research on which models are good, which models are
bad". This is the first run, of the models this session could reach, and the
tool to run it again on any vendor.

## How it was measured

`pnpm run model:eval -- --vendor groq --n 40` (`scripts/model-eval.ts`,
scoring in `lib/domain/bench/models.ts`). Forty lines spread over Heidi's
1162 situation lines (every 29th, so a rerun asks the same lines), each asked
twice per model, at temperature 0.2, with one short instruction and nothing
of Heidi's (no prompt, no examples, no check, no repair):

- **write**: the Standard German line → Zurich German. Scored by chrF
  (character n-gram F-score, 0–100) against our line; by Heidi's rule check
  (foreign and unattested forms); by the purity guard (another dialect's
  word); and by **untranslated words**: words of the German line that our
  Zurich line does not have («verheiratet» where we say «verhüratet»).
- **understand**: the Zurich line → Standard German, chrF against our
  Standard German line.

The models: everything Groq's catalogue lists today for chat, through this
session's proxy. Cost: 80 short calls per model (about 300 tokens each), so
about a tenth of one model's free minute window per minute, spread over the
run.

## Results

| Model | Answered | Write chrF | Rule-clean | Clean and nothing left untranslated | Understand chrF | Median s |
|---|---|---|---|---|---|---|
| openai/gpt-oss-120b | 80/80 | 69.2 | 85% | **65%** | 88.7 | 0.6 |
| openai/gpt-oss-20b | 73/80 | 56.2 | 82% | 58% | 86.7 | 0.4 |
| qwen/qwen3.8-27b | 80/80 | 49.3 | 78% | 53% | 83.0 | 0.3 |
| allam-2-7b | 80/80 | 27.9 | 28% | 18% | 47.0 | 0.3 |

Raw answers and per-line scores: kept with the run (`--out`); the summary
above is from `model-eval-groq.json` of 2026-12-14.

## What it says

1. **Understanding is far easier than writing.** All three usable models
   carry a Zurich line into Standard German well (chrF 83–89); writing Zurich
   German is where they part (49–69).
2. **gpt-oss-120b is the only one of these fit to write for a learner, and
   only behind Heidi's own prompt and checks.** On its own, one sentence in
   three is not clean: «Sind Sie verheiratet?» left in Standard German,
   «Häsch Sie» mixing du and Sie.
3. **gpt-oss-20b fails to answer 7 times in 80** (empty replies) and writes
   markedly worse. It should not be offered in the picker; at most a last
   fallback.
4. **qwen3.8-27b** writes Standard German with dialect spelling («Hast du eif
   Karte?»). Not for writing.
5. **allam-2-7b** (an Arabic-first model) cannot do this at all: «Binne
   hei?», «Gemeindewehe». Never for this course.
6. **Heidi's rule check alone overstates quality**: it passed every
   untranslated Standard German sentence, because it knows wrong forms, not
   missing translations. The untranslated-word count is now part of the
   evaluation; the chat's own gate should learn the same (open).

## What it does not say

- The references are Heidi's own lines, and none is native-reviewed yet
  (0 of 1162). chrF against them is agreement with our line, not
  correctness; a good answer worded differently scores lower.
- This is the bare model. The chat adds Heidi's prompt, examples, the gate
  and one repair; the chat benchmark (`lib/domain/bench/bench.ts`, owner
  button) measures that, but per chain, not per model. Running Heidi's whole
  prompt per model costs about 6,300 tokens a line, most of a free model's
  daily allowance on Groq, so it was not run here.
- **Not measured: Anthropic, xAI, Google, OpenAI's own API, OpenRouter.** This
  session has no key for them. The same command runs against any of them on
  a machine that has the key: `ANTHROPIC_API_KEY=… pnpm run model:eval --
  --vendor anthropic --models <model id>`.
- One course. A Bernese or Valais course will need its own run once it has
  lines; Valais is expected to be harder for every model.

## Speech

Every published Swiss German speech recogniser writes **Standard German**,
not dialect (`lib/research/language-tech.ts`, sourced). The best figure we
could verify there is a 12.1% word error rate against Standard German text.
So "did the learner say it in dialect?" cannot be answered by transcription
today. What can be measured:

- **Was it understood?** Transcribe (Whisper, already wired) and compare the
  meaning with the line's Standard German: the same chrF as *understand*
  above. This tests comprehensibility, not dialect.
- **Was it dialect?** Needs recordings of native speakers of each course
  (the planned listening lab) to compare against, or a dialect-identification
  model trained on licensed data. Of the corpora in the research file only
  the Swiss Parliaments Corpus is under a permissive licence (MIT); it is
  speech to Standard German, so it can measure the first point, not the
  second.
