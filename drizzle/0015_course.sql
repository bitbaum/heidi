ALTER TABLE "certificates" ADD COLUMN "course" text DEFAULT 'gsw-zh' NOT NULL;--> statement-breakpoint
ALTER TABLE "entitlements" ADD COLUMN "course" text DEFAULT 'gsw-zh' NOT NULL;--> statement-breakpoint
ALTER TABLE "progress_devices" ADD COLUMN "course" text DEFAULT 'gsw-zh' NOT NULL;