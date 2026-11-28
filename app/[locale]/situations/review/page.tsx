import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { DOMAINS } from "@/lib/situations/display";
import { Welcome } from "../../_components/review/welcome";
import { CountView } from "../../_components/shared/count-view";
import { ReviewedCount } from "../../_components/review/reviewed-count";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "situations/review", { title: dict.nativeReview.title, description: dict.nativeReview.shareText, noindex: true });
}

/**
 * The page a native speaker is sent: every scene, to pick the one they know
 * from their own work, and read it line by line (`ReviewLines`).
 *
 * Care first. Those are the scenes an organisation's own staff can judge
 * better than anybody, and the ones a mistake costs most in.
 */
export default async function ReviewIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.nativeReview;
  const base = href(locale, "situations");
  const domains = [...DOMAINS].sort((a, b) => Number(b.id === "care") - Number(a.id === "care"));

  return (
    <Shell>
      <CountView step="review:open" />
      <PageHeader title={t.title} />
      <Welcome t={t} />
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
