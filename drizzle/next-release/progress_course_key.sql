-- A03, contract step. NOT applied by this release: the deploy applies only
-- drizzle/[0-9]*.sql. Move it into drizzle/ under the next free number in a
-- release AFTER 0059_course.sql and the code that upserts on
-- (actor_id, device_id, course, key) are live on the box
-- (docs/plumbing-architecture.md §3, "Progress keyed by course").
ALTER TABLE "progress_devices" DROP CONSTRAINT IF EXISTS "progress_devices_actor_id_device_id_key_pk";--> statement-breakpoint
ALTER TABLE "progress_devices" ADD CONSTRAINT "progress_devices_actor_id_device_id_course_key_pk" PRIMARY KEY("actor_id","device_id","course","key");--> statement-breakpoint
DROP INDEX IF EXISTS "progress_devices_actor_device_course_key_idx";
