-- Voice notes in the language exchange (lib/domain/exchange/voice-note.ts). Hand-written; see lib/db/schema.ts exchangeVoiceNotes.
CREATE TABLE "exchange_voice_notes" (
	"conversation_id" text NOT NULL,
	"seq" integer NOT NULL,
	"author_id" text NOT NULL,
	"mime" text NOT NULL,
	"bytes" integer NOT NULL,
	"duration_ms" integer NOT NULL,
	"audio" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exchange_voice_notes_conversation_id_seq_pk" PRIMARY KEY("conversation_id","seq")
);
--> statement-breakpoint
ALTER TABLE "exchange_voice_notes" ADD CONSTRAINT "exchange_voice_notes_message_fk" FOREIGN KEY ("conversation_id","seq") REFERENCES "public"."exchange_messages"("conversation_id","seq") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "exchange_voice_notes_created_idx" ON "exchange_voice_notes" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "exchange_voice_notes_author_idx" ON "exchange_voice_notes" USING btree ("author_id");
--> statement-breakpoint
-- Private partner calls (lib/domain/exchange/call.ts): signalling only, never audio. See lib/db/schema.ts exchangeCalls, exchangeCallSignals.
CREATE TABLE "exchange_calls" (
	"id" text PRIMARY KEY NOT NULL,
	"conversation_id" text NOT NULL,
	"caller_id" text NOT NULL,
	"callee_id" text NOT NULL,
	"state" text DEFAULT 'ringing' NOT NULL,
	"ended_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"answered_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"caller_seen" timestamp with time zone DEFAULT now() NOT NULL,
	"callee_seen" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exchange_call_signals" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "exchange_call_signals_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"call_id" text NOT NULL,
	"from_id" text NOT NULL,
	"kind" text NOT NULL,
	"payload" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "exchange_calls" ADD CONSTRAINT "exchange_calls_conversation_id_exchange_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."exchange_conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exchange_call_signals" ADD CONSTRAINT "exchange_call_signals_call_id_exchange_calls_id_fk" FOREIGN KEY ("call_id") REFERENCES "public"."exchange_calls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "exchange_calls_conversation_idx" ON "exchange_calls" USING btree ("conversation_id","state");--> statement-breakpoint
CREATE INDEX "exchange_calls_callee_idx" ON "exchange_calls" USING btree ("callee_id","state");--> statement-breakpoint
CREATE INDEX "exchange_call_signals_call_idx" ON "exchange_call_signals" USING btree ("call_id","id");
