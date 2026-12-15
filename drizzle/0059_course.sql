-- A03, expand step: progress records unique per course. Additive only; the old
-- primary key stays until the contract step (docs/plumbing-architecture.md §3).
CREATE UNIQUE INDEX IF NOT EXISTS "progress_devices_actor_device_course_key_idx" ON "progress_devices" USING btree ("actor_id","device_id","course","key");
