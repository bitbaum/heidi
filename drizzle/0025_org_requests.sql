CREATE TABLE "org_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sector" text NOT NULL,
	"locale" text NOT NULL,
	"name" text NOT NULL,
	"organisation" text NOT NULL,
	"role" text,
	"email" text NOT NULL,
	"people" text,
	"message" text
);
