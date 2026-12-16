ALTER TABLE "checks" ADD COLUMN "kind" text DEFAULT 'read' NOT NULL;--> statement-breakpoint
ALTER TABLE "checks" ADD COLUMN "variant" text;--> statement-breakpoint
ALTER TABLE "checks" ADD COLUMN "replays" integer;--> statement-breakpoint
ALTER TABLE "checks" ADD COLUMN "correct" jsonb;