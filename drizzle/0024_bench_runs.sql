CREATE TABLE "bench_runs" (
	"ran_at" timestamp with time zone PRIMARY KEY NOT NULL,
	"results" jsonb NOT NULL
);
