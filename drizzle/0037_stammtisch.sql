CREATE TABLE "stammtisch_blocks" (
	"actor_id" text NOT NULL,
	"blocked_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stammtisch_blocks_actor_id_blocked_id_pk" PRIMARY KEY("actor_id","blocked_id")
);
--> statement-breakpoint
CREATE TABLE "stammtisch_events" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "stammtisch_events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"detail" text,
	"actor_id" text,
	"table_id" text,
	"n" integer
);
--> statement-breakpoint
CREATE TABLE "stammtisch_messages" (
	"table_id" text NOT NULL,
	"seq" integer NOT NULL,
	"author_id" text NOT NULL,
	"body" text NOT NULL,
	"shown" text,
	"treatment" text NOT NULL,
	"flag" text DEFAULT 'ok' NOT NULL,
	"unhelped" boolean DEFAULT false NOT NULL,
	"audience" text DEFAULT 'all' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stammtisch_messages_table_id_seq_pk" PRIMARY KEY("table_id","seq")
);
--> statement-breakpoint
CREATE TABLE "stammtisch_people" (
	"actor_id" text PRIMARY KEY NOT NULL,
	"adult_at" timestamp with time zone,
	"strikes" integer DEFAULT 0 NOT NULL,
	"strikes_at" timestamp with time zone,
	"suspended_until" timestamp with time zone,
	"learned" integer DEFAULT 0 NOT NULL,
	"day" text,
	"used" integer DEFAULT 0 NOT NULL,
	"tables" integer DEFAULT 0 NOT NULL,
	"goals" integer DEFAULT 0 NOT NULL,
	"own" integer DEFAULT 0 NOT NULL,
	"helped" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stammtisch_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"table_id" text NOT NULL,
	"reporter_id" text NOT NULL,
	"reported_id" text NOT NULL,
	"reported_name" text NOT NULL,
	"reason" text NOT NULL,
	"excerpt" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	"resolution" text
);
--> statement-breakpoint
CREATE TABLE "stammtisch_rules" (
	"course" text PRIMARY KEY NOT NULL,
	"rules" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text
);
--> statement-breakpoint
CREATE TABLE "stammtisch_seats" (
	"table_id" text NOT NULL,
	"actor_id" text NOT NULL,
	"n" integer NOT NULL,
	"name" text NOT NULL,
	"mouth" boolean DEFAULT true NOT NULL,
	"ears" boolean DEFAULT true NOT NULL,
	"shadow_seq" integer,
	"flagged" integer DEFAULT 0 NOT NULL,
	"misses" integer DEFAULT 0 NOT NULL,
	"muted_until" timestamp with time zone,
	"own" integer DEFAULT 0 NOT NULL,
	"helped" integer DEFAULT 0 NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"left_at" timestamp with time zone,
	CONSTRAINT "stammtisch_seats_table_id_actor_id_pk" PRIMARY KEY("table_id","actor_id")
);
--> statement-breakpoint
CREATE TABLE "stammtisch_tables" (
	"id" text PRIMARY KEY NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"kind" text NOT NULL,
	"seats" integer NOT NULL,
	"open" boolean DEFAULT true NOT NULL,
	"topic" jsonb NOT NULL,
	"heidi" boolean DEFAULT false NOT NULL,
	"meter" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"last_seq" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"touched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "stammtisch_messages" ADD CONSTRAINT "stammtisch_messages_table_id_stammtisch_tables_id_fk" FOREIGN KEY ("table_id") REFERENCES "public"."stammtisch_tables"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stammtisch_seats" ADD CONSTRAINT "stammtisch_seats_table_id_stammtisch_tables_id_fk" FOREIGN KEY ("table_id") REFERENCES "public"."stammtisch_tables"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stammtisch_events_name_at_idx" ON "stammtisch_events" USING btree ("name","at");--> statement-breakpoint
CREATE INDEX "stammtisch_reports_open_idx" ON "stammtisch_reports" USING btree ("resolved_at","created_at");--> statement-breakpoint
CREATE INDEX "stammtisch_seats_actor_idx" ON "stammtisch_seats" USING btree ("actor_id");--> statement-breakpoint
CREATE UNIQUE INDEX "stammtisch_seats_table_n_idx" ON "stammtisch_seats" USING btree ("table_id","n");--> statement-breakpoint
CREATE INDEX "stammtisch_tables_touched_idx" ON "stammtisch_tables" USING btree ("touched_at");--> statement-breakpoint
CREATE INDEX "stammtisch_tables_open_idx" ON "stammtisch_tables" USING btree ("open","kind");