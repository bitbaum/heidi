-- A02 + A03, the CONTRACT step (the expand steps 0059 and 0060 are live with
-- #523, and every upsert names the course: progress/store.ts, review/lines.ts,
-- review/recordings.ts). Order matters while the previous release still
-- serves: at every moment a unique constraint on the course-scoped columns
-- exists, so its ON CONFLICT never fails. Drop the old key, add the new one,
-- and only then drop the now-redundant expand index. No data is touched.
ALTER TABLE "progress_devices" DROP CONSTRAINT IF EXISTS "progress_devices_actor_id_device_id_key_pk";--> statement-breakpoint
ALTER TABLE "progress_devices" ADD CONSTRAINT "progress_devices_actor_id_device_id_course_key_pk" PRIMARY KEY("actor_id","device_id","course","key");--> statement-breakpoint
DROP INDEX IF EXISTS "progress_devices_actor_device_course_key_idx";--> statement-breakpoint
ALTER TABLE "line_reviews" DROP CONSTRAINT IF EXISTS "line_reviews_reader_scene_line_pk";--> statement-breakpoint
ALTER TABLE "line_reviews" ADD CONSTRAINT "line_reviews_reader_course_scene_line_pk" PRIMARY KEY("reader","course","scene","line");--> statement-breakpoint
DROP INDEX IF EXISTS "line_reviews_reader_course_line_idx";--> statement-breakpoint
DROP INDEX IF EXISTS "line_recordings_reader_line_idx";
