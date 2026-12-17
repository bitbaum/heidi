CREATE TABLE "activity_days" (
	"day" date NOT NULL,
	"actor_id" text NOT NULL,
	"surface" text NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	CONSTRAINT "activity_days_day_actor_id_surface_pk" PRIMARY KEY("day","actor_id","surface")
);
--> statement-breakpoint
CREATE TABLE "ai_model_days" (
	"day" date NOT NULL,
	"feature" text NOT NULL,
	"tier" text NOT NULL,
	"model" text NOT NULL,
	"calls" integer DEFAULT 0 NOT NULL,
	"served_first" integer DEFAULT 0 NOT NULL,
	"fell_back" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ai_model_days_day_feature_tier_model_pk" PRIMARY KEY("day","feature","tier","model")
);
--> statement-breakpoint
CREATE TABLE "funnel_counts" (
	"day" date NOT NULL,
	"step" text NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"audience" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "funnel_counts_day_step_course_audience_pk" PRIMARY KEY("day","step","course","audience")
);
--> statement-breakpoint
CREATE INDEX "activity_days_actor_idx" ON "activity_days" USING btree ("actor_id");