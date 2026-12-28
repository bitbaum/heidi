CREATE TABLE "org_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" uuid NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"side" text NOT NULL,
	"kind" text NOT NULL,
	"body" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "org_requests" ADD COLUMN "start_reminded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "org_messages" ADD CONSTRAINT "org_messages_org_id_organisations_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "org_messages_org_idx" ON "org_messages" USING btree ("org_id","at");