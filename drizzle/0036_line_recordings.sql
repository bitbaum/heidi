CREATE TABLE "line_recordings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"reader" text NOT NULL,
	"scene" text NOT NULL,
	"line" integer NOT NULL,
	"shown" text NOT NULL,
	"mime" text NOT NULL,
	"bytes" integer NOT NULL,
	"duration_ms" integer NOT NULL,
	"audio" "bytea" NOT NULL,
	"origin" text,
	"via" text,
	"status" text DEFAULT 'new' NOT NULL,
	"decided_at" timestamp with time zone,
	"decided_by" text,
	"consent_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "line_recordings_reader_line_idx" ON "line_recordings" USING btree ("reader","scene","line");--> statement-breakpoint
CREATE INDEX "line_recordings_scene_idx" ON "line_recordings" USING btree ("scene","status");