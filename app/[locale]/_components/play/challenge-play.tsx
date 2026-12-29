"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import { useBrowserStore, useClientValue } from "@/lib/browser/store";
import { playStore } from "@/lib/browser/play-store";
import { withNickname, withSeen } from "@/lib/domain/play/device";
import { standing, type Rival } from "@/lib/domain/play/loop";
import type { ChallengeFormat } from "@/lib/domain/play/listening";
import { cleanNickname } from "@/lib/domain/play/nickname";
import { optionLabels, promptLine, type PlayItem } from "@/lib/domain/play/questions";
import type { ChallengeBoard, ChallengeResult, HeardCue } from "@/lib/domain/play/service";
import { HeardQuestion } from "./heard-question";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { Actions, PRIMARY, QUIET } from "../exercises/actions";
import { CTA } from "../shared/cta";
import { NicknameField } from "./nickname-field";
import { PlayQuestion } from "./play-question";
import { ShareLink } from "./share-link";
import { Explanation } from "../exercises/explanation";
import { Board } from "./board";
import { PlayerSafety, useHiddenNames } from "./player-safety";
import { clock, refusal, send } from "./api";
import { makeChallenge } from "./made";
import { SoloStart } from "./solo-start";
import { Disagree } from "../review/disagree";
import { SessionLink } from "../session/links";
import { subjectsScope, type Scope } from "@/lib/domain/practice/scope";
import { subjectOf } from "@/lib/domain/practice/subject";
import { useMeaning } from "../shared/use-meaning";
import { parseSubjectScope } from "@/lib/domain/play/scope-of";

const readOrigin = () => window.location.origin;

type Stage = { kind: "intro" } | { kind: "play"; at: number } | { kind: "done"; result: ChallengeResult; board: ChallengeBoard; rival: Rival | null; picks: readonly number[] };

/**
 * A challenge, played: a name, ten questions, the board.
 *
 * The questions arrive without their answers; each tap is kept here, and the
 * ten are handed in together and marked on the server, which sends back what
 * was right and the board. Time runs from the first question to the last
 * answer and only orders equal scores.
 *
 * THE LOOP (owner, 2026-12-16). At the end: how the player stands against
 * whoever made it (or the best on the board), «Challenge back» with a new
 * link on the same subject at once, and «I don't agree» under every question
 * they got wrong. A browser that made this challenge hands in its maker's
 * secret with its own go, so its score is the one the others are measured
 * against.
 */
export function ChallengePlay(props: {
  id: string;
  questions: readonly PlayItem[];
  subject: string;
  board: ChallengeBoard;
  words: ExerciseWords;
  t: Dictionary["play"];
  /** The board and the result's own words (`learning.play`): opt-in, ties, unaided. */
  lt: Dictionary["learning"]["play"];
  /** The challenge's subject key (`all`, `area:care`, `scene:apero`), for «practise on your own» and «Challenge back». */
  subjectKey?: string;
  /**
   * «Practise on your own» for this subject, resolved on the server in the
   * request's course (`scopeOf`): a topic's scenes are the course's fact, so
   * the browser cannot read them from the key and fell back to everything.
   */
  ownScope?: Scope;
  /** To read or to listen first: «Challenge back» makes the same kind. */
  format?: ChallengeFormat;
  micT: Dictionary["chat"];
  locale: Locale;
  signedInAs: string | null;
  /** A listening challenge (G02): what each question plays, by its place; null where a question is read. */
  cues?: readonly (HeardCue | null)[];
  listenT?: Dictionary["learning"]["listen"];
  voiceT?: Pick<Dictionary["situationRun"]["turnLoop"], "voicePerson" | "voiceMachine" | "voiceNone">;
  /**
   * A solo round from «Play now» (`?solo=1`, `solo-start.tsx`): no name asked,
   * the first question at once, played privately; at the end, the same link
   * to send on and another round, instead of «Challenge back».
   */
  solo?: boolean;
  /** A team game (`orgs/team-match.ts`): straight to the questions, no board of names, and back to the game's page. */
  team?: { title: string; back: string; label: string; note: string };
}) {
  return (
    <ExerciseWordsProvider {...props.words}>
      <Challenge {...props} />
    </ExerciseWordsProvider>
  );
}

function Challenge({ id, questions, subject, board: initialBoard, words, t, lt, subjectKey, ownScope, format = "read", micT, locale, signedInAs, cues, listenT, voiceT, solo = false, team }: Parameters<typeof ChallengePlay>[0]) {
  // Neither asks for a name nor shows a board: nobody was asked to compare people.
  const quiet = solo || Boolean(team);
  const display = useDisplay();
  // On the board only by choice (G03): private play is marked and shows no rank.
  const device = useBrowserStore(playStore);
  // EXCEPT THE MAKER, ticked by default (owner, 2026-12-16): the challenge is
  // theirs, and «you beat X, 8 to 7» needs their score on the board. Still a
  // box they can untick: their own choice, once made, wins.
  const maker = Boolean(device?.made?.[id]);
  const [choice, setRanked] = useState<boolean | null>(null);
  // A solo round is private: nobody was asked to compare, and no name was given.
  const ranked = quiet ? false : (choice ?? maker);
  const [typed, setTyped] = useState<string | null>(null);
  const nickname = typed ?? device?.nickname ?? "";
  const [stage, setStage] = useState<Stage>(quiet ? { kind: "play", at: 0 } : { kind: "intro" });
  const picks = useRef<number[]>([]);
  const [openedAt] = useState(() => (quiet ? Date.now() : 0));
  const startedAt = useRef(openedAt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const origin = useClientValue(readOrigin, "");
  const total = questions.length;
  const { text: read } = useMeaning();
  const yesNo = { yes: words.t.verifyYes, no: words.t.verifyNo };

  function begin() {
    const name = signedInAs ?? cleanNickname(nickname);
    if (!name) return setError(t.errors.nickname);
    if (!signedInAs) playStore.write(withNickname(device, name));
    setError(null);
    picks.current = [];
    startedAt.current = Date.now();
    setStage({ kind: "play", at: 0 });
  }

  async function choose(index: number) {
    if (stage.kind !== "play") return;
    picks.current[stage.at] = index;
    if (stage.at + 1 < total) return setStage({ kind: "play", at: stage.at + 1 });
    await handIn();
  }

  async function handIn() {
    setBusy(true);
    setError(null);
    const made = playStore.read()?.made?.[id];
    const sent = await send<{ result: ChallengeResult; board: ChallengeBoard; rival?: Rival | null }>(`/api/play/challenges/${id}`, {
      nickname: signedInAs ?? (cleanNickname(nickname) || (quiet ? t.front.soloName : "")),
      picks: picks.current,
      ms: Date.now() - startedAt.current,
      ranked,
      ...(made?.secret ? { creatorSecret: made.secret } : {}),
    });
    setBusy(false);
    if (sent.ok) {
      // The maker's own go is not news to the maker.
      if (made) {
        const next = withSeen(playStore.read(), id, made.seen + 1);
        if (next) playStore.write(next);
      }
      setStage({ kind: "done", result: sent.body.result, board: sent.body.board, rival: sent.body.rival ?? null, picks: [...picks.current] });
    } else setError(refusal(t, sent.code));
  }

  if (stage.kind === "intro") {
    return (
      <div className="flex min-w-0 flex-col gap-6">
        <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.challengeIntro}</p>
        <form
          className="flex min-w-0 flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            begin();
          }}
        >
          <NicknameField t={t} micT={micT} locale={locale} value={nickname} onChange={setTyped} signedInAs={signedInAs} />
          <label className="flex min-h-11 min-w-0 items-start gap-3 text-base text-fg-primary" data-play-ranked>
            <input type="checkbox" checked={ranked} onChange={(event) => setRanked(event.target.checked)} className="mt-1 size-5 shrink-0 accent-fg-primary" />
            <span className="min-w-0">
              {lt.optIn}
              <span className="block text-sm text-fg-secondary">{lt.optInNote}</span>
              <span className="block text-sm text-fg-secondary" data-play-told>{t.loop.told}</span>
            </span>
          </label>
          <button type="submit" className={`${PRIMARY} self-start`} data-play-start>
            {t.start}
          </button>
          {error && (
            <p role="alert" className="mb-0 text-sm text-incorrect-ink">
              {error}
            </p>
          )}
        </form>
        <BoardSection t={t} lt={lt} board={initialBoard} id={id} />
      </div>
    );
  }

  if (stage.kind === "play") {
    const item = questions[stage.at]!;
    const last = stage.at + 1 === total;
    return (
      <section aria-live="off" className="flex min-w-0 flex-col gap-2" data-challenge-question={stage.at}>
        <p className="mb-2 font-mono text-caption tabular-nums text-fg-muted">{fill(t.questionOf, { n: String(stage.at + 1), total: String(total) })}</p>
        {busy || (last && picks.current.length === total) ? (
          error ? (
            <div className="flex flex-col gap-3">
              <p role="alert" className="mb-0 text-sm text-incorrect-ink">
                {error}
              </p>
              <button type="button" onClick={handIn} className={`${PRIMARY} self-start`}>
                {t.retry}
              </button>
            </div>
          ) : (
            <p className="mb-0 text-base text-fg-secondary">{t.sending}</p>
          )
        ) : (
          <>
            {cues?.[stage.at] && listenT && voiceT ? (
              <HeardQuestion key={stage.at} item={item} cue={cues[stage.at]!} onChoose={choose} t={listenT} voiceT={voiceT} />
            ) : (
              <PlayQuestion key={stage.at} item={item} onChoose={choose} />
            )}
            <Actions>
              <button type="button" onClick={() => choose(-1)} className={QUIET}>
                {words.t.skip}
              </button>
            </Actions>
          </>
        )}
      </section>
    );
  }

  const { result, board, rival, picks: chosen } = stage;
  const link = `${origin}${href(locale, `play/c/${id}`)}`;
  // «Keep practising on your own»: a sitting on exactly what was missed (G02),
  // else on the challenge's own subject.
  const missed = [...new Set(result.items.filter((_, i) => !result.answers[i]).map((item) => subjectOf(item)))];
  const own = missed.length > 0 ? subjectsScope(missed) : (ownScope ?? parseSubjectScope(subjectKey));
  return (
    <div className="flex min-w-0 flex-col gap-8" data-challenge-done>
      <div>
        <p className="mb-1 font-heading text-3xl font-semibold tracking-display text-fg-primary">
          {fill(t.resultTitle, { right: String(result.right), total: String(result.answers.length) })}
        </p>
        <p className="mb-0 text-base text-fg-primary" data-challenge-unaided>
          {fill(lt.unaided, { right: String(result.unaided), total: String(result.answers.length) })}
        </p>
        <p className="mb-0 text-base text-fg-secondary">{subject}</p>
        {rival && <Standing t={t.loop} right={result.right} rival={rival} />}
        {team ? <p className="mb-0 mt-2 text-sm text-fg-secondary" data-challenge-team>{team.note}</p> : !result.ranked && <p className="mb-0 mt-2 text-sm text-fg-secondary" data-challenge-private>{lt.private}</p>}
      </div>

      {team ? (
        <a href={team.back} className={`${CTA} self-start`} data-challenge-team-back>
          {team.label}
        </a>
      ) : solo ? (
        <section aria-labelledby="challenge-solo" className="flex min-w-0 flex-col gap-3" data-challenge-solo>
          <h2 id="challenge-solo" className="mb-0 font-heading text-xl font-semibold text-fg-primary">
            {t.front.soloShareTitle}
          </h2>
          <p className="mb-0 max-w-measure text-base text-fg-secondary">{t.front.soloShareLead}</p>
          <ShareLink url={link} title={fill(t.challengeShareText, { subject })} t={t} />
          <SoloStart t={t} locale={locale} subject={subjectKey ?? "all"} label={t.front.soloAgain} />
        </section>
      ) : (
        subjectKey && <ChallengeBack t={t} subjectKey={subjectKey} subject={subject} format={format} locale={locale} origin={origin} />
      )}

      {!quiet && <BoardSection t={t} lt={lt} board={board} id={id} />}

      {!quiet && (
        <section aria-labelledby="challenge-again" className="flex min-w-0 flex-col gap-3">
          <h2 id="challenge-again" className="mb-0 font-heading text-xl font-semibold text-fg-primary">
            {t.challengeAgain}
          </h2>
          <ShareLink url={link} title={fill(t.challengeShareText, { subject })} t={t} />
        </section>
      )}

      <section aria-labelledby="challenge-answers" className="flex min-w-0 flex-col gap-3">
        <h2 id="challenge-answers" className="mb-0 font-heading text-xl font-semibold text-fg-primary">
          {t.yourAnswers}
        </h2>
        <ol className="flex flex-col gap-3">
          {questions.map((item, i) => {
            const labels = optionLabels(item, yesNo, read);
            const right = result.answers[i];
            const said = promptLine(item);
            const mine = chosen[i] ?? -1;
            return (
              <li key={item.id} className="flex min-w-0 flex-col gap-0.5 border-b border-border-subtle pb-3">
                {item.kind === "meaning" && item.relation && (
                  <span className="text-sm text-fg-secondary">{words.t.ask[item.relation]}</span>
                )}
                <span lang={display.tag} className="wrap-anywhere text-base text-fg-primary">
                  <span aria-hidden="true" className={right ? "text-correct" : "text-incorrect-ink"}>
                    {right ? "✓ " : "✕ "}
                  </span>
                  {said}
                </span>
                <span className="wrap-anywhere text-sm text-fg-secondary">
                  {fill(t.rightWas, { answer: labels[result.key[i]!] ?? "" })}
                  {!right && ` · ${fill(t.youChose, { answer: mine >= 0 ? (labels[mine] ?? "") : t.none })}`}
                </span>
                {/* Why, after every answer: open where it was wrong, one tap away where it was right. */}
                {result.items?.[i] && <Explanation item={result.items[i]!} missed={!right} compact={right} />}
                {/* Wrong, and the player thinks they were right: they can say so (`content_reviews`). */}
                {!right && <Disagree question={item.id} chose={chosenWords(item, mine)} t={t.loop} micT={micT} locale={locale} />}
              </li>
            );
          })}
        </ol>
      </section>

      <SessionLink locale={locale} scope={own} className="inline-flex min-h-11 items-center self-start text-link underline underline-offset-4 hover:text-accent">
        {missed.length > 0 ? lt.practiseMissed : t.practiseOn}
      </SessionLink>
    </div>
  );
}

function BoardSection({ t, lt, board: all, id }: { t: Dictionary["play"]; lt: Dictionary["learning"]["play"]; board: ChallengeBoard; id: string }) {
  // Names this reader hid on this device (`player-safety.tsx`) are left out of their board.
  const hidden = useHiddenNames(`challenge:${id}`);
  const board = all.filter((b) => b.mine || !hidden(b.nickname));
  const tied = board.some((b, i) => i > 0 && board[i - 1]!.rank === b.rank);
  return (
    <section aria-labelledby="challenge-board" className="flex min-w-0 flex-col gap-3">
      <h2 id="challenge-board" className="mb-0 font-heading text-xl font-semibold text-fg-primary">
        {t.board}
      </h2>
      {board.length === 0 ? (
        <p className="mb-0 text-base text-fg-secondary">{t.boardEmpty}</p>
      ) : (
        <Board
          t={t}
          lines={board.map((b) => ({ rank: b.rank, nickname: b.nickname, value: `${b.right}`, extra: clock(b.ms), mine: b.mine }))}
          valueLabel={t.colRight}
          extraLabel={t.colTime}
        />
      )}
      {tied && <p className="mb-0 max-w-measure text-sm text-fg-secondary" data-board-ties>{lt.ties}</p>}
      <PlayerSafety t={t.safety} kind="challenge" id={id} names={[...new Set(all.filter((b) => !b.mine).map((b) => b.nickname))]} />
    </section>
  );
}

/** The answer a player chose, as the server words it: «yes»/«no» for a yes-or-no question, the option itself otherwise. */
function chosenWords(item: PlayItem, mine: number): string | null {
  if (mine < 0) return null;
  if (item.kind === "verify") return mine === 0 ? "yes" : mine === 1 ? "no" : null;
  return optionLabels(item, { yes: "yes", no: "no" })[mine] ?? null;
}

/** «You beat Anna: 8 to 7», against whoever made it when they are on the board, else the best on it. */
function Standing({ t, right, rival }: { t: Dictionary["play"]["loop"]; right: number; rival: Rival }) {
  const where = standing(right, rival.right);
  const name = rival.creator ? fill(t.maker, { name: rival.nickname }) : rival.nickname;
  const line = fill(t[where.kind], { name, mine: String(right), theirs: String(rival.right) });
  return (
    <p className="mb-0 mt-2 wrap-anywhere text-base font-semibold text-fg-primary" data-challenge-standing={where.kind}>
      {line}
    </p>
  );
}

/**
 * «Challenge back»: a new challenge on the same subject, made at once, its
 * link on screen to send straight back. Remembered on this device like any
 * challenge made here (`made.ts`).
 */
function ChallengeBack({
  t,
  subjectKey,
  subject,
  format,
  locale,
  origin,
}: {
  t: Dictionary["play"];
  subjectKey: string;
  subject: string;
  format: ChallengeFormat;
  locale: Locale;
  origin: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [made, setMade] = useState<string | null>(null);

  async function back() {
    setBusy(true);
    setError(null);
    const sent = await makeChallenge(subjectKey, format);
    setBusy(false);
    if (sent.ok) setMade(sent.body.id);
    else setError(refusal(t, sent.code));
  }

  return (
    <section aria-label={t.loop.back} className="flex min-w-0 flex-col gap-3" data-challenge-back>
      {made ? (
        <>
          <p className="mb-0 max-w-measure text-base text-fg-secondary">{t.loop.backLead}</p>
          <ShareLink url={`${origin}${href(locale, `play/c/${made}`)}`} title={fill(t.challengeShareText, { subject })} t={t} />
        </>
      ) : (
        <button type="button" onClick={back} disabled={busy} className={`${PRIMARY} self-start`}>
          {t.loop.back}
        </button>
      )}
      {error && (
        <p role="alert" className="mb-0 text-sm text-incorrect-ink">
          {error}
        </p>
      )}
    </section>
  );
}
