import { pgTable, serial, varchar, timestamp } from 'drizzle-orm/pg-core'
import { PersonType } from '@repo/protos/client'

export const clients = pgTable('client', {
  id: serial('id').primaryKey(),
  companyName: varchar('companyName', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  address: varchar('address', { length: 500 }),
  city: varchar('city', { length: 255 }),
  contact: varchar('contact', { length: 255 }),
  phoneNumber: varchar('phoneNumber', { length: 50 }),
  taxId: varchar('taxId', { length: 50 }),
  personType: varchar('personType', { length: 50 })
    .$type<PersonType>()
    .default(PersonType.company)
    .notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt')
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp('deletedAt'),
})
