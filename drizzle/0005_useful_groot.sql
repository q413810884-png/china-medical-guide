CREATE TABLE `information_test_refund_recoveries` (
	`recovery_id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`payment_id` text NOT NULL,
	`record_json` text NOT NULL,
	CONSTRAINT "information_test_recovery_identity" CHECK(COALESCE(json_valid("information_test_refund_recoveries"."record_json") AND json_extract("information_test_refund_recoveries"."record_json", '$.mode') = 'TEST_REFUND_RECOVERY_V1' AND json_extract("information_test_refund_recoveries"."record_json", '$.id') = "information_test_refund_recoveries"."recovery_id" AND json_extract("information_test_refund_recoveries"."record_json", '$.owner') = "information_test_refund_recoveries"."owner" AND json_extract("information_test_refund_recoveries"."record_json", '$.paymentId') = "information_test_refund_recoveries"."payment_id", 0))
);
--> statement-breakpoint
CREATE INDEX `information_test_refund_recovery_owner` ON `information_test_refund_recoveries` (`owner`);--> statement-breakpoint
ALTER TABLE `information_test_access_events` ADD `refund_id` text;