CREATE TABLE `information_visitor_events` (
	`day` text NOT NULL,
	`ts` text NOT NULL,
	`event` text NOT NULL,
	`page` text NOT NULL,
	`channel` text NOT NULL,
	`signature` text NOT NULL,
	`visitor_class` text NOT NULL,
	CONSTRAINT "information_visitor_day" CHECK(length("information_visitor_events"."day")=10 AND "information_visitor_events"."day" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
	CONSTRAINT "information_visitor_event" CHECK("information_visitor_events"."event" IN ('coverage_check','access_open','checkout_prepare','guide_open')),
	CONSTRAINT "information_visitor_page" CHECK("information_visitor_events"."page" IN ('discovery','access','guide')),
	CONSTRAINT "information_visitor_channel" CHECK("information_visitor_events"."channel" IN ('direct','google','bing','youtube','tiktok','instagram','facebook','reddit','other')),
	CONSTRAINT "information_visitor_signature" CHECK(length("information_visitor_events"."signature")=64 AND "information_visitor_events"."signature" NOT GLOB '*[^0-9a-f]*'),
	CONSTRAINT "information_visitor_class" CHECK("information_visitor_events"."visitor_class" IN ('human','bot','self','optout')),
	CONSTRAINT "information_visitor_pair" CHECK(("information_visitor_events"."event"='coverage_check' AND "information_visitor_events"."page"='discovery') OR ("information_visitor_events"."event" IN ('access_open','checkout_prepare') AND "information_visitor_events"."page"='access') OR ("information_visitor_events"."event"='guide_open' AND "information_visitor_events"."page"='guide'))
);
--> statement-breakpoint
CREATE INDEX `information_visitor_event_day` ON `information_visitor_events` (`day`);--> statement-breakpoint
CREATE INDEX `information_visitor_event_day_class` ON `information_visitor_events` (`day`,`visitor_class`);--> statement-breakpoint
CREATE INDEX `information_visitor_event_day_signature` ON `information_visitor_events` (`day`,`signature`);