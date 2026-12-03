CREATE TABLE "play_challenge_players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"challenge_id" text NOT NULL,
	"nickname" text NOT NULL,
	"answers" jsonb NOT NULL,
	"right" integer NOT NULL,
	"ms" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "play_challenges" (
	"id" text PRIMARY KEY NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"subject" text NOT NULL,
	"item_ids" jsonb NOT NULL,
	"seed" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "play_room_answers" (
	"room_code" text NOT NULL,
	"q" integer NOT NULL,
	"player_id" uuid NOT NULL,
	"choice" integer NOT NULL,
	"right" boolean NOT NULL,
	"points" integer NOT NULL,
	"ms" integer NOT NULL,
	CONSTRAINT "play_room_answers_room_code_q_player_id_pk" PRIMARY KEY("room_code","q","player_id")
);
--> statement-breakpoint
CREATE TABLE "play_room_players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_code" text NOT NULL,
	"token_hash" text NOT NULL,
	"nickname" text NOT NULL,
	"score" integer DEFAULT 0 NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "play_rooms" (
	"code" text PRIMARY KEY NOT NULL,
	"course" text DEFAULT 'gsw-zh' NOT NULL,
	"subject" text NOT NULL,
	"item_ids" jsonb NOT NULL,
	"seed" integer NOT NULL,
	"host_hash" text NOT NULL,
	"phase" text DEFAULT 'lobby' NOT NULL,
	"q" integer DEFAULT 0 NOT NULL,
	"opened_at" timestamp with time zone,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"touched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "play_challenge_players" ADD CONSTRAINT "play_challenge_players_challenge_id_play_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."play_challenges"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "play_room_answers" ADD CONSTRAINT "play_room_answers_room_code_play_rooms_code_fk" FOREIGN KEY ("room_code") REFERENCES "public"."play_rooms"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "play_room_answers" ADD CONSTRAINT "play_room_answers_player_id_play_room_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."play_room_players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "play_room_players" ADD CONSTRAINT "play_room_players_room_code_play_rooms_code_fk" FOREIGN KEY ("room_code") REFERENCES "public"."play_rooms"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "play_challenge_players_challenge_idx" ON "play_challenge_players" USING btree ("challenge_id");--> statement-breakpoint
CREATE INDEX "play_challenges_created_idx" ON "play_challenges" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "play_room_players_name_idx" ON "play_room_players" USING btree ("room_code","nickname");--> statement-breakpoint
CREATE INDEX "play_rooms_touched_idx" ON "play_rooms" USING btree ("touched_at");