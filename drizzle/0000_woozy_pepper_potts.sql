CREATE TABLE `gifts` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_token_hash` text NOT NULL,
	`data` text NOT NULL,
	`created_at` integer NOT NULL,
	`open_at` integer DEFAULT 0 NOT NULL,
	`opened_at` integer,
	`reply` text,
	`replied_at` integer
);
