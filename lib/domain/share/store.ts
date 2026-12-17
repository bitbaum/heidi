import type { Run } from "../../db/run.ts";
import { phraseKey, slugOf } from "./phrase.ts";

/**
 * The public phrase pages (`shared_phrases`). A row is the phrase, its
 * meaning, the language of the meaning and the site language it was shared
 * from, and when. NO account, no conversation, no address (SH06): deleting
 * an account has nothing here to delete, because nothing here is theirs.
 *
 * One row per phrase and course (SH03): the same phrase shared twice, however
 * it was typed, returns the page that already exists.
 */
export type SharedPhrase = { slug: string; course: string; phrase: string; meaning: string; meaningLang: string; locale: string; createdAt: string };

export type ShareStore = {
  publish(input: { course: string; phrase: string; meaning: string; meaningLang: string; locale: string }): Promise<SharedPhrase>;
  get(slug: string): Promise<SharedPhrase | null>;
};

function row(r: Record<string, unknown>): SharedPhrase {
  return {
    slug: String(r.slug),
    course: String(r.course),
    phrase: String(r.phrase),
    meaning: String(r.meaning),
    meaningLang: String(r.meaning_lang),
    locale: String(r.locale),
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  };
}

export function postgresShareStore(run: Run): ShareStore {
  return {
    async publish({ course, phrase, meaning, meaningLang, locale }) {
      const key = phraseKey(phrase);
      const [existing] = await run(`select * from shared_phrases where course = $1 and phrase_key = $2 and status = 'published'`, [course, key]);
      if (existing) return row(existing);
      const base = slugOf(phrase);
      // A different phrase with the same letters ("Grüezi!" and "Grüezi?" are one key; "Grüezi" and "Gruezi" are not) takes the next free suffix.
      for (let n = 1; n < 50; n++) {
        const slug = n === 1 ? base : `${base}-${n}`;
        const [made] = await run(
          `insert into shared_phrases (slug, course, phrase_key, phrase, meaning, meaning_lang, locale) values ($1, $2, $3, $4, $5, $6, $7)
           on conflict do nothing returning *`,
          [slug, course, key, phrase, meaning, meaningLang, locale],
        );
        if (made) return row(made);
        const [raced] = await run(`select * from shared_phrases where course = $1 and phrase_key = $2 and status = 'published'`, [course, key]);
        if (raced) return row(raced);
      }
      throw new Error("no free slug");
    },
    async get(slug) {
      const [r] = await run(`select * from shared_phrases where slug = $1 and status = 'published'`, [slug]);
      return r ? row(r) : null;
    },
  };
}
