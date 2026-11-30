ALTER TABLE "org_requests" ADD COLUMN "reply_text" text;--> statement-breakpoint
ALTER TABLE "org_requests" ADD COLUMN "replied_at" timestamp with time zone;