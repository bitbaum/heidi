"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AgeGate } from "../social/age-gate";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import type { SceneOutline } from "@/lib/domain/situations/scene";
import { OWN_TOPIC_MAX } from "@/lib/domain/stammtisch/limits";
import type { Lobby as LobbyState } from "@/lib/domain/stammtisch/service";
import { refusal, send } from "./api";
import { useLearned } from "./use-learned";
import { PeopleLikeYou } from "./people-like-you";
import type { Interest } from "@/lib/listening/interests";
import type { DebatePrompt } from "@/lib/domain/debate/cards";

type Words = Dictionary["stammtisch"];
type TopicChoice = "random" | "scene" | "own";

const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const CHIP = "inline-flex min-h-11 items-center rounded-control border px-4 font-medium";
const chip = (on: boolean) => `${CHIP} ${on ? "border-accent bg-accent-tint text-fg-primary" : "border-border-subtle text-fg-primary hover:border-border-strong"}`;

/**
 * The way to a table: what you have unlocked, what the next situation would
 * add, and the two choices (how many, about what). One button finds a table.
 *
 * WHAT IS UNLOCKED IS SAID, NOT HIDDEN. A group table or an own topic that
 * is still locked is on the screen with the one thing that opens it (learn a
 * situation) and the link there: the screen is where "the more you learn, the
 * more you can play" is read.
 */
export function Lobby({
  t,
  locale,
  outlines,
  titles,
  interestNames,
  exchange,
  prompts,
  lang,
}: {
  t: Words;
  locale: Locale;
  outlines: readonly SceneOutline[];
  titles: Readonly<Record<string, string>>;
  interestNames: Dictionary["profile"]["interests"]["options"];
  /** A prompt card per topic, for the tables by topic (`topic-tables.tsx`), and the course's language tag. */
  prompts?: Partial<Record<Interest, DebatePrompt>>;
  lang?: string;
  /** Whether language exchange is switched on (`exchange/enabled.ts`): off, there is no way in from here. */
  exchange: boolean;
}) {
  const router = useRouter();
  const { ready, learned } = useLearned(outlines);
  const [lobby, setLobby] = useState<LobbyState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<"pair" | "group">("pair");
  const [topic, setTopic] = useState<TopicChoice>("random");
  const [scene, setScene] = useState("");
  const [own, setOwn] = useState("");
  /** When somebody kept out may come back, by this device's clock. */
  const [backAt, setBackAt] = useState<number | null>(null);

  // Asked once the browser's record is readable, and again after `again` moves (the adult confirmation).
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!ready) return;
    let stale = false;
    void send<LobbyState>("/api/stammtisch", { learned }).then((got) => {
      if (stale) return;
      if (got.ok) {
        setLobby(got.body);
        setBackAt(got.body.suspendedMs > 0 ? Date.now() + got.body.suspendedMs : null);
        setError(null);
      } else setError(refusal(t, got.code));
    });
    return () => {
      stale = true;
    };
  }, [ready, learned, t, again]);

  async function enter(byLink: boolean) {
    if (!lobby) return;
    setBusy(true);
    setError(null);
    const asked = topic === "scene" ? { kind: "scene", id: scene || lobby.unlocked.topics[0] } : topic === "own" ? { kind: "own", text: own } : null;
    const got = await send<{ id: string }>("/api/stammtisch/tables", { kind, topic: asked, private: byLink, learned });
    if (got.ok) router.push(href(locale, `stammtisch/${got.body.id}`));
    else {
      setBusy(false);
      setError(refusal(t, got.code));
    }
  }

  if (!lobby) {
    return <p role={error ? "alert" : "status"} className={error ? "font-medium text-danger" : "text-fg-secondary"}>{error ?? t.loading}</p>;
  }

  if (!lobby.adult) {
    return (
      <section aria-labelledby="st-adult" className="max-w-measure rounded-control border border-border-strong bg-surface-raised p-5" data-stammtisch-adult>
        <h2 id="st-adult" className="mb-2 font-heading text-xl font-semibold text-fg-primary">{t.adultTitle}</h2>
        <p className="mb-0 text-base leading-relaxed text-fg-secondary">{t.adultLead}</p>
        <ul className="mb-0 mt-3 flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed text-fg-primary">
          {t.adultRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        {/* X01: the exchange's gate, a date of birth and the statement (`social/age-gate.tsx`). */}
        <AgeGate t={t} onDone={() => setAgain((n) => n + 1)} />
      </section>
    );
  }

  if (backAt !== null) {
    const when = new Date(backAt).toLocaleString(LOCALE_TAGS[locale], { weekday: "long", hour: "2-digit", minute: "2-digit" });
    return <p className="max-w-measure text-base leading-relaxed text-fg-primary" data-stammtisch-suspended>{fill(t.suspended, { when })}</p>;
  }

  const u = lobby.unlocked;
  const situations = href(locale, "situations");
  return (
    <div className="flex max-w-2xl flex-col gap-8" data-stammtisch-lobby>
      {lobby.current && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-accent bg-accent-tint p-4">
          <p className="mb-0 font-medium text-fg-primary">{t.backTitle}</p>
          <Link href={href(locale, `stammtisch/${lobby.current}`)} className={PRIMARY}>{t.backCta}</Link>
        </div>
      )}

      {/* What you have, and what the next situation adds: the slogan, as numbers. */}
      <section className="rounded-control border border-border-subtle bg-surface-raised p-5" data-stammtisch-unlocked>
        <p className="mb-0 font-heading text-2xl font-semibold text-fg-primary">{fill(t.today, { n: String(lobby.left) })}</p>
        <p className="mb-0 mt-1 text-sm text-fg-secondary">{fill(t.learned, { n: String(u.learned) })}</p>
        {(u.next.messages > 0 || u.next.ownTopic || u.next.groups) && (
          <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-primary">
            {u.next.messages > 0 && fill(t.nextMessages, { n: String(u.next.messages) })}
            {u.next.ownTopic && ` ${t.nextOwn}`}
            {u.next.groups && ` ${t.nextGroups}`}
          </p>
        )}
        <Link href={situations} className="mt-2 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{t.learnCta}</Link>
      </section>

      <PeopleLikeYou t={t.meet} locale={locale} names={interestNames} prompts={prompts} lang={lang} />
      {exchange && (
        <Link href={href(locale, "stammtisch/exchange")} className="inline-flex min-h-11 items-center self-start text-link underline underline-offset-4 hover:text-accent" data-stammtisch-exchange>{t.exchange.entry}</Link>
      )}

      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          void enter(false);
        }}
      >
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-2 p-0 font-medium text-fg-primary">{t.kindLabel}</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={kind === "pair"} className={chip(kind === "pair")} onClick={() => setKind("pair")}>{t.pair}</button>
            <button type="button" aria-pressed={kind === "group"} disabled={!u.groups} className={`${chip(kind === "group")} disabled:opacity-50`} onClick={() => setKind("group")}>{t.group}</button>
          </div>
          {!u.groups && <p className="mb-0 mt-2 text-sm text-fg-secondary">{t.groupLocked}</p>}
        </fieldset>

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-2 p-0 font-medium text-fg-primary">{t.topicLabel}</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={topic === "random"} className={chip(topic === "random")} onClick={() => setTopic("random")}>{t.random}</button>
            <button type="button" aria-pressed={topic === "scene"} className={chip(topic === "scene")} onClick={() => setTopic("scene")}>{t.scene}</button>
            <button type="button" aria-pressed={topic === "own"} disabled={!u.ownTopic} className={`${chip(topic === "own")} disabled:opacity-50`} onClick={() => setTopic("own")}>{t.own}</button>
          </div>
          {!u.ownTopic && <p className="mb-0 mt-2 text-sm text-fg-secondary">{t.ownLocked}</p>}
          {topic === "scene" && (
            <label className="mt-3 flex flex-col gap-1 text-sm font-medium text-fg-primary">
              {t.sceneLabel}
              <select className="min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary" value={scene || u.topics[0] || ""} onChange={(e) => setScene(e.target.value)}>
                {u.topics.map((id) => (
                  <option key={id} value={id}>{titles[id] ?? id}</option>
                ))}
              </select>
              <span className="font-normal text-fg-secondary">{t.sceneHint}</span>
            </label>
          )}
          {topic === "own" && (
            <label className="mt-3 flex flex-col gap-1 text-sm font-medium text-fg-primary">
              {t.ownLabel}
              <input className="min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base font-normal text-fg-primary" value={own} maxLength={OWN_TOPIC_MAX} placeholder={t.ownPlaceholder} onChange={(e) => setOwn(e.target.value)} />
              <span className="font-normal text-fg-secondary">{fill(t.ownHint, { max: String(OWN_TOPIC_MAX) })}</span>
            </label>
          )}
        </fieldset>

        <div className="flex flex-col gap-3">
          <p className="mb-0 text-base text-fg-secondary" data-stammtisch-waiting>{lobby.waiting > 0 ? fill(t.waiting, { n: String(lobby.waiting) }) : t.waitingNone}</p>
          <div className="flex flex-wrap items-center gap-3">
            {/* Empty queue: "Open a table" matches waitingNone. "Find me a table" is for when somebody is already waiting. The lobby does not list public tables; a waiting table is the queue (service.ts). */}
            <button type="submit" className={PRIMARY} disabled={busy || (topic === "own" && !own.trim())} data-stammtisch-enter={lobby.waiting === 0 ? "open" : "find"}>{busy ? t.finding : lobby.waiting === 0 ? t.open : t.find}</button>
            <button type="button" className={QUIET} disabled={busy || (topic === "own" && !own.trim())} onClick={() => enter(true)}>{t.friends}</button>
          </div>
          <p className="mb-0 text-sm text-fg-muted">{t.friendsHint}</p>
          {error && <p role="alert" className="mb-0 font-medium text-danger">{error}</p>}
        </div>
      </form>

      {lobby.totals.tables > 0 && (
        <p className="mb-0 text-sm text-fg-secondary" data-stammtisch-totals>
          {fill(t.totals, { tables: String(lobby.totals.tables), own: String(lobby.totals.own), goals: String(lobby.totals.goals) })}
        </p>
      )}

      <section aria-labelledby="st-how">
        <h2 id="st-how" className="mb-2 font-heading text-xl font-semibold text-fg-primary">{t.howTitle}</h2>
        <ul className="m-0 flex max-w-measure list-disc flex-col gap-2 pl-5 text-base leading-relaxed text-fg-secondary">
          {t.how.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
