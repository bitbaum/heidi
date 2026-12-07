CREATE TABLE "exchange_reads" (
	"conversation_id" text NOT NULL,
	"actor_id" text NOT NULL,
	"read_seq" integer DEFAULT 0 NOT NULL,
	"pinned" boolean DEFAULT false NOT NULL,
	"muted" boolean DEFAULT false NOT NULL,
	"hidden" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cleared_seq" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exchange_reads_conversation_id_actor_id_pk" PRIMARY KEY("conversation_id","actor_id")
);
--> statement-breakpoint
ALTER TABLE "exchange_messages" ADD COLUMN "client_id" text;--> statement-breakpoint
ALTER TABLE "exchange_reads" ADD CONSTRAINT "exchange_reads_conversation_id_exchange_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."exchange_conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "exchange_messages_client_idx" ON "exchange_messages" USING btree ("conversation_id","client_id");