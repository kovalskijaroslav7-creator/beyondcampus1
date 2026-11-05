CREATE TABLE `editors` (
	`user_id` text PRIMARY KEY NOT NULL
);
--> statement-breakpoint
CREATE TABLE `catalogue_imports` (
	`id` text PRIMARY KEY NOT NULL
);
--> statement-breakpoint
CREATE TABLE `opportunities` (
	`id` text PRIMARY KEY NOT NULL,
	`category` integer NOT NULL,
	`country` text NOT NULL,
	`funding` text NOT NULL,
	`route` text NOT NULL,
	`deadline` text,
	`details` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `listing_filter` ON `opportunities` (`category`,`country`,`funding`);--> statement-breakpoint
CREATE INDEX `listing_deadline` ON `opportunities` (`deadline`);--> statement-breakpoint
CREATE TABLE `profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`age` integer,
	`level` text,
	`interests` text DEFAULT '[]' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `saved` (
	`user_id` text NOT NULL,
	`opportunity_id` text NOT NULL,
	`reminder` text,
	`created` text NOT NULL,
	PRIMARY KEY(`user_id`, `opportunity_id`),
	FOREIGN KEY (`user_id`) REFERENCES `profiles`(`user_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`opportunity_id`) REFERENCES `opportunities`(`id`) ON UPDATE no action ON DELETE cascade
);
