"use client";

import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import type { Spot } from "@/lib/domain/progress/knowledge";
import { runPath } from "@/lib/domain/progress/links";
import type { KnowledgeState } from "@/lib/visual/knowledge-map";
import type { SituationKit } from "../situations/situation-kit";
import { DrillLink } from "./drill-link";
import type { KnowledgeKit } from "./knowledge-kit";
import { StateDot } from "./knowledge-map";
import { useKnowledge, type Knowledge } from "./use-knowledge";

/** How many names a line spells out before «und 4 weitere». */
const NAMES = 3;

/** «Tram, Apéro und Bank», «Tram, Apéro, Bank und 4 weitere», in the reader's language. */
export function listNames(names: readonly string[], t: KnowledgeKit["t"]["card"], locale: Locale): string {
  if (names.length === 0) return "";
  if (names.length <= NAMES) return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} ${t.andWord} ${names.at(-1)}`;
  return `${names.slice(0, NAMES).join(", ")} ${plural(t.more, names.length - NAMES, locale)}`;
}

const DOT: Record<Spot["kind"], KnowledgeState> = {
  known: "mastered",
  notStarted: "new",
  weak: "weak",
  areaNew: "new",
  slipping: "weak",
  start: "new",
};

const ROW = "group flex min-h-14 min-w-0 items-start gap-3 py-3";

/**
 * «Was sitzt, was fehlt»: a few lines that tell the truth, each starting the
 * sitting or the situation it is about.
 *
 * Owner, 2026-12-03: "I've pretty much aced the situation in the tram or at
 * Apéro … but I haven't even started doing the restaurant thing. So it should
 * encourage people to fill out their weak spots." The order is the learner's
 * own situations first (`weakSpots`); nothing here is counted in advance.
 */
export function WeakSpotsCard({
  kit,
  knowledge,
  mapHref,
  headingId = "spots-heading",
}: {
  kit: Pick<KnowledgeKit, "names" | "t" | "locale">;
  knowledge: Knowledge;
  /** A link to the whole map under the lines, where the card is shown away from it. */
  mapHref?: string;
  headingId?: string;
}) {
  const { t, locale } = kit;
  if (!knowledge.ready) return <div className="min-h-32" aria-hidden="true" />;
  const name = (kind: "scene" | "topic", ref: string) => kit.names[`${kind}:${ref}`]?.title ?? ref;
  const names = (refs: readonly string[]) => listNames(refs.map((ref) => name("scene", ref)), t.card, locale);

  const line = (spot: Spot): { text: string; act: string; to: React.ReactNode } => {
    const body = (text: string, act: string) => (
      <>
        <svg aria-hidden="true" width="20" height="20" viewBox="-10 -10 20 20" className="mt-0.5 shrink-0">
          <StateDot state={DOT[spot.kind]} r={6} />
        </svg>
        <span className="min-w-0 flex-1">
          <span className="block text-base leading-snug text-fg-primary">{text}</span>
          <span className="mt-1 block text-sm font-medium text-fg-secondary group-hover:text-fg-primary">
            {act} <span aria-hidden="true">→</span>
          </span>
        </span>
      </>
    );
    switch (spot.kind) {
      case "known": {
        const text = fill(t.card.known, { names: names(spot.refs) });
        return { text, act: t.card.act.known, to: <DrillLink locale={locale} drill={{ key: "scenes", ids: spot.refs }} className={ROW}>{body(text, t.card.act.known)}</DrillLink> };
      }
      case "notStarted":
      case "areaNew": {
        const text = fill(spot.kind === "notStarted" ? t.card.notStarted : t.card.areaNew, { names: names(spot.refs) });
        const act = `${t.card.act[spot.kind]}: ${name("scene", spot.refs[0]!)}`;
        return { text, act, to: <Link href={runPath(locale, spot.refs[0]!)} prefetch={false} className={ROW}>{body(text, act)}</Link> };
      }
      case "weak": {
        if (spot.of === "topic") {
          const text = fill(t.card.weakTopic, { name: name("topic", spot.refs[0]!) });
          return { text, act: t.card.act.weak, to: <DrillLink locale={locale} drill={{ key: "topic", id: spot.refs[0]! }} nail className={ROW}>{body(text, t.card.act.weak)}</DrillLink> };
        }
        const text = fill(t.card.weakScene, { names: names(spot.refs) });
        return { text, act: t.card.act.weak, to: <DrillLink locale={locale} drill={{ key: "scenes", ids: spot.refs }} nail className={ROW}>{body(text, t.card.act.weak)}</DrillLink> };
      }
      case "slipping": {
        const text = plural(t.card.slipping, spot.words.length, locale);
        return { text, act: t.card.act.slipping, to: <DrillLink locale={locale} drill={{ key: "words", words: spot.words }} nail className={ROW}>{body(text, t.card.act.slipping)}</DrillLink> };
      }
      case "start": {
        const text = fill(t.empty, { name: name("scene", spot.ref) });
        return { text, act: t.card.act.start, to: <Link href={runPath(locale, spot.ref)} prefetch={false} className={ROW}>{body(text, t.card.act.start)}</Link> };
      }
    }
  };

  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <h2 id={headingId} className="kicker mb-3 font-normal">
        {t.card.title}
      </h2>
      <ul className="divide-y divide-border-subtle border-y border-border-subtle">
        {knowledge.spots.map((spot, i) => (
          <li key={`${spot.kind}-${i}`} className="min-w-0">
            {line(spot).to}
          </li>
        ))}
      </ul>
      {mapHref && (
        <p className="mb-0 mt-3">
          <Link href={mapHref} className="text-base font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2">
            {t.card.map} <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </section>
  );
}

/** The card where the map is not: the personal page. Reads the learner itself. */
export function WeakSpots({ kit, situations }: { kit: Pick<KnowledgeKit, "course" | "names" | "t" | "locale">; situations: Pick<SituationKit, "outlines" | "warmupScenes"> }) {
  const knowledge = useKnowledge(kit, situations);
  return <WeakSpotsCard kit={kit} knowledge={knowledge} mapHref={href(kit.locale, "progress")} />;
}
