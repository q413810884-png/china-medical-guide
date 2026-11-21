CREATE TABLE `information_access_events` (
	`event_id` text PRIMARY KEY NOT NULL,
	`payment_id` text NOT NULL,
	`owner` text NOT NULL,
	`product` text NOT NULL,
	`status` text NOT NULL,
	`paid_at` text NOT NULL,
	`refund_id` text,
	CONSTRAINT "information_access_product" CHECK("information_access_events"."product" = 'all-information-seven-days'),
	CONSTRAINT "information_access_status" CHECK("information_access_events"."status" IN ('paid','refunded','refund_pending','failed','access_revoked'))
);
--> statement-breakpoint
CREATE INDEX `information_access_owner` ON `information_access_events` (`owner`);--> statement-breakpoint
CREATE TABLE `information_checkout_orders` (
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
	CONSTRAINT "information_product" CHECK("information_checkout_orders"."product" = 'all-information-seven-days'),
	CONSTRAINT "information_mode" CHECK("information_checkout_orders"."mode" = 'live'),
	CONSTRAINT "information_amount" CHECK("information_checkout_orders"."amount_minor" = 500),
	CONSTRAINT "information_currency" CHECK("information_checkout_orders"."currency" = 'USD'),
	CONSTRAINT "information_state" CHECK("information_checkout_orders"."state" IN ('created','checkout_creating','checkout_ready','needs_review')),
	CONSTRAINT "information_checkout_binding" CHECK(("information_checkout_orders"."state" = 'checkout_ready' AND "information_checkout_orders"."checkout_id" IS NOT NULL AND "information_checkout_orders"."checkout_url" IS NOT NULL) OR ("information_checkout_orders"."state" != 'checkout_ready' AND "information_checkout_orders"."checkout_id" IS NULL AND "information_checkout_orders"."checkout_url" IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `information_checkout_request` ON `information_checkout_orders` (`owner`,`request_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `information_checkout_session` ON `information_checkout_orders` (`checkout_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `information_checkout_payment` ON `information_checkout_orders` (`payment_id`);--> statement-breakpoint
CREATE INDEX `information_checkout_owner` ON `information_checkout_orders` (`owner`);--> statement-breakpoint
CREATE TABLE `information_refund_recoveries` (
	`recovery_id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`payment_id` text NOT NULL,
	`record_json` text NOT NULL,
	CONSTRAINT "information_recovery_identity" CHECK(COALESCE(json_valid("information_refund_recoveries"."record_json") AND json_extract("information_refund_recoveries"."record_json", '$.mode') = 'LIVE_REFUND_RECOVERY_V1' AND json_extract("information_refund_recoveries"."record_json", '$.id') = "information_refund_recoveries"."recovery_id" AND json_extract("information_refund_recoveries"."record_json", '$.owner') = "information_refund_recoveries"."owner" AND json_extract("information_refund_recoveries"."record_json", '$.paymentId') = "information_refund_recoveries"."payment_id", 0))
);
--> statement-breakpoint
CREATE INDEX `information_refund_recovery_owner` ON `information_refund_recoveries` (`owner`);