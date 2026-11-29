CREATE TABLE "owner_links" (
	"actor_id" text PRIMARY KEY NOT NULL,
	"confirmed_by" text NOT NULL,
	"linked_at" timestamp with time zone DEFAULT now() NOT NULL
);
