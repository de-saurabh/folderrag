import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const rags = sqliteTable('rags', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  config: text('config', { mode: 'json' }).notNull(), // validated by the registry's Zod schema
  embeddingModel: text('embedding_model').notNull(), // locked per RAG
  status: text('status').notNull().default('new'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
