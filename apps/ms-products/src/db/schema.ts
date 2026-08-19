import { pgTable, serial, varchar, timestamp } from 'drizzle-orm/pg-core'

export const products = pgTable('product', {
  id: serial('id').primaryKey(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  description: varchar('description', { length: 500 }).notNull(),
  unit: varchar('unit', { length: 255 }).notNull(),
})
