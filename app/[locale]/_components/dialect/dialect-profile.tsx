import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Cell } from "@/lib/dialects/register";
import { mark } from "@/lib/dialects/pure";
import { Form } from "./dialect-forms";

/**
 * One dialect, as a learner meets it: where, how the ear recognises it, and
 * what that means for following it.
 *
 * THE SAME SHAPE on the overview (seven of these) and on the area's own
 * page (one), so a dialect never looks like two different things. The three
 * forms are register cells, each beside the Zurich form it differs from, the
 * differing letters in red; the two sentences are the dictionaries', and the
 * sources they rest on are listed on the page.
 */
export function DialectProfile({
  name,
  nameHref,
  words,
  forms,
  tag,
  taught,
  t,
  links,
  intro = true,
}: {
  name: string;
  /** Where the name leads, on the overview. Absent on the area's own page. */
  nameHref?: string;
  words: { where: string; follow: string };
  /** Three rows: the area's cell and the taught area's for the same item. */
  forms: readonly { item: string; theirs: Cell; ours: Cell }[];
  tag: string;
  /** This is the variety the course teaches: no comparison, a mark instead. */
  taught: boolean;
  t: Dictionary["dialects"];
  links?: React.ReactNode;
  /** The name and the «where» sentence. Off on the area's own page, whose header already says both. */
  intro?: boolean;
}) {
  const labels = { notAttested: t.notAttested, also: t.also };
  return (
    <article className="grid grid-cols-safe gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        {intro && (
          <>
        <h3 lang={tag} className="font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">
          {nameHref ? (
            <Link href={nameHref} className="underline-offset-4 hover:text-accent hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        {taught && <p className="mb-0 mt-2 inline-block rounded-control bg-action px-2.5 py-0.5 text-sm font-medium text-on-action">{t.referenceMark}</p>}
        <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{words.where}</p>
          </>
        )}
        <p className={`kicker mb-0 ${intro ? "mt-5" : ""}`}>{t.understand}</p>
        <p className="mb-0 mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{words.follow}</p>
        {links && <div className="mt-4 flex flex-wrap gap-x-6">{links}</div>}
      </div>

      <div className="min-w-0">
        <p className="kicker mb-2">{t.recognise}</p>
        <ul className="flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
          {forms.map(({ item, theirs, ours }) => {
            const marked = !taught && theirs.form && ours.form && theirs.form !== ours.form ? mark(theirs.form, ours.form) : undefined;
            return (
              <li key={item} className="grid grid-cols-safe gap-1 py-3 xs:grid-cols-[7rem_minmax(0,1fr)] xs:gap-4">
                <span className="kicker pt-1.5">{(t.items as Record<string, string>)[item]}</span>
                <span className="min-w-0">
                  <Form cell={theirs} marked={marked?.a} tag={tag} labels={labels} size="md" />
                  {!taught && ours.form && (
                    <span className="mt-0.5 block text-sm text-fg-muted">
                      {t.zurichSays.split("{form}")[0]}
                      <span lang={tag}>
                        {marked ? (
                          <>
                            {marked.b[0]}
                            <span className="text-fg-primary underline decoration-accent decoration-2 underline-offset-2">{marked.b[1]}</span>
                            {marked.b[2]}
                          </>
                        ) : (
                          ours.form
                        )}
                      </span>
                      {t.zurichSays.split("{form}")[1]}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
