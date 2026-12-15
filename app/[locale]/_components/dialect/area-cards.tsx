import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DISPLAY } from "@/lib/variety/display";
import { MyDialectMark } from "./my-dialect-mark";

type Area = (typeof DISPLAY.areas)[number];

/**
 * Every dialect area, grouped by branch of the family.
 *
 * The branches are the structure, they are not ours (the atlas draws them),
 * and they turn eleven names into something a reader can hold: three groups,
 * and Basel alone on the far side of the first line. Areas that belong to no
 * single branch come last under their own heading rather than being quietly
 * filed under one of the three. Moved here from the dialect page, unchanged in
 * what it shows, when the map took over the page's top.
 */
export function AreaCards({ locale, t, mine }: { locale: Locale; t: Dictionary["dialect"]; mine: string }) {
  const byTown = (a: Area, b: Area) => Number(b.taught) - Number(a.taught) || a.town.localeCompare(b.town);
  const grouped = DISPLAY.dialectGroups.map((group) => ({
    id: group.id,
    words: t.groups[group.id as keyof typeof t.groups],
    areas: DISPLAY.areas.filter((a) => a.group === group.id).sort(byTown),
  }));
  const ungrouped = DISPLAY.areas.filter((a) => !a.group).sort(byTown);

  return (
    <div className="flex flex-col gap-10">
      {grouped.map((group) => (
        <section key={group.id} aria-labelledby={`group-${group.id}`}>
          <h3 id={`group-${group.id}`} className="font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
            {group.words.name}
          </h3>
          <p className="mb-4 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{group.words.body}</p>
          <Cards areas={group.areas} locale={locale} taughtLabel={t.taught} mine={mine} />
        </section>
      ))}
      {ungrouped.length > 0 && (
        <section aria-labelledby="group-spans">
          <h3 id="group-spans" className="font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
            {t.groupSpansTitle}
          </h3>
          <p className="mb-4 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.groupSpans}</p>
          <Cards areas={ungrouped} locale={locale} taughtLabel={t.taught} mine={mine} />
        </section>
      )}
    </div>
  );
}

function Cards({ areas, locale, taughtLabel, mine }: { areas: readonly Area[]; locale: Locale; taughtLabel: string; mine: string }) {
  return (
    <ul className="grid grid-cols-safe gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {areas.map((area) => (
        <li key={area.id}>
          <Link
            href={`${href(locale, "dialect")}/${area.id}`}
            className={`flex h-full flex-col gap-1 rounded-control border p-4 transition-colors hover:border-accent ${
              area.taught ? "border-border-strong bg-surface-raised" : "border-border-subtle"
            }`}
          >
            <span lang={DISPLAY.tag} dir={DISPLAY.dir} className="font-heading text-lg font-semibold leading-snug tracking-display text-dialect">
              {area.endonym}
            </span>
            <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{area.cantons.join(" · ")}</span>
            {area.taught && <span className="mt-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{taughtLabel}</span>}
            <MyDialectMark area={area.id} label={mine} className="mt-1 self-start" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
