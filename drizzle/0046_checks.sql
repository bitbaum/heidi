CREATE TABLE "checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"domain" text NOT NULL,
	"form" text NOT NULL,
	"score" integer NOT NULL,
	"total" integer NOT NULL,
	"taken_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "checks_actor_idx" ON "checks" USING btree ("actor_id","domain","taken_at");