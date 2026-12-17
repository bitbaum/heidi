import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { Welcome } from "../../_components/review/welcome";
import { CountView } from "../../_components/shared/count-view";
import { ReviewedCount } from "../../_components/review/reviewed-count";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";
import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { minutesFor, reviewActivity, secondsPerLine, startScene } from "@/lib/domain/review/start";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "situations/review", { title: dict.nativeReview.title, description: dict.nativeReview.shareText, noindex: true });
}

/**
 * The page a native speaker is sent: every scene, to pick the one they know
 * from their own work, and read it line by line (`ReviewLines`).
 *
 * Care first. Those are the scenes an organisation's own staff can judge
 * better than anybody, and the ones a mistake costs most in.
 */
export const dynamic = "force-dynamic";

export default async function ReviewIndexPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ topic?: string | string[] }> }) {
  const course = await pageCourseData();
  const { locale: raw } = await params;
  const { topic } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.nativeReview;
  const base = href(locale, "situations");
  // `?topic=care` (from an invitation made in /manage) shows that topic only; anything else shows all.
  const only = course.domains.find((domain) => domain.id === topic);
  const domains = only ? [only] : [...course.domains].sort((a, b) => Number(b.id === "care") - Number(a.id === "care"));
  // One situation to start with, so the first thing asked is a tap, not a choice.
  const activity = dbConfigured() ? await reviewActivity(run).catch(() => null) : null;
  const titled = domains.flatMap((d) => d.scenes).filter((scene) => dict.situations.scenes[scene.id as keyof typeof dict.situations.scenes]);
  const start = startScene(titled.map((scene) => ({ id: scene.id, lines: scene.phrases.length })), activity?.answeredLines ?? new Map());
  const pace = activity ? secondsPerLine(activity.answers) : null;
  const startTitle = start ? dict.situations.scenes[start.id as keyof typeof dict.situations.scenes]?.title : undefined;

  return (
    <Shell>
      <CountView step="review:open" />
      <PageHeader title={t.title} />
      <Welcome t={t} />
      {start && startTitle && (
        <div className="mt-6 max-w-measure rounded-control border border-accent p-5" data-review-start>
          <p className="kicker">{t.start.title}</p>
          <p className="mt-1 font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{startTitle}</p>
          <p className="mt-2 text-base leading-relaxed text-fg-secondary">{t.start.lines.replace("{n}", String(start.lines))}</p>
          {pace && (
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">
              {t.start.pace.replace("{m}", String(minutesFor(start.lines, pace.seconds))).replace("{k}", String(pace.gaps))}
            </p>
          )}
          <Link href={`${base}/${start.id}/review`} className="mt-4 inline-flex min-h-11 items-center rounded-control bg-accent px-5 font-semibold text-on-accent hover:opacity-90">
            {t.start.button}
          </Link>
        </div>
      )}
      {domains.map((domain) => {
        const words = dict.situations.domains[domain.id as keyof typeof dict.situations.domains];
        return (
          <Section key={domain.id}>
            <h2 className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{words?.title}</h2>
            <ul className="mt-4 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
              {domain.scenes.map((scene) => {
                const sceneWords = dict.situations.scenes[scene.id as keyof typeof dict.situations.scenes];
                if (!sceneWords) return null;
                return (
                  <li key={scene.id} className="min-w-0">
                    <Link href={`${base}/${scene.id}/review`} className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-fg-primary hover:text-accent">
                      <span className="min-w-0 font-medium">{sceneWords.title}</span>
                      <ReviewedCount scene={scene.id} total={scene.phrases.length} label={t.progress} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>
        );
      })}
    </Shell>
  );
}
