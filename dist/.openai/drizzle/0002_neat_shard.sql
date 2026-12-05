ALTER TABLE `demo_orders` ADD `request_key` text;--> statement-breakpoint
ALTER TABLE `demo_orders` ADD `snapshot` text;--> statement-breakpoint
CREATE UNIQUE INDEX `demo_order_owner_request` ON `demo_orders` (`owner`,`request_key`);