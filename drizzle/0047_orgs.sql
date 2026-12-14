CREATE TABLE "org_members" (
	"org_id" uuid NOT NULL,
	"actor_id" text NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"display_name" text NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"left_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "organisations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"sector" text NOT NULL,
	"seats" integer NOT NULL,
	"pass_days" integer NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"admin_token" text,
	"join_token" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organisations_admin_token_unique" UNIQUE("admin_token"),
	CONSTRAINT "organisations_join_token_unique" UNIQUE("join_token")
);
--> statement-breakpoint
ALTER TABLE "study_groups" ADD COLUMN "org_id" uuid;--> statement-breakpoint
ALTER TABLE "org_members" ADD CONSTRAINT "org_members_org_id_organisations_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "org_members_once_idx" ON "org_members" USING btree ("org_id","actor_id");--> statement-breakpoint
CREATE INDEX "org_members_actor_idx" ON "org_members" USING btree ("actor_id");