CREATE TABLE "crm_segments" (
	"space" text NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	"profile" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_segments_space_id_pk" PRIMARY KEY("space","id")
);
--> statement-breakpoint
ALTER TABLE "crm_accounts" ADD COLUMN "facts" jsonb DEFAULT '[]'::jsonb NOT NULL;