CREATE TABLE "exchange_bans" (
	"actor_id" text PRIMARY KEY NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exchange_conversations" (
	"id" text PRIMARY KEY NOT NULL,
	"a" text NOT NULL,
	"b" text NOT NULL,
	"started_by" text NOT NULL,
	"last_seq" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exchange_hides" (
	"actor_id" text NOT NULL,
	"hidden_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exchange_hides_actor_id_hidden_id_pk" PRIMARY KEY("actor_id","hidden_id")
);
--> statement-breakpoint
CREATE TABLE "exchange_messages" (
	"conversation_id" text NOT NULL,
	"seq" integer NOT NULL,
	"author_id" text NOT NULL,
	"body" text NOT NULL,
	"flags" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exchange_messages_conversation_id_seq_pk" PRIMARY KEY("conversation_id","seq")
);
--> statement-breakpoint
CREATE TABLE "exchange_moderation_log" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "exchange_moderation_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"action" text NOT NULL,
	"actor_id" text NOT NULL,
	"target_id" text,
	"detail" text
);
--> statement-breakpoint
CREATE TABLE "exchange_profiles" (
	"actor_id" text PRIMARY KEY NOT NULL,
	"public_id" text NOT NULL,
	"handle" text NOT NULL,
	"avatar" text NOT NULL,
	"city" text,
	"born" date NOT NULL,
	"adult_at" timestamp with time zone NOT NULL,
	"speaks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"learns" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exchange_starts" (
	"actor_id" text NOT NULL,
	"slot" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exchange_starts_actor_id_slot_pk" PRIMARY KEY("actor_id","slot")
);
--> statement-breakpoint
CREATE TABLE "tutor_profiles" (
	"actor_id" text PRIMARY KEY NOT NULL,
	"conduct_at" timestamp with time zone NOT NULL,
	"about" text DEFAULT '' NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tutor_reviews" (
	"tutor_id" text NOT NULL,
	"reviewer_id" text NOT NULL,
	"stars" integer NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tutor_reviews_tutor_id_reviewer_id_pk" PRIMARY KEY("tutor_id","reviewer_id")
);
--> statement-breakpoint
CREATE TABLE "tutor_seats" (
	"table_id" text NOT NULL,
	"learner_id" text NOT NULL,
	"status" text DEFAULT 'requested' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone,
	CONSTRAINT "tutor_seats_table_id_learner_id_pk" PRIMARY KEY("table_id","learner_id")
);
--> statement-breakpoint
CREATE TABLE "tutor_tables" (
	"id" text PRIMARY KEY NOT NULL,
	"tutor_id" text NOT NULL,
	"title" text NOT NULL,
	"lang" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"seats" integer NOT NULL,
	"accepted" integer DEFAULT 0 NOT NULL,
	"stammtisch_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "exchange_messages" ADD CONSTRAINT "exchange_messages_conversation_id_exchange_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."exchange_conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tutor_seats" ADD CONSTRAINT "tutor_seats_table_id_tutor_tables_id_fk" FOREIGN KEY ("table_id") REFERENCES "public"."tutor_tables"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "exchange_conversations_pair_idx" ON "exchange_conversations" USING btree ("a","b");--> statement-breakpoint
CREATE INDEX "exchange_conversations_started_idx" ON "exchange_conversations" USING btree ("started_by","created_at");--> statement-breakpoint
CREATE INDEX "exchange_conversations_last_idx" ON "exchange_conversations" USING btree ("last_at");--> statement-breakpoint
CREATE INDEX "exchange_moderation_log_at_idx" ON "exchange_moderation_log" USING btree ("at");--> statement-breakpoint
CREATE INDEX "exchange_moderation_log_target_idx" ON "exchange_moderation_log" USING btree ("target_id","at");--> statement-breakpoint
CREATE UNIQUE INDEX "exchange_profiles_public_idx" ON "exchange_profiles" USING btree ("public_id");--> statement-breakpoint
CREATE INDEX "exchange_profiles_visible_idx" ON "exchange_profiles" USING btree ("visible","updated_at");--> statement-breakpoint
CREATE INDEX "tutor_seats_learner_idx" ON "tutor_seats" USING btree ("learner_id");--> statement-breakpoint
CREATE INDEX "tutor_tables_starts_idx" ON "tutor_tables" USING btree ("starts_at");