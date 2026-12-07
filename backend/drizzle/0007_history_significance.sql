ALTER TABLE "history_questions" ADD COLUMN "significance" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "history_questions" ALTER COLUMN "significance" DROP DEFAULT;
