import { BRIEF } from "@/lib/config/brief";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import type { SectorLocale } from "@/lib/config/sectors";
import { pageUrl } from "@/lib/config/seo";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { CopyText } from "../../manage/copy-text";

/**
 * «Does somebody else decide?»: the reader is often a nurse or a trainer, and
 * the one who signs is not. A message to forward, with the example, the
 * request, and the sheet to print where one exists (`config/brief.ts`).
 */
export function PassOn({ sector, locale, lang, dict }: { sector: string | null; locale: Locale; lang: SectorLocale; dict: Dictionary }) {
  const w = PILOT_WORDS[lang].pass;
  const text = w.text({
    page: pageUrl(locale, sector ? `organisations/${sector}` : "organisations"),
    demo: pageUrl(locale, "organisations/demo"),
    ...(sector === BRIEF.sector.id ? { brief: pageUrl(locale, "organisations/brief") } : {}),
  });
  return (
    <div lang={lang} data-pass-on>
      <h2 className="m-0 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{w.title}</h2>
      <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{w.lead}</p>
      <div className="mt-4 max-w-measure">
        <CopyText text={text} words={{ copy: w.copy, copied: dict.play.copied }} />
      </div>
    </div>
  );
}
