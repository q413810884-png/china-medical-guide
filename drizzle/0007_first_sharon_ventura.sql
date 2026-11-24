CREATE TABLE `information_daily_metrics` (
	`day` text NOT NULL,
	`event` text NOT NULL,
	`page` text NOT NULL,
	`channel` text NOT NULL,
	`count` integer NOT NULL,
	PRIMARY KEY(`day`, `event`, `page`, `channel`),
	CONSTRAINT "information_metric_day" CHECK(length("information_daily_metrics"."day")=10 AND "information_daily_metrics"."day" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
	CONSTRAINT "information_metric_event" CHECK("information_daily_metrics"."event" IN ('coverage_check','access_open','checkout_prepare')),
	CONSTRAINT "information_metric_page" CHECK("information_daily_metrics"."page" IN ('discovery','access')),
	CONSTRAINT "information_metric_channel" CHECK("information_daily_metrics"."channel" IN ('direct','google','bing','youtube','tiktok','instagram','facebook','reddit','other')),
	CONSTRAINT "information_metric_count" CHECK(typeof("information_daily_metrics"."count")='integer' AND "information_daily_metrics"."count" BETWEEN 1 AND 100000),
	CONSTRAINT "information_metric_pair" CHECK(("information_daily_metrics"."event"='coverage_check' AND "information_daily_metrics"."page"='discovery') OR ("information_daily_metrics"."event" IN ('access_open','checkout_prepare') AND "information_daily_metrics"."page"='access'))
);
