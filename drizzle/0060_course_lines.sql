-- A02: a native speaker's verdict and recording name the course whose line was
-- shown (a scene id is a blueprint every course shares). Expand step only, as
-- for progress_devices in 0059: the old keys stay until the contract step in
-- drizzle/next-release/line_course_key.sql.
ALTER TABLE "line_reviews" ADD COLUMN "course" text DEFAULT 'gsw-zh' NOT NULL;--> statement-breakpoint
ALTER TABLE "line_recordings" ADD COLUMN "course" text DEFAULT 'gsw-zh' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "line_reviews_reader_course_line_idx" ON "line_reviews" USING btree ("reader","course","scene","line");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "line_recordings_reader_course_line_idx" ON "line_recordings" USING btree ("reader","course","scene","line");
