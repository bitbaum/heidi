CREATE TABLE "investor_links" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"interest" text DEFAULT 'invest' NOT NULL,
	"token" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"last_opened_at" timestamp with time zone,
	"opens" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "investor_links_token_idx" ON "investor_links" USING btree ("token");