CREATE TABLE `demo_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`hospital` text NOT NULL,
	`payment` text NOT NULL,
	`service` text NOT NULL,
	`revision` integer NOT NULL,
	`created` text NOT NULL
);
