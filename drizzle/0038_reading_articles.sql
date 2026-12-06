CREATE TABLE "reading_articles" (
	"id" text PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"title" text NOT NULL,
	"link" text NOT NULL,
	"licence" text NOT NULL,
	"licence_url" text NOT NULL,
	"retrieved_at" timestamp with time zone NOT NULL,
	"content_hash" text NOT NULL,
	"excerpt" text NOT NULL,
	"interests" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reading_retellings" (
	"article_id" text NOT NULL,
	"level" integer NOT NULL,
	"title" text NOT NULL,
	"sentences" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reading_retellings_article_id_level_pk" PRIMARY KEY("article_id","level")
);
--> statement-breakpoint
ALTER TABLE "reading_retellings" ADD CONSTRAINT "reading_retellings_article_id_reading_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."reading_articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "reading_articles_hash_idx" ON "reading_articles" USING btree ("content_hash");--> statement-breakpoint
CREATE INDEX "reading_articles_retrieved_idx" ON "reading_articles" USING btree ("retrieved_at");