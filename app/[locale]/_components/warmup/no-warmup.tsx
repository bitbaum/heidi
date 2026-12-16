import Link from "next/link";

/**
 * The warm-up's place for a course that has none (`warmup/items.ts`): its
 * question as the heading, and practice as the way to find out. Not a
 * redirect: the warm-up streams under its loading screen, which can no longer
 * change the status (`i18n/loading-routes.test.ts`).
 */
export function NoWarmup({ practiceHref, label }: { practiceHref: string; label: string }) {
  return (
    <div className="pb-16 pt-8" data-no-warmup>
      <Link href={practiceHref} className="inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90 sm:w-auto sm:min-w-64">
        {label}
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
