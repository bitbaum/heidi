CREATE TABLE "revenue_ledger" (
	"id" text PRIMARY KEY NOT NULL,
	"actor_id" text,
	"subscription_id" text,
	"source" text NOT NULL,
	"plan_id" text,
	"amount" bigint NOT NULL,
	"currency" text NOT NULL,
	"covers_from" timestamp with time zone NOT NULL,
	"covers_until" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "spend_ledger" ADD COLUMN "payer" text DEFAULT 'heidi' NOT NULL;--> statement-breakpoint
ALTER TABLE "spend_ledger" ADD COLUMN "tier" text;--> statement-breakpoint
ALTER TABLE "spend_ledger" ADD COLUMN "models" text;--> statement-breakpoint
CREATE INDEX "revenue_ledger_actor_idx" ON "revenue_ledger" USING btree ("actor_id","covers_until");--> statement-breakpoint
CREATE INDEX "revenue_ledger_sub_idx" ON "revenue_ledger" USING btree ("subscription_id");