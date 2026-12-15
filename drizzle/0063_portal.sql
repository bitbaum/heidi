CREATE TABLE "portal_deadlines" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"kind" text DEFAULT 'other' NOT NULL,
	"every_months" integer,
	"first_due" date NOT NULL,
	"until" date,
	"recipient" text DEFAULT '' NOT NULL,
	"missed" text DEFAULT '' NOT NULL,
	"source" text DEFAULT '' NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "portal_sent" (
	"subject" text NOT NULL,
	"due" date NOT NULL,
	"sent_on" date NOT NULL,
	"recipient" text DEFAULT '' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "portal_sent_subject_due_pk" PRIMARY KEY("subject","due")
);
