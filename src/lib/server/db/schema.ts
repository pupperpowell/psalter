import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const user = sqliteTable('user', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	username: text('username').unique().notNull(),
	firstName: text('first_name').notNull(),
	lastName: text('last_name').notNull(),
	password: text('password').notNull(),
	groupId: text('group_id').references(() => group.id)
});

export const session = sqliteTable('session', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	userId: text('user_id').references(() => user.id).notNull(),
	expiresAt: integer('expires_at').notNull(),
	createdAt: integer('created_at').notNull().$defaultFn(() => Date.now())
});

export const group = sqliteTable('group', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	startDate: text('start_date').notNull(),
	endDate: text('end_date').notNull(),
	numberOfParticipants: integer('number_of_participants').notNull(),
	shortcode: text('shortcode').unique().notNull(),
	creatorId: text('creator_id').references(() => user.id)
});
