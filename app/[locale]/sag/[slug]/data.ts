import { cache } from "react";
import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { isSlug, sharePagesOn } from "@/lib/domain/share/phrase";
import { postgresShareStore, type SharedPhrase } from "@/lib/domain/share/store";
import { courseById } from "@/lib/course/registry";
import { displayFor, type DisplayVariety } from "@/lib/variety/display";

/** The page's phrase, once per request (the page, its metadata and its card all ask). Null: off, absent or taken down. */
export const sharedPhrase = cache(async (slug: string): Promise<SharedPhrase | null> => {
  if (!sharePagesOn() || !dbConfigured() || !isSlug(slug)) return null;
  return postgresShareStore(run).get(slug).catch(() => null);
});

/**
 * The course a shared phrase was said in, projected: a page belongs to the
 * course it was shared from (`shared_phrases.course`), whatever course the
 * person opening it is in. Null for a course this build no longer has.
 */
export function phraseDisplay(page: Pick<SharedPhrase, "course">): DisplayVariety | null {
  const course = courseById(page.course);
  return course ? displayFor(course) : null;
}
