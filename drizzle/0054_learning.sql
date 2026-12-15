ALTER TABLE "play_challenge_players" ADD COLUMN "ranked" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
UPDATE "play_challenge_players" SET "ranked" = true;
