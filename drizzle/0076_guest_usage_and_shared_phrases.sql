CREATE TABLE "guest_usage" (
	"guest_id" text PRIMARY KEY NOT NULL,
	"turns" integer DEFAULT 0 NOT NULL,
	"calls" integer DEFAULT 0 NOT NULL,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"first_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shared_phrases" (
	"slug" text PRIMARY KEY NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"phrase_key" text NOT NULL,
	"phrase" text NOT NULL,
	"meaning" text NOT NULL,
	"meaning_lang" text NOT NULL,
	"locale" text NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "guest_usage_last_at_idx" ON "guest_usage" USING btree ("last_at");--> statement-breakpoint
CREATE UNIQUE INDEX "shared_phrases_key_idx" ON "shared_phrases" USING btree ("course","phrase_key");