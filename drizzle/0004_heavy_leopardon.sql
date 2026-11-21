CREATE TABLE `information_test_access_events` (
	`event_id` text PRIMARY KEY NOT NULL,
	`payment_id` text NOT NULL,
	`owner` text NOT NULL,
	`product` text NOT NULL,
	`status` text NOT NULL,
	`paid_at` text NOT NULL,
	CONSTRAINT "information_test_access_product" CHECK("information_test_access_events"."product" = 'all-information-seven-days'),
	CONSTRAINT "information_test_access_status" CHECK("information_test_access_events"."status" IN ('paid','refunded','refund_pending','failed','access_revoked'))
);
--> statement-breakpoint
CREATE INDEX `information_test_access_owner` ON `information_test_access_events` (`owner`);--> statement-breakpoint
CREATE TABLE `information_test_checkout_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`request_key` text NOT NULL,
	`product` text NOT NULL,
	`mode` text NOT NULL,
	`provider_product_id` text NOT NULL,
	`provider_brand_id` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency` text NOT NULL,
	`state` text NOT NULL,
	`checkout_id` text,
	`checkout_url` text,
	`payment_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	CONSTRAINT "information_test_product" CHECK("information_test_checkout_orders"."product" = 'all-information-seven-days'),
	CONSTRAINT "information_test_mode" CHECK("information_test_checkout_orders"."mode" = 'test'),
	CONSTRAINT "information_test_amount" CHECK("information_test_checkout_orders"."amount_minor" = 500),
	CONSTRAINT "information_test_currency" CHECK("information_test_checkout_orders"."currency" = 'USD'),
	CONSTRAINT "information_test_state" CHECK("information_test_checkout_orders"."state" IN ('created','checkout_creating','checkout_ready','needs_review')),
	CONSTRAINT "information_test_checkout_binding" CHECK(("information_test_checkout_orders"."state" = 'checkout_ready' AND "information_test_checkout_orders"."checkout_id" IS NOT NULL AND "information_test_checkout_orders"."checkout_url" IS NOT NULL) OR ("information_test_checkout_orders"."state" != 'checkout_ready' AND "information_test_checkout_orders"."checkout_id" IS NULL AND "information_test_checkout_orders"."checkout_url" IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `information_test_checkout_request` ON `information_test_checkout_orders` (`owner`,`request_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `information_test_checkout_session` ON `information_test_checkout_orders` (`checkout_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `information_test_checkout_payment` ON `information_test_checkout_orders` (`payment_id`);--> statement-breakpoint
CREATE INDEX `information_test_checkout_owner` ON `information_test_checkout_orders` (`owner`);