-- A02, contract step. NOT applied by this release (the deploy applies only
-- drizzle/[0-9]*.sql). Move it into drizzle/ under the next free number in a
-- release AFTER 0060_course_lines.sql and the code that upserts on
-- (reader, course, scene, line) are live on the box.
ALTER TABLE "line_reviews" DROP CONSTRAINT IF EXISTS "line_reviews_reader_scene_line_pk";--> statement-breakpoint
ALTER TABLE "line_reviews" ADD CONSTRAINT "line_reviews_reader_course_scene_line_pk" PRIMARY KEY("reader","course","scene","line");--> statement-breakpoint
DROP INDEX IF EXISTS "line_reviews_reader_course_line_idx";--> statement-breakpoint
DROP INDEX IF EXISTS "line_recordings_reader_line_idx";
