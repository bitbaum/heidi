"use client";

import { useEffect, useMemo, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { intlDate } from "@/lib/i18n/dates";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { focusStore } from "@/lib/browser/focus-store";
import { difficultyStore } from "@/lib/browser/practice-stores";
import { factsOf, nextReviewAt, ordered, proposalsFor, REVIEW_EVERY_DAYS_BY_TIER, reviewable, type Proposal, type ReviewRecord } from "@/lib/domain/coach/review";
import { DEFAULT_DIFFICULTY } from "@/lib/domain/practice/difficulty";
import { focusScope } from "@/lib/domain/practice/focus";
import { todayCount } from "@/lib/domain/practice/memory";
import { withReview } from "@/lib/domain/profile/profile";
import { useByok } from "../byok/use-byok";
import { SessionLink } from "../session/links";
import { useMemoryView, useModelView } from "../sync/sync-stores";
import { profileStore } from "./profile-store";

const ACTION =
  "inline-flex min-h-12 w-full items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary transition-colors hover:bg-surface-raised disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted";

/**
 * «Heidis Rückblick» on the personal page: the offer, and what came of it.
 *
 * HEIDI OFFERS, THE LEARNER STARTS. The offer is this panel being there once
 * there is enough practice to read; the model is called by the button and by
 * nothing else, and not again for the tier's rhythm: seven days with Heidi
 * Max, thirty otherwise (`REVIEW_EVERY_DAYS_BY_TIER`, read from `/api/pay/state`).
 * Before anything is sent the panel says what is sent: counts, no sentences.
 *
 * THE SAME REVIEW WITHOUT A MODEL. When none answers, the proposals are shown
 * in the rules' order with a sentence from the dictionaries, and the week
 * starts all the same: asking again in an hour would be the constant analysis
 * this is not.
 *
 * WHAT IS KEPT: when, the proposals shown and the reading, in the profile
 * record. The proposals are drawn again from today's record, so one that was
 * dealt with since is no longer offered.
 */
export function CoachPanel({
  t,
  usageT,
  locale,
  topics,
  scenes,
  skills,
}: {
  t: Dictionary["profile"]["coach"];
  usageT: Dictionary["profile"]["usage"];
  locale: Locale;
  /** Grammar topic titles by id. */
  topics: Readonly<Record<string, string>>;
  /** Situation titles by id. */
  scenes: Readonly<Record<string, string>>;
  /** What a question tests, by id: «Verbformen», «Artikel». */
  skills: Readonly<Record<string, string>>;
}) {
  const ready = useStorageReady();
  const model = useModelView();
  const memory = useMemoryView();
  const record = useBrowserStore(profileStore);
  const difficulty = useBrowserStore(difficultyStore) ?? DEFAULT_DIFFICULTY;
  const focus = useBrowserStore(focusStore);
  const byok = useByok();
  const [now] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  /** The difficulty a proposal just set, so its button says so. */
  const [applied, setApplied] = useState<string | null>(null);
  /** Days between reviews for this person's tier; free's until the server says otherwise. */
  const [days, setDays] = useState<number>(REVIEW_EVERY_DAYS_BY_TIER.free);
  useEffect(() => {
    let live = true;
    fetch("/api/pay/state")
      .then((res) => (res.ok ? (res.json() as Promise<{ reviewEveryDays?: unknown }>) : null))
      .then((body) => {
        if (live && typeof body?.reviewEveryDays === "number" && body.reviewEveryDays > 0) setDays(body.reviewEveryDays);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  const { facts, proposals } = useMemo(() => {
    const f = factsOf(model, todayCount(memory, new Date(now)), difficulty);
    return { facts: f, proposals: proposalsFor(f) };
  }, [model, memory, difficulty, now]);

  if (!ready) return <div className="min-h-24" aria-hidden="true" />;

  const last = record?.review ?? null;
  const next = nextReviewAt(last, new Date(now), days);

  const start = async () => {
    setBusy(true);
    let reply: { say?: unknown; order?: unknown } = {};
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ locale, facts, byok: byok.config }),
      });
      if (res.ok) reply = (await res.json()) as typeof reply;
    } catch {
      // No reading: the proposals below stand by themselves.
    }
    const shown = ordered(proposals, Array.isArray(reply.order) ? reply.order : []);
    const review: ReviewRecord = {
      at: new Date().toISOString(),
      picks: shown.map((p) => p.id),
      ...(typeof reply.say === "string" && reply.say.trim() ? { say: reply.say.trim() } : {}),
    };
    profileStore.write(withReview(profileStore.read(), review));
    setBusy(false);
  };

  const heading = (
    <h2 id="coach-heading" className="kicker mb-3 font-normal">
      {t.title}
    </h2>
  );
  const frame = (body: React.ReactNode) => (
    <section aria-labelledby="coach-heading">
      {heading}
      <div className="border-t border-border-subtle pt-5">{body}</div>
    </section>
  );

  // A review made within the rhythm: what it said, and what is still worth doing.
  if (last && next) {
    const shown = ordered(proposals, last.picks).filter((p) => last.picks.includes(p.id));
    return frame(
      <>
        <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">{last.say ?? sentence(shown[0], t, usageT, locale, topics, scenes, skills)}</p>
        {shown.length > 0 && (
          <ul className="mt-4 grid grid-cols-safe gap-2">
            {shown.map((p) => (
              <li key={p.id} className="min-w-0">
                <ProposalAction
                  proposal={p}
                  t={t}
                  usageT={usageT}
                  locale={locale}
                  topics={topics}
                  scenes={scenes}
                  skills={skills}
                  reviewScope={focusScope(focus)}
                  applied={applied === p.id}
                  onDifficulty={(to) => {
                    difficultyStore.write(to);
                    setApplied(p.id);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
        <p className="mb-0 mt-4 text-sm leading-snug text-fg-muted">
          {fill(t.next, { date: intlDate(locale, { day: "numeric", month: "long" }).format(next) })}
        </p>
      </>,
    );
  }

  // Not enough answers yet: it said so, under its own heading, to everybody
  // on their first day. Now it appears with the first thing worth saying.
  if (!reviewable(facts)) return null;
  // Nothing to propose is said without a model: there is nothing to put in order.
  if (proposals.length === 0) return frame(<p className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">{t.nothing}</p>);

  return frame(
    <>
      <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">{t.offer}</p>
      <p className="mb-0 mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">{t.sent}</p>
      <button type="button" onClick={() => void start()} disabled={busy} aria-busy={busy} className={`${ACTION} mt-4 sm:w-auto`}>
        {busy ? t.working : t.start}
      </button>
    </>,
  );
}

/** The dictionaries' own sentence about the first proposal: what a review says when no model wrote one. */
function sentence(
  first: Proposal | undefined,
  t: Dictionary["profile"]["coach"],
  usageT: Dictionary["profile"]["usage"],
  locale: Locale,
  topics: Readonly<Record<string, string>>,
  scenes: Readonly<Record<string, string>>,
  skills: Readonly<Record<string, string>>,
): string {
  if (!first) return t.nothing;
  switch (first.kind) {
    case "skill":
      // The same sentence as a topic: both name what was missed and how often.
      return fill(t.weakTopic, { topic: skills[first.skill] ?? first.skill, missed: String(first.missed), asked: String(first.asked) });
    case "topic":
      return fill(t.weakTopic, { topic: topics[first.topic] ?? first.topic, missed: String(first.missed), asked: String(first.asked) });
    case "scene":
      return fill(t.weakScene, { scene: scenes[first.scene] ?? first.scene, missed: String(first.missed), asked: String(first.asked) });
    case "review":
      return `${plural(usageT.waiting, first.due, locale)} ${usageT.observations.piling}`;
    case "easier":
      return t.tooHard;
    case "harder":
      return t.tooEasy;
  }
}

function ProposalAction({
  proposal,
  t,
  usageT,
  locale,
  topics,
  scenes,
  skills,
  reviewScope,
  applied,
  onDifficulty,
}: {
  proposal: Proposal;
  t: Dictionary["profile"]["coach"];
  usageT: Dictionary["profile"]["usage"];
  locale: Locale;
  topics: Readonly<Record<string, string>>;
  scenes: Readonly<Record<string, string>>;
  skills: Readonly<Record<string, string>>;
  reviewScope: ReturnType<typeof focusScope>;
  applied: boolean;
  onDifficulty: (to: "easier" | "harder") => void;
}) {
  switch (proposal.kind) {
    case "skill":
      return (
        <SessionLink locale={locale} scope={{ kind: "skill", id: proposal.skill }} className={ACTION}>
          {fill(t.drillTopic, { topic: skills[proposal.skill] ?? proposal.skill })} →
        </SessionLink>
      );
    case "topic":
      return (
        <SessionLink locale={locale} scope={{ kind: "topic", id: proposal.topic }} className={ACTION}>
          {fill(t.drillTopic, { topic: topics[proposal.topic] ?? proposal.topic })} →
        </SessionLink>
      );
    case "scene":
      return (
        <SessionLink locale={locale} scope={{ kind: "scene", id: proposal.scene }} className={ACTION}>
          {fill(t.drillScene, { scene: scenes[proposal.scene] ?? proposal.scene })} →
        </SessionLink>
      );
    case "review":
      return (
        <SessionLink locale={locale} scope={reviewScope} className={ACTION}>
          {usageT.actions.review} →
        </SessionLink>
      );
    case "easier":
    case "harder":
      return (
        <button type="button" disabled={applied} onClick={() => onDifficulty(proposal.kind)} className={ACTION}>
          {applied ? t.applied : t[proposal.kind]}
        </button>
      );
  }
}
