CREATE TABLE "ui_reviews" (
	"reader" text NOT NULL,
	"locale" text NOT NULL,
	"key" text NOT NULL,
	"verdict" text NOT NULL,
	"suggestion" text,
	"via" text,
	"shown" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ui_reviews_reader_locale_key_pk" PRIMARY KEY("reader","locale","key")
);
--> statement-breakpoint
CREATE INDEX "ui_reviews_locale_idx" ON "ui_reviews" USING btree ("locale","key");