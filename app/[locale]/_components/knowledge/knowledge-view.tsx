"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import { countStates, type NodeReading } from "@/lib/domain/progress/knowledge";
import { runPath } from "@/lib/domain/progress/links";
import { KNOWLEDGE_STATES, type MapCluster } from "@/lib/visual/knowledge-map";
import { ModalSheet } from "../shared/modal-sheet";
import type { SituationKit } from "../situations/situation-kit";
import { BUTTON, DrillLink } from "./drill-link";
import type { KnowledgeKit } from "./knowledge-kit";
import { KnowledgeMap, StateDot, type StatedNode } from "./knowledge-map";
import { useKnowledge } from "./use-knowledge";
import { WeakSpotsCard } from "./weak-spots";

const DAY_MS = 86_400_000;

function startOfDay(at: number): number {
  const day = new Date(at);
  day.setHours(0, 0, 0, 0);
  return day.getTime();
}

/** «heute», «gestern», «vor 3 Tagen», «noch nie». */
function when(at: number | null, now: number, t: KnowledgeKit["t"], locale: Locale): string {
  if (at === null) return t.never;
  const days = Math.round((startOfDay(now) - startOfDay(at)) / DAY_MS);
  if (days <= 0) return t.today;
  if (days === 1) return t.yesterday;
  return plural(t.daysAgo, days, locale);
}

/**
 * «Was du kannst»: the card of weak spots, the legend, the map, and a sheet
 * for whatever is tapped. Everything the page shows comes from this browser's
 * records (and the account's, where progress is kept there); with none, the
 * map is the course with every node not started, and the card says where to
 * begin.
 */
export function KnowledgeView({ kit, situations }: { kit: KnowledgeKit; situations: Pick<SituationKit, "outlines" | "warmupScenes"> }) {
  const knowledge = useKnowledge(kit, situations);
  const { t, locale } = kit;
  const [selected, setSelected] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const kinds = useMemo(() => new Map(kit.course.nodes.map((n) => [n.id, n])), [kit.course]);
  const largest = useMemo(() => {
    const out: Record<string, number> = {};
    for (const n of kit.course.nodes) out[n.kind] = Math.max(out[n.kind] ?? 0, n.size);
    return out;
  }, [kit.course]);
  const clusters: MapCluster[] = useMemo(() => kit.course.areas.map((a) => ({ id: a.id, label: kit.areas[a.id] ?? a.id })), [kit.course, kit.areas]);
  const byId = useMemo(() => new Map(knowledge.readings.map((r) => [r.id, r])), [knowledge.readings]);
  const nodes: StatedNode[] = useMemo(
    () =>
      kit.course.nodes.map((n) => ({
        id: n.id,
        cluster: n.area,
        label: kit.names[n.id]?.short ?? n.ref,
        weight: largest[n.kind] ? n.size / largest[n.kind]! : 0,
        state: byId.get(n.id)?.state ?? "new",
      })),
    [kit.course, kit.names, largest, byId],
  );
  const counts = countStates(knowledge.readings);

  if (!knowledge.ready) return <div className="min-h-[40rem]" aria-hidden="true" />;

  const reading = selected ? byId.get(selected) : undefined;
  const linked = (id: string) =>
    kit.course.links.flatMap((l) => (l.from === id ? [l.to] : l.to === id ? [l.from] : [])).filter((other) => kinds.has(other));

  return (
    <div className="flex flex-col gap-10">
      <WeakSpotsCard kit={kit} knowledge={knowledge} />

      <section aria-labelledby="map-legend" className="min-w-0">
        <h2 id="map-legend" className="kicker mb-3 font-normal">
          {t.legend}
        </h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {KNOWLEDGE_STATES.map((state) => (
            <li key={state} className="flex min-w-0 items-center gap-2 text-sm text-fg-secondary">
              <svg aria-hidden="true" width="22" height="22" viewBox="-11 -11 22 22" className="shrink-0">
                <StateDot state={state} r={7} />
              </svg>
              <span>
                {t.states[state]} <span className="tabular-nums text-fg-muted">{counts[state]}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <KnowledgeMap
        clusters={clusters}
        nodes={nodes}
        links={kit.course.links}
        selected={selected}
        onSelect={(id) => {
          setArea(null);
          setSelected(id);
        }}
        onCluster={(id) => {
          setSelected(null);
          setArea(id);
        }}
        describe={(node) => `${kit.names[node.id]?.title ?? node.label}: ${t.states[node.state]}`}
        label={t.mapLabel}
      />

      {reading && (
        <ModalSheet title={kit.names[reading.id]?.title ?? reading.ref} closeLabel={t.close} onClose={() => setSelected(null)}>
          <NodeSheet kit={kit} reading={reading} now={now} linked={linked(reading.id)} onPick={setSelected} />
        </ModalSheet>
      )}
      {area && (
        <ModalSheet title={kit.areas[area] ?? area} closeLabel={t.close} onClose={() => setArea(null)}>
          <AreaSheet kit={kit} area={area} readings={knowledge.readings.filter((r) => r.area === area)} onPick={(id) => {
            setArea(null);
            setSelected(id);
          }} />
        </ModalSheet>
      )}
    </div>
  );
}

function NodeSheet({ kit, reading, now, linked, onPick }: { kit: KnowledgeKit; reading: NodeReading; now: number; linked: string[]; onPick: (id: string) => void }) {
  const { t, locale } = kit;
  const node = kit.course.nodes.find((n) => n.id === reading.id)!;
  const name = kit.names[reading.id];
  const drill = { key: reading.kind, id: reading.ref } as const;
  const size = plural(t.size[reading.kind], node.size, locale);
  const part = reading.part && reading.kind !== "topic" ? fill(t.part[reading.kind], { done: String(reading.part.done), of: String(reading.part.of) }) : null;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="min-w-0">
        <p className="mb-1 flex items-center gap-2 text-sm text-fg-secondary">
          <svg aria-hidden="true" width="18" height="18" viewBox="-9 -9 18 18" className="shrink-0">
            <StateDot state={reading.state} r={5.5} />
          </svg>
          <span>
            {t.states[reading.state]} · {t.kinds[reading.kind]} · {kit.areas[reading.area] ?? reading.area}
          </span>
        </p>
        {name?.about && <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-primary">{name.about}</p>}
        <p className="mb-0 mt-2 text-sm text-fg-secondary">{[size, part].filter(Boolean).join(" · ")}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-y border-border-subtle py-4 sm:grid-cols-4">
        {(
          [
            [t.numbers.asked, String(reading.asked)],
            [t.numbers.right, String(reading.right)],
            [t.numbers.seen, when(reading.lastSeen, now, t, locale)],
            [t.numbers.due, String(reading.due)],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-fg-secondary">{label}</dt>
            <dd className="m-0 font-heading text-lg font-semibold tabular-nums text-fg-primary">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap gap-3">
        <DrillLink locale={locale} drill={drill} className={BUTTON.primary}>
          {t.practise}
          <span className="ml-2 text-sm font-normal opacity-80">{fill(t.practiseHint, { n: String(kit.sitting) })}</span>
        </DrillLink>
        <DrillLink locale={locale} drill={drill} nail className={BUTTON.secondary}>
          {t.nail}
        </DrillLink>
        {reading.kind === "scene" && (
          <Link href={runPath(locale, reading.ref)} prefetch={false} className={BUTTON.secondary}>
            {t.start}
          </Link>
        )}
      </div>
      <p className="-mt-2 mb-0 text-sm text-fg-muted">
        {t.nail}: {t.nailHint}.
      </p>

      {linked.length > 0 && (
        <div className="min-w-0">
          <h3 className="mb-2 text-sm font-normal text-fg-secondary">{reading.kind === "scene" ? t.related.scene : t.related.topic}</h3>
          <ul className="flex flex-wrap gap-2">
            {linked.map((id) => (
              <li key={id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onPick(id)}
                  className="min-h-11 rounded-control border border-border-subtle px-3 text-left text-sm text-fg-primary hover:border-border-strong"
                >
                  {kit.names[id]?.short ?? id}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {reading.kind === "scene" && (
          <DrillLink locale={locale} drill={{ key: "module", id: reading.area }} className="font-medium text-fg-primary underline decoration-border-strong underline-offset-4">
            {t.area}: {kit.areas[reading.area] ?? reading.area}
          </DrillLink>
        )}
        <Link
          href={reading.kind === "scene" ? href(locale, `situations/${reading.ref}`) : reading.kind === "topic" ? href(locale, `grammar/${reading.ref}`) : href(locale, "vocabulary")}
          className="font-medium text-fg-primary underline decoration-border-strong underline-offset-4"
        >
          {t.page}
        </Link>
      </div>
    </div>
  );
}

function AreaSheet({ kit, area, readings, onPick }: { kit: KnowledgeKit; area: string; readings: NodeReading[]; onPick: (id: string) => void }) {
  const { t, locale } = kit;
  const kind = kit.course.areas.find((a) => a.id === area)?.kind;
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {kind === "situations" ? (
        <div className="flex flex-wrap gap-3">
          <DrillLink locale={locale} drill={{ key: "module", id: area }} className={BUTTON.primary}>
            {t.area}
          </DrillLink>
          <DrillLink locale={locale} drill={{ key: "module", id: area }} nail className={BUTTON.secondary}>
            {t.nail}
          </DrillLink>
        </div>
      ) : (
        <p className="mb-0">
          <Link href={href(locale, kind === "grammar" ? "grammar" : "vocabulary")} className={BUTTON.secondary}>
            {t.page}
          </Link>
        </p>
      )}
      <h3 className="kicker mb-0 font-normal">{t.areaLead}</h3>
      <ul className="-mt-3 divide-y divide-border-subtle border-y border-border-subtle">
        {readings.map((r) => (
          <li key={r.id} className="min-w-0">
            <button type="button" onClick={() => onPick(r.id)} className="flex min-h-12 w-full min-w-0 items-center gap-3 py-2 text-left">
              <svg aria-hidden="true" width="18" height="18" viewBox="-9 -9 18 18" className="shrink-0">
                <StateDot state={r.state} r={5.5} />
              </svg>
              <span className="min-w-0 flex-1 text-base text-fg-primary">{kit.names[r.id]?.title ?? r.ref}</span>
              <span className="shrink-0 text-sm text-fg-secondary">{t.states[r.state]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
