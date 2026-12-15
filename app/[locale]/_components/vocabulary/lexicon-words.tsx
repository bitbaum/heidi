import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DISPLAY } from "@/lib/variety/display";
import { LEXICON, REFERENCE_PLACE } from "@/lib/lexicon/all";
import { conceptsFor, shippable, type LexForm } from "@/lib/lexicon/forms";
import { playable } from "@/lib/lexicon/audio";
import { SOURCES, type SourceId } from "@/lib/research/sources";
import { NotRight } from "../review/not-right";
import { PlayAudio } from "./play-audio";

/** The places as the sources name them, with the dialect region each stands for. Names, not translated. */
const PLACE_LABEL: Readonly<Record<string, string>> = {
  Schaan: "Oberland · Schaan",
  Mauren: "Unterland · Mauren",
  Triesenberg: "Triesenberg · Walser",
};

/**
 * An area's words from the shared word list (`lib/lexicon`), for an area the
 * Swiss atlas does not cover: Liechtenstein. The reference place's form is
 * large (owner decision: the Oberland); the other places follow, small, as
 * notes. A play button appears only for a recording that is in the build.
 */
export function LexiconWords({
  area,
  t,
  notRightT,
  whyHref,
}: {
  area: string;
  t: Dictionary["vocabulary"]["dialects"];
  notRightT: Dictionary["notRight"];
  whyHref: string;
}) {
  const order = REFERENCE_PLACE[area] ?? [];
  const rows = conceptsFor(LEXICON, area)
    .map(({ concept, forms }) => ({ concept, forms: forms.filter(shippable) }))
    .filter((r) => r.forms.length > 0);
  if (rows.length === 0) return null;
  const sources = [...new Set(rows.flatMap((r) => r.forms.flatMap((f) => f.evidence.map((e) => e.source))))];
  const audioOf = (f: LexForm) => f.evidence.find((e) => e.audio && playable(e.audio))?.audio;
  const [ref, ...rest] = order;

  return (
    <section className="mt-8" data-lexicon-words>
      <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{fill(t.lexiconLead, { n: String(rows.length) })}</p>
      <ul className="m-0 mt-6 flex list-none flex-col p-0">
        {rows.map(({ concept, forms }) => {
          const byPlace = (place: string) => forms.filter((f) => f.place === place);
          const main = ref ? byPlace(ref) : forms;
          return (
            <li key={concept.id} className="min-w-0 border-b border-border-subtle py-3">
              <div className="flex min-w-0 items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {main.map((f) => {
                      const audio = audioOf(f);
                      return (
                        <span key={f.text} className="inline-flex items-center gap-2">
                          <span lang={DISPLAY.tag} dir={DISPLAY.dir} className="font-heading text-xl font-semibold text-dialect">{f.text}</span>
                          {audio && <PlayAudio src={audio} label={`${t.listen}: ${f.text}`} />}
                        </span>
                      );
                    })}
                    {ref && <span className="font-mono text-caption text-fg-muted">{PLACE_LABEL[ref] ?? ref}</span>}
                  </p>
                  <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
                    {rest.map((place) => {
                      const here = byPlace(place);
                      if (here.length === 0) return null;
                      return (
                        <li key={place} className="flex min-w-0 flex-wrap items-center gap-x-2 text-sm text-fg-secondary">
                          <span className="font-mono text-caption text-fg-muted">{PLACE_LABEL[place] ?? place}</span>
                          {here.map((f, i) => {
                            const audio = audioOf(f);
                            return (
                              <span key={f.text} className="inline-flex items-center gap-2">
                                <span lang={DISPLAY.tag} dir={DISPLAY.dir} className="font-medium text-dialect">{f.text}{i < here.length - 1 ? "," : ""}</span>
                                {audio && <PlayAudio src={audio} label={`${t.listen}: ${f.text}`} />}
                              </span>
                            );
                          })}
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <p lang={DISPLAY.bridgeTag} className="m-0 shrink-0 text-right text-sm text-fg-secondary">{concept.meaning}</p>
              </div>
              <NotRight target={{ kind: "lexicon", key: concept.id }} t={notRightT} whyHref={whyHref} />
            </li>
          );
        })}
      </ul>
      <p className="mt-6 max-w-measure text-sm leading-relaxed text-fg-muted">
        {t.lexiconNote}{" "}
        {sources.map((id, i) => {
          const s = SOURCES[id as SourceId];
          return (
            <span key={id}>
              {i > 0 && " · "}
              <a href={s.url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
                {s.title}
              </a>
            </span>
          );
        })}
      </p>
    </section>
  );
}
