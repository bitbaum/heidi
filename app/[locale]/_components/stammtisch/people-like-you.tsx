"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { plural } from "@/lib/i18n/plural";
import type { Locale } from "@/lib/i18n/locales";
import { shareFromProfile, tablesByTopic, type Suggestions } from "@/lib/domain/stammtisch/match";
import type { Interest } from "@/lib/listening/interests";
import type { DebatePrompt } from "@/lib/domain/debate/cards";
import { TopicTables } from "./topic-tables";
import { profileStore } from "../profile/profile-store";
import { send } from "./api";

/**
 * «Leute wie du»: who at the Stammtisch shares this person's interests
 * (`lib/domain/stammtisch/match.ts`), in the lobby.
 *
 * The profile's switch is sent first (`/api/stammtisch/me`), so what the
 * server shares is what the profile says now: interests, level and name
 * changed since are carried, and a switch turned off empties the row. Then
 * the suggestions are asked for. With the switch off, one line says what
 * turning it on would do and where; nothing is sent but «off».
 */
export function PeopleLikeYou({
  t,
  locale,
  names,
  prompts = {},
  lang = "",
}: {
  t: Dictionary["stammtisch"]["meet"];
  locale: Locale;
  names: Dictionary["profile"]["interests"]["options"];
  /** A prompt card per topic (I02): a debate card of the course, from the page. */
  prompts?: Partial<Record<Interest, DebatePrompt>>;
  /** The course's language tag, for the prompt lines. */
  lang?: string;
}) {
  const ready = useStorageReady();
  const record = useBrowserStore(profileStore);
  const share = shareFromProfile(record);
  const key = JSON.stringify(share);
  const [got, setGot] = useState<Suggestions | null>(null);

  useEffect(() => {
    if (!ready) return;
    let stale = false;
    void (async () => {
      const sent = await send<{ meet: boolean }>("/api/stammtisch/me", JSON.parse(key));
      if (stale || !sent.ok || !sent.body.meet) return setGot(null);
      const asked = await send<Suggestions>("/api/stammtisch/suggest", {});
      if (!stale) setGot(asked.ok ? asked.body : null);
    })();
    return () => {
      stale = true;
    };
  }, [ready, key]);

  if (!ready) return null;
  const profile = href(locale, "profile");

  if (!share.meet) {
    return (
      <section aria-labelledby="st-meet" className="rounded-control border border-border-subtle p-5" data-stammtisch-meet>
        <h2 id="st-meet" className="mb-1 font-heading text-xl font-semibold text-fg-primary">{t.title}</h2>
        <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.off}</p>
        <Link href={profile} className="mt-2 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{t.turnOn} →</Link>
        {/* Nothing is shared while off, and nobody is suggested; the solo version of each topic is still there. */}
        <TopicTables t={t.topics} locale={locale} names={names} topics={tablesByTopic(record?.interests ?? [], null)} prompts={prompts} lang={lang} />
      </section>
    );
  }

  const top = got?.counts.slice().sort((a, b) => b.people - a.people)[0];
  return (
    <section aria-labelledby="st-meet" className="rounded-control border border-border-subtle p-5" data-stammtisch-meet>
      <h2 id="st-meet" className="mb-1 font-heading text-xl font-semibold text-fg-primary">{t.title}</h2>
      {share.interests.length === 0 ? (
        <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">
          {t.noInterests}{" "}
          <Link href={profile} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">{t.choose} →</Link>
        </p>
      ) : !got || got.people.length === 0 ? (
        <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.none}</p>
      ) : (
        <>
          {top && (
            <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">
              {plural(t.count, top.people, locale, { topic: names[top.interest] })}
              {top.atTables > 0 && ` ${plural(t.atTables, top.atTables, locale)}`}
            </p>
          )}
          <ul className="mb-0 mt-3 flex flex-col gap-2 p-0">
            {got.people.map((p, i) => (
              <li key={i} className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-base">
                <span className="font-medium text-fg-primary">{p.handle ?? t.someone}</span>
                <span className="min-w-0 text-fg-secondary">{fill(t.shares, { topics: p.shared.map((i) => names[i]).join(", ") })}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {/* I02: the tables grouped by topic, each with a prompt card, and the solo version with Heidi. */}
      <TopicTables t={t.topics} locale={locale} names={names} topics={tablesByTopic(share.interests, got)} prompts={prompts} lang={lang} />
      <p className="mb-0 mt-3 text-sm text-fg-muted">{t.privacy}</p>
    </section>
  );
}
