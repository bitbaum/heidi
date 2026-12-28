import type { OrgWords } from "@/lib/i18n/dictionaries/org-course";
import type { Voice } from "@/lib/domain/orgs/voice";

const PICK = "flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border-strong px-4 text-base text-fg-primary has-checked:bg-surface-raised has-checked:font-semibold";

/** Two questions about the course, and who sees the answers said before they are given (`lib/domain/orgs/voice.ts`). */
export function TeamVoiceForm({ action, given, w }: { action: (form: FormData) => Promise<void>; given: Voice; w: OrgWords["voice"] }) {
  const answered = given.helps !== null;
  const ask = (name: string, legend: string, options: readonly { value: string; label: string; on: boolean }[]) => (
    <fieldset className="m-0 border-0 p-0">
      <legend className="p-0 text-base text-fg-primary">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-3">
        {options.map((o) => (
          <label key={o.value} className={PICK}>
            <input type="radio" name={name} value={o.value} required defaultChecked={o.on} className="size-5" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
  return (
    <section data-team-voice={answered ? "given" : "asked"} className="max-w-measure">
      <h2 className="m-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{w.title}</h2>
      <p className="m-0 mt-1 text-sm text-fg-secondary">{w.who}</p>
      <form action={action} className="mt-4 flex flex-col gap-5">
        {ask("helps", w.helps, [
          { value: "yes", label: w.yes, on: given.helps === "yes" },
          { value: "some", label: w.some, on: given.helps === "some" },
          { value: "no", label: w.no, on: given.helps === "no" },
        ])}
        {ask("goesOn", w.goOn, [
          { value: "1", label: w.goOnYes, on: given.goesOn === true },
          { value: "0", label: w.goOnNo, on: given.goesOn === false },
        ])}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised">{w.send}</button>
          {answered && <p role="status" className="m-0 text-base text-fg-primary">{w.thanks}</p>}
        </div>
      </form>
    </section>
  );
}
