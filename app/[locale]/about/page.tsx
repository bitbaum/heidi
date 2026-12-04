import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href, navGroups, NAV_SECTIONS } from "@/lib/i18n/routes";
import { NavCard } from "../_components/shell/nav-card";
import Link from "next/link";
import { NumberedList, Section, Shell } from "../_components/shell/page-shell";
import { StatStrip } from "../_components/paper/figures";
import { INVENTORY } from "@/lib/domain/inventory/current";
import { Scene, SCENE_ACTION, leadParts } from "../_components/shared/scene";
import { pageMetadata } from "@/lib/config/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "about", { title: dict.about.title, description: dict.about.lead });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.about;
  const [leadFirst, leadRest] = leadParts(t.lead);
  // Every page about the project except this one.
  const projectPages = (navGroups().find((g) => g.group === "about")?.routes ?? []).filter((r) => r.key !== "about");

  return (
    <>
      {/* The glacier: something large, made slowly, in the open. The page's
          name, one line, and the way to the thing itself. */}
      <Scene
        light="aletschDay"
        dark="alpsNight"
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={dict.nav.about}
        title={t.title}
        lead={leadFirst}
        position="45% 50%"
      >
        <Link href={href(locale, "chat")} className={SCENE_ACTION}>
          {dict.home.ctaTry}
          <span aria-hidden="true">→</span>
        </Link>
      </Scene>
    <Shell>
      {leadRest && <p className="mb-0 max-w-measure pt-12 text-lead leading-relaxed text-fg-secondary sm:pt-16">{leadRest}</p>}

      {/* WHAT EXISTS TODAY, in four counted numbers, each a door to the thing
          counted. «Über Heidi» said who and why and never how much there is. */}
      <StatStrip
        locale={locale}
        t={{ topics: dict.nav.grammar, words: dict.nav.vocabulary, scenes: dict.nav.situations, questions: dict.nav.practice, caption: "" }}
        counts={{ topics: INVENTORY.grammar.topics, words: INVENTORY.vocabulary.words, scenes: INVENTORY.situations.scenes, questions: INVENTORY.questions }}
      />

      {/*
        THE HUB. The menu's one entry «Über Heidi» lands here, so this is where
        every page about the project is listed — how it works, what we have
        said, who is behind it — in the same cards the header's panels use.
        Straight from the route table: a new page about the project appears
        here by existing.
      */}
      <Section id="pages">
        <div className="grid grid-cols-safe gap-8 lg:grid-cols-3 lg:gap-6">
          {NAV_SECTIONS.map((section) => (
            <nav key={section} aria-labelledby={`about-${section}`} className="min-w-0">
              <h3 id={`about-${section}`} className="font-mono text-caption uppercase tracking-caps text-fg-muted">
                {dict.nav.sections[section]}
              </h3>
              <ul className="mt-3 flex flex-col gap-2">
                {projectPages
                  .filter((route) => route.section === section)
                  .map((route) => (
                    <li key={route.key} className="min-w-0">
                      <NavCard route={route} locale={locale} dict={dict} />
                    </li>
                  ))}
              </ul>
            </nav>
          ))}
        </div>
      </Section>

      <Section>
        <NumberedList items={t.sections} />
      </Section>

      <Section title={dict.vision.title} id="vision">
        <p className="max-w-measure text-lg leading-relaxed text-fg-secondary">{dict.vision.lead}</p>
        <div className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {dict.vision.points.map((p, i) => (
            <article key={p.title}>
              <div className="mb-3 font-mono text-caption uppercase tracking-caps text-fg-muted">
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="font-heading text-xl font-semibold leading-tight tracking-display text-fg-primary">
                {p.title}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-fg-secondary">{p.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 max-w-measure border-l-2 border-accent pl-4 text-base leading-relaxed text-fg-primary">
          {dict.vision.closing}
        </p>
      </Section>
    </Shell>
    </>
  );
}
