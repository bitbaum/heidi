/**
 * THE SHARED REGIONAL-FORM LAYER (A04).
 *
 * Swiss German dialects share many forms and differ in some. A course needs
 * to say three different things about a form of a neighbouring variety, and
 * until now it could only say one of them by accident:
 *
 *   own        the course teaches it (its pack's vocabulary and paradigms);
 *   shared     reviewed material says the form is also right in THIS course,
 *              in place of the form taught: it is ACCEPTED when typed, never
 *              printed instead of the taught one;
 *   comparison the form is shown to the learner as another region's way of
 *              saying it («in Bern: …»). Shown, never accepted: a comparison
 *              that slipped into the answer bank would mark a Bernese form
 *              right in a Zurich exercise, which is the contamination the
 *              course boundary exists to stop.
 *
 * One entry is one form, with every course it is accepted in and every
 * course it is only compared in, and the source that says so. A form cannot
 * be both in one course: `regionalProblems` refuses it, and a test runs it
 * over the shipped layer.
 *
 * SHIPS EMPTY. Nothing here is invented: a form enters with its source and
 * a speaker's review, like every other line of a course.
 */

/** A form of a variety, as one or more courses treat it. Courses are named by their pack's tag. */
export type RegionalForm = {
  form: string;
  /** Per course that accepts it: the taught form it may stand in for. Two or more courses make it `shared`. */
  accepted: Readonly<Record<string, string>>;
  /** Courses that only show it beside their own form, as another region's. Never accepted there. */
  comparedIn?: readonly string[];
  /** Where the form and its regions are documented (atlas map, dictionary entry). */
  source: string;
  /** Who reviewed it as a speaker, when one has. */
  reviewedBy?: string;
};

export const REGIONAL_FORMS: readonly RegionalForm[] = [];

/** The forms a course accepts in place of `taught`, besides `taught` itself. Comparisons are never among them. */
export function acceptedAlternatives(packTag: string, taught: string, layer: readonly RegionalForm[] = REGIONAL_FORMS): string[] {
  const key = taught.trim().toLocaleLowerCase();
  return layer
    .filter((entry) => !entry.comparedIn?.includes(packTag) && entry.accepted[packTag]?.trim().toLocaleLowerCase() === key)
    .map((entry) => entry.form);
}

/** The forms a course shows as another region's, beside its own: for display, never for marking. */
export function comparisonsIn(packTag: string, layer: readonly RegionalForm[] = REGIONAL_FORMS): RegionalForm[] {
  return layer.filter((entry) => entry.comparedIn?.includes(packTag));
}

/** Whether a form is shared: accepted by more than one course. */
export function isShared(entry: RegionalForm): boolean {
  return Object.keys(entry.accepted).length > 1;
}

/** What is wrong with a layer: a form both accepted and compared in one course, or with no source. */
export function regionalProblems(layer: readonly RegionalForm[]): string[] {
  const out: string[] = [];
  for (const entry of layer) {
    for (const tag of entry.comparedIn ?? []) if (tag in entry.accepted) out.push(`${entry.form}: accepted and compared in ${tag}`);
    if (!entry.source.trim()) out.push(`${entry.form}: no source`);
    if (Object.keys(entry.accepted).length === 0 && (entry.comparedIn ?? []).length === 0) out.push(`${entry.form}: belongs to no course`);
  }
  return out;
}
