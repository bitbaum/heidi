CREATE TABLE "ai_usage" (
	"day" date NOT NULL,
	"actor_kind" text NOT NULL,
	"actor_id" text NOT NULL,
	"feature" text NOT NULL,
	"tier" text NOT NULL,
	"uses" integer DEFAULT 0 NOT NULL,
	"calls" integer DEFAULT 0 NOT NULL,
	"input_tokens" bigint DEFAULT 0 NOT NULL,
	"output_tokens" bigint DEFAULT 0 NOT NULL,
	"units" integer DEFAULT 0 NOT NULL,
	"billed_micro" bigint DEFAULT 0 NOT NULL,
	"list_micro" bigint DEFAULT 0 NOT NULL,
	"last_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_usage_day_actor_kind_actor_id_feature_tier_pk" PRIMARY KEY("day","actor_kind","actor_id","feature","tier")
);
--> statement-breakpoint
CREATE INDEX "ai_usage_actor_idx" ON "ai_usage" USING btree ("actor_id","feature");--> statement-breakpoint
CREATE INDEX "ai_usage_day_tier_idx" ON "ai_usage" USING btree ("day","tier");