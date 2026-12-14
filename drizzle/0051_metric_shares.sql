CREATE TABLE "metric_shares" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"lens" text NOT NULL,
	"token_hash" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"last_used_at" timestamp with time zone,
	"uses" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cost_entries" ADD COLUMN "detail" jsonb;--> statement-breakpoint
CREATE UNIQUE INDEX "metric_shares_token_idx" ON "metric_shares" USING btree ("token_hash");