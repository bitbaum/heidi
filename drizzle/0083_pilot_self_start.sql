ALTER TABLE "org_requests" ADD COLUMN "start_token" text;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "request_id" uuid;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "stopped_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "lead_mails" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "mailed" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "org_requests" ADD CONSTRAINT "org_requests_start_token_unique" UNIQUE("start_token");