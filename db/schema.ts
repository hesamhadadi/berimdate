import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const gifts = sqliteTable('gifts', {
 id: text('id').primaryKey(), ownerTokenHash: text('owner_token_hash').notNull(),
 data: text('data').notNull(), createdAt: integer('created_at').notNull(),
 openAt: integer('open_at').notNull().default(0), openedAt: integer('opened_at'),
 reply: text('reply'), repliedAt: integer('replied_at'),
});
