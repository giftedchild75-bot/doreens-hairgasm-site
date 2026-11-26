ALTER TABLE "email_messages" ADD COLUMN "html" text;--> statement-breakpoint
ALTER TABLE "email_messages" ADD COLUMN "text_body" text;--> statement-breakpoint
ALTER TABLE "email_messages" ADD COLUMN "attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "email_messages" ADD COLUMN "last_attempt_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "email_messages_status_idx" ON "email_messages" USING btree ("status");