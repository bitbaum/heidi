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
--> statement-breakpoint
CREATE TABLE "plan_lines" (
	"id" text PRIMARY KEY NOT NULL,
	"figure" text NOT NULL,
	"amount" bigint NOT NULL,
	"currency" text DEFAULT 'CHF' NOT NULL,
	"from_month" text NOT NULL,
	"until_month" text,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "investor_updates" (
	"id" text PRIMARY KEY NOT NULL,
	"month" text NOT NULL,
	"audience" text NOT NULL,
	"body" text NOT NULL,
	"model" text DEFAULT '' NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"sent_to" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "foundation_reports" (
	"id" text PRIMARY KEY NOT NULL,
	"funder" text NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"until" date,
	"body" jsonb NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
