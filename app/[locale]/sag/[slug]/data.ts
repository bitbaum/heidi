import { cache } from "react";
import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { isSlug, sharePagesOn } from "@/lib/domain/share/phrase";
import { postgresShareStore, type SharedPhrase } from "@/lib/domain/share/store";

/** The page's phrase, once per request (the page, its metadata and its card all ask). Null: off, absent or taken down. */
export const sharedPhrase = cache(async (slug: string): Promise<SharedPhrase | null> => {
  if (!sharePagesOn() || !dbConfigured() || !isSlug(slug)) return null;
  return postgresShareStore(run).get(slug).catch(() => null);
});
