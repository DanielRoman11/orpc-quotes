import { pgTable, serial, varchar } from 'drizzle-orm/pg-core'

export const users = pgTable('user', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  picture: varchar('picture', { length: 500 }),
  role: varchar('role', { length: 50 }).default('staff').notNull(),
})
