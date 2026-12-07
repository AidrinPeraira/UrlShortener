CREATE TABLE "click_events" (
	"id" bigserial PRIMARY KEY,
	"link_id" bigint NOT NULL,
	"clicked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"referrer" varchar(2048),
	"user_agent" varchar(512),
	"ip_address" inet
);
--> statement-breakpoint
CREATE INDEX "click_events_link_id_clicked_at_idx" ON "click_events" ("link_id","clicked_at");--> statement-breakpoint
ALTER TABLE "click_events" ADD CONSTRAINT "click_events_link_id_links_id_fkey" FOREIGN KEY ("link_id") REFERENCES "links"("id") ON DELETE CASCADE;