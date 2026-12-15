-- Schema snapshot step, no statements (2026-12-15).
-- drizzle/meta/0064_snapshot.json records the schema after 0054-0063, which
-- were written by hand in one combined change; the box applies those files by
-- name (apply-schema.sh). This file exists so drizzle-kit's journal and the
-- files agree, and the next `pnpm run db:generate` diffs from here.
SELECT 1;
