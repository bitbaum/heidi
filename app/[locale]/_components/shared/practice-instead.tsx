import Link from "next/link";

/**
 * Practice, where a course has none of what a page offers yet: the warm-up of
 * a course whose bank has none of its lines (`warmup/items.ts`), the grammar
 * of a course whose pack has written no topics. The page keeps its heading
 * and leads to the one thing that course does have. Not a redirect: those
 * pages stream under a loading screen, which can no longer change the status
 * (`i18n/loading-routes.test.ts`).
 */
export function PracticeInstead({ practiceHref, label }: { practiceHref: string; label: string }) {
  return (
    <div className="pb-16 pt-8" data-practice-instead>
      <Link href={practiceHref} className="inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90 sm:w-auto sm:min-w-64">
        {label}
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
