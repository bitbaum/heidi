/**
 * Steps in an order, drawn as a path: a numbered stop for each and a line
 * through them, so the order is seen before a word is read.
 *
 * One shape for every "first this, then that" on the pages about Heidi (the
 * learning loop on the home and method pages, how a pilot starts on a sector
 * page): they were ruled lists, which is how unrelated things look.
 *
 * `across` lays the stops side by side from `lg`, for a path of short lines
 * with the page's whole width to itself; otherwise it runs down.
 */
export function PathSteps({
  steps,
  across = false,
  lang,
}: {
  steps: ReadonlyArray<{ title?: string; body: string }>;
  across?: boolean;
  lang?: string;
}) {
  return (
    <ol
      lang={lang}
      data-path-steps
      className={`relative m-0 grid list-none grid-cols-safe gap-x-6 gap-y-6 p-0 before:absolute before:bottom-4 before:left-4 before:top-4 before:w-px before:bg-border-strong ${
        across ? "lg:grid-cols-5 lg:before:bottom-auto lg:before:right-4 lg:before:h-px lg:before:w-auto" : ""
      }`}
    >
      {steps.map((step, i) => (
        <li key={step.title ?? step.body} className={`relative flex min-w-0 items-start gap-4 ${across ? "lg:flex-col" : ""}`}>
          <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-action font-mono text-caption text-on-action">{i + 1}</span>
          <div className={`min-w-0 ${across ? "pt-1 lg:pt-0" : "pt-1"}`}>
            {step.title && <h3 className="font-heading text-lg font-semibold leading-snug text-fg-primary">{step.title}</h3>}
            <p className={`mb-0 max-w-measure text-base leading-relaxed ${step.title ? "mt-1 text-fg-secondary" : "text-fg-primary"}`}>{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
