CREATE TABLE "game_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"game_mode_id" integer NOT NULL,
	"era" text,
	"score" integer NOT NULL,
	"max_score" integer NOT NULL,
	"correct_answers" integer NOT NULL,
	"total_questions" integer NOT NULL,
	"elapsed_ms" integer,
	"details" jsonb,
	"played_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "game_results" ADD CONSTRAINT "game_results_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "game_results_mode_score_idx" ON "game_results" ("game_mode_id", "score" DESC, "played_at" ASC);
--> statement-breakpoint
CREATE INDEX "game_results_user_played_idx" ON "game_results" ("user_id", "played_at" DESC);
