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
