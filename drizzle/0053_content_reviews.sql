CREATE TABLE "content_reviews" (
	"reader" text NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"kind" text NOT NULL,
	"key" text NOT NULL,
	"verdict" text NOT NULL,
	"suggestion" text,
	"origin" text,
	"via" text,
	"shown" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_reviews_reader_course_kind_key_pk" PRIMARY KEY("reader","course","kind","key")
);
--> statement-breakpoint
CREATE INDEX "content_reviews_key_idx" ON "content_reviews" USING btree ("course","kind","key");