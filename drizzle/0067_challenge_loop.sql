ALTER TABLE "play_challenge_players" ADD COLUMN "creator" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "play_challenges" ADD COLUMN "creator_hash" text;--> statement-breakpoint
ALTER TABLE "play_challenges" ADD COLUMN "creator_actor" text;