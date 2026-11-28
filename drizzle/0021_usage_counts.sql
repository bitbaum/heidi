CREATE TABLE "usage_counts" (
	"day" date NOT NULL,
	"key" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "usage_counts_day_key_pk" PRIMARY KEY("day","key")
);
