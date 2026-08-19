import { pgTable, serial, varchar, timestamp, integer, numeric, jsonb, uuid } from 'drizzle-orm/pg-core'

export const quotes = pgTable('quote', {
  id: varchar('id', { length: 50 }).primaryKey(),
  companyId: integer('companyId').default(1).notNull(),
  expireDate: timestamp('expireDate'),
  deliveryDate: timestamp('deliveryDate'),
  annotations: varchar('annotations', { length: 2000 }),
  observations: varchar('observations', { length: 2000 }),
  paymentType: varchar('paymentType', { length: 100 }),
  deliverySite: varchar('deliverySite', { length: 500 }),
  totalPrice: numeric('totalPrice').notNull(),
  priority: varchar('priority', { length: 20 }).$type<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | 'CRITICAL'>().default('MEDIUM').notNull(),
  currency: varchar('currency', { length: 10 }).$type<'COP' | 'USD' | 'EUR'>().default('COP').notNull(),
  status: varchar('status', { length: 20 }).$type<'DRAFT' | 'UNDER_REVIEW' | 'SENT' | 'VIEWED' | 'IN_NEGOTIATION' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'CANCELLED'>().default('DRAFT').notNull(),
  approvedAt: timestamp('approvedAt'),
  approvedById: integer('approvedById'),
  clientId: integer('clientId'),
  authorId: integer('authorId'),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().notNull().$onUpdate(() => new Date()),
})

export const quoteItems = pgTable('quote_item', {
  id: serial('id').primaryKey(),
  quantity: integer('quantity').notNull(),
  price: numeric('price'),
  category: varchar('category', { length: 100 }).default('General').notNull(),
  annotations: varchar('annotations', { length: 2000 }),
  productId: integer('productId').notNull(),
  productDescription: varchar('productDescription', { length: 500 }).notNull(),
  productUnit: varchar('productUnit', { length: 100 }),
  quoteId: varchar('quoteId', { length: 50 }).notNull().references(() => quotes.id, { onDelete: 'cascade' }),
})

export const attachments = pgTable('attachment', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: varchar('type', { length: 50 }).$type<'upload' | 'link'>().notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  name: varchar('name', { length: 500 }).notNull(),
  link: varchar('link', { length: 2000 }).notNull(),
  metadata: jsonb('metadata').default({}).notNull(),
  userId: integer('userId').notNull(),
  quoteId: varchar('quoteId', { length: 50 }).notNull().references(() => quotes.id, { onDelete: 'cascade' }),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp('deletedAt'),
})

export const adjustments = pgTable('adjustments', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).$type<'DISCOUNT' | 'SURCHARGE'>().notNull(),
  calculationType: varchar('calculationType', { length: 50 }).$type<'PERCENTAGE' | 'FIXED'>().notNull(),
  value: numeric('value').notNull(),
  amount: numeric('amount'),
  order: integer('order').notNull(),
  description: varchar('description', { length: 1000 }),
  quoteId: varchar('quoteId', { length: 50 }).notNull().references(() => quotes.id, { onDelete: 'cascade' }),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp('deletedAt'),
})
