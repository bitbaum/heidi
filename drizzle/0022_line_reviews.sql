CREATE TABLE "line_reviews" (
	"reader" text NOT NULL,
	"scene" text NOT NULL,
	"line" integer NOT NULL,
	"verdict" text NOT NULL,
	"suggestion" text,
	"origin" text,
	"shown" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "line_reviews_reader_scene_line_pk" PRIMARY KEY("reader","scene","line")
);
--> statement-breakpoint
CREATE INDEX "line_reviews_scene_idx" ON "line_reviews" USING btree ("scene","line");