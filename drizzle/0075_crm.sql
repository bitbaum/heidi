CREATE TABLE "crm_accounts" (
	"space" text NOT NULL,
	"key" text NOT NULL,
	"name" text NOT NULL,
	"level" text NOT NULL,
	"parent_key" text,
	"segment" text NOT NULL,
	"kind" text,
	"place" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"phone" text,
	"website" text,
	"email" text,
	"size_value" integer,
	"size_unit" text,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"provenance" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" text DEFAULT 'listed' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_accounts_space_key_pk" PRIMARY KEY("space","key")
);
--> statement-breakpoint
CREATE TABLE "crm_contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"space" text NOT NULL,
	"account_key" text NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"name" text,
	"email" text,
	"phone" text,
	"provenance" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"state" text DEFAULT 'unverified' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "crm_accounts_parent" ON "crm_accounts" USING btree ("space","parent_key");--> statement-breakpoint
CREATE INDEX "crm_accounts_segment" ON "crm_accounts" USING btree ("space","segment","status");--> statement-breakpoint
CREATE INDEX "crm_contacts_account" ON "crm_contacts" USING btree ("space","account_key");