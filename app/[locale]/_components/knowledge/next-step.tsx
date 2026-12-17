"use client";

import Link from "next/link";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { href } from "@/lib/i18n/routes";
import type { Step } from "@/lib/domain/progress/plan";
import type { SituationKit } from "../situations/situation-kit";
import { ActionLink, BUTTON, actionLabel } from "./drill-link";
import type { KnowledgeKit } from "./knowledge-kit";
import { useKnowledge, type Knowledge } from "./use-knowledge";

type Kit = Pick<KnowledgeKit, "names" | "areas" | "t" | "locale" | "tag">;

/** How many slipping words the step spells out before «…». */
const WORDS_SHOWN = 4;

/** What a step is about, and why it is the one, in the reader's language. */
export function describeStep(kit: Kit, step: Step): { title: string; why: string; words?: string } {
  const { t, locale } = kit;
  const why = step.why;
  const scene = (ref: string) => kit.names[`scene:${ref}`]?.title ?? ref;
  switch (why.kind) {
    case "shaky":
      return { title: scene(why.ref), why: plural(t.why.shaky, why.lines, locale) };
    case "situation": {
      const text =
        why.reason === "started"
          ? fill(t.why.started, { done: String(why.done), of: String(why.of) })
          : why.reason === "due"
            ? plural(t.why.due, why.due, locale)
            : why.reason === "first"
              ? fill(t.why.first, { area: kit.areas[why.area] ?? why.area })
              : t.why[why.reason];
      return { title: scene(why.ref), why: text };
    }
    case "topic":
      return { title: kit.names[`topic:${why.ref}`]?.title ?? why.ref, why: plural(t.why.topic, why.missed, locale) };
    case "words":
      return {
        title: t.next.wordsTitle,
        why: plural(t.why.words, why.words.length, locale),
        words: `${why.words.slice(0, WORDS_SHOWN).join(", ")}${why.words.length > WORDS_SHOWN ? ", …" : ""}`,
      };
  }
}

/**
 * «Dein nächster Schritt»: ONE thing to do, why it is that one, one button —
 * and at most two quieter alternatives. The same component on «Was du kannst»
 * and on the personal page, fed by the same plan (`planOf`), so the two never
 * name different steps.
 */
export function NextStepCard({ kit, knowledge, allHref, headingId = "next-step", quiet = false }: { kit: Kit; knowledge: Knowledge; allHref?: string; headingId?: string; quiet?: boolean }) {
  // Under the one next action (L01) this card's button is outlined, not a second filled one.
  const primary = quiet ? BUTTON.secondary : BUTTON.primary;
  const { t, locale } = kit;
  if (!knowledge.ready) return <div className="min-h-48" aria-hidden="true" />;
  const next = knowledge.next;
  const main = next ? describeStep(kit, next) : null;

  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <h2 id={headingId} className="kicker mb-3 font-normal">
        {t.next.title}
      </h2>
      {next && main ? (
        <div className="min-w-0">
          <p className="mb-0 font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{main.title}</p>
          <p className="mb-0 mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">
            {main.why}
            {main.words && (
              <>
                {" "}
                <span lang={kit.tag} className="text-fg-primary">
                  {main.words}
                </span>
              </>
            )}
          </p>
          <p className="mb-0 mt-4">
            <ActionLink locale={locale} action={next.action} className={primary}>
              {actionLabel(t, next.action)}
            </ActionLink>
          </p>
        </div>
      ) : (
        <div className="min-w-0">
          <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-primary">{t.next.none}</p>
          <p className="mb-0 mt-4">
            <Link href={href(locale, "practice")} className={primary}>
              {t.next.noneAct}
            </Link>
          </p>
        </div>
      )}

      {knowledge.also.length > 0 && (
        <div className="mt-6 min-w-0">
          <h3 className="mb-1 text-sm font-normal text-fg-secondary">{t.next.also}</h3>
          <ul className="divide-y divide-border-subtle border-y border-border-subtle">
            {knowledge.also.map((step, i) => {
              const d = describeStep(kit, step);
              return (
                <li key={i} className="min-w-0">
                  <ActionLink locale={locale} action={step.action} className="group flex min-h-12 min-w-0 items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-medium leading-snug text-fg-primary">{d.title}</span>
                      <span className="block text-sm leading-snug text-fg-secondary">{d.why}</span>
                    </span>
                    <span className="max-w-[40%] shrink-0 text-right text-sm font-medium text-fg-secondary group-hover:text-fg-primary">
                      {actionLabel(t, step.action)} <span aria-hidden="true">→</span>
                    </span>
                  </ActionLink>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {allHref && (
        <p className="mb-0 mt-4">
          <Link href={allHref} className="text-base font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2">
            {t.card.all} <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </section>
  );
}

/** The card where the page is not: the personal page. Reads the learner itself. */
export function NextStep({ kit, situations, quiet = false }: { kit: KnowledgeKit; situations: Pick<SituationKit, "outlines" | "warmupScenes" | "warmupLadder">; quiet?: boolean }) {
  const knowledge = useKnowledge(kit, situations);
  return <NextStepCard kit={kit} knowledge={knowledge} allHref={href(kit.locale, "progress")} quiet={quiet} />;
}
