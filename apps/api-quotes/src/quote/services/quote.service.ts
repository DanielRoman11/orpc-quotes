import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { eq, like, desc, inArray } from 'drizzle-orm'
import { DrizzleService } from '../../db/drizzle.service'
import { quotes, quoteItems, attachments, adjustments } from '../../db/schema'
import type {
  FindQuoteRequest,
  FindAllQuotesRequest,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  DeleteQuoteRequest,
  UpdateItemPriceRequest,
  GetItemsWithoutPriceRequest,
  CreateAttachmentRequest,
  CreateManualAttachmentRequest,
  QuoteResponse,
  QuoteListResponse,
  QuoteItem as QuoteItemProto,
  AttachmentResponse,
  AdjustmentResponse,
  UpdateItemPriceResponse,
  GetItemsWithoutPriceResponse,
  AttachmentMetadata,
} from '@repo/protos/quote'
import {
  to,
  addDaysToDate,
  protoPriorityToString,
  protoCurrencyToString,
  protoStatusToString,
  protoCalculationTypeToString,
  QUOTE_DEFAULTS,
  calculateTotalPrice,
  calculatePriority,
  formatDateString,
  toOptionalNumber,
} from '../../common/quote.utils'

@Injectable()
export class QuoteService {
  constructor(private readonly drizzle: DrizzleService) {}

  async findById(input: FindQuoteRequest): Promise<QuoteResponse> {
    const db = this.drizzle.db
    const [q, qErr] = await to(db.select().from(quotes).where(eq(quotes.id, input.id)).limit(1))
    if (qErr) throw new RpcException({ code: 13, message: 'Error finding quote' })
    if (!q[0]) throw new RpcException({ code: 5, message: 'Quote not found' })

    const items = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, input.id))
    const atts = input.withAttachments
      ? await db.select().from(attachments).where(eq(attachments.quoteId, input.id))
      : []
    const adj = input.withAdjustments
      ? await db.select().from(adjustments).where(eq(adjustments.quoteId, input.id))
      : []

    return this.toQuoteResponse(q[0], items, atts, adj)
  }

  async findAll(input: FindAllQuotesRequest): Promise<QuoteListResponse> {
    const search = input.search?.trim()
    const page = input.page ?? QUOTE_DEFAULTS.PAGINATION_PAGE
    const limit = input.limit ?? QUOTE_DEFAULTS.PAGINATION_LIMIT
    const db = this.drizzle.db

    const whereClause = search ? like(quotes.id, `%${search}%`) : undefined
    const [data, dataErr] = await to(
      db
        .select()
        .from(quotes)
        .where(whereClause)
        .orderBy(desc(quotes.createdAt))
        .limit(limit)
        .offset((page - 1) * limit),
    )
    if (dataErr) throw new RpcException({ code: 13, message: 'Error finding quotes' })

    const [totalResult] = await to(db.select({ id: quotes.id }).from(quotes).where(whereClause))
    const total = Array.isArray(totalResult) ? totalResult.length : 0
    const totalPages = Math.ceil(total / limit)
    const qIds = data.map((q) => q.id)

    const allItems = qIds.length
      ? await db.select().from(quoteItems).where(inArray(quoteItems.quoteId, qIds))
      : []

    const itemsByQuote = new Map<string, typeof allItems>()
    for (const item of allItems) {
      const list = itemsByQuote.get(item.quoteId) ?? []
      list.push(item)
      itemsByQuote.set(item.quoteId, list)
    }

    return {
      quotes: data.map((q) => this.toQuoteResponse(q, itemsByQuote.get(q.id) ?? [], [], [])),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    }
  }

  async create(input: CreateQuoteRequest): Promise<QuoteResponse> {
    const db = this.drizzle.db
    const consecutiveId = await this.generateConsecutiveId()

    const totalPrice = calculateTotalPrice(
      (input.items ?? []).map((i) => ({
        quantity: i.quantity ?? 1,
        price: i.price ?? undefined,
      })),
    )
    const priority = calculatePriority(totalPrice, input.priority)

    const [q, qErr] = await to(
      db
        .insert(quotes)
        .values({
          id: consecutiveId,
          companyId: 1,
          expireDate: input.expireDate
            ? new Date(input.expireDate)
            : addDaysToDate(QUOTE_DEFAULTS.EXPIRE_DAYS),
          deliveryDate: input.deliveryDate ? new Date(input.deliveryDate) : undefined,
          annotations: input.annotations,
          observations: input.observations,
          paymentType: input.paymentType,
          deliverySite: input.deliverySite,
          priority: input.priority ? protoPriorityToString(input.priority) : 'MEDIUM',
          currency: input.currency ? protoCurrencyToString(input.currency) : 'COP',
          status: input.status !== undefined ? protoStatusToString(input.status) : 'DRAFT',
          approvedById: input.approvedBy ?? null,
          approvedAt: input.approvedAt ? new Date(input.approvedAt) : undefined,
          authorId: input.author ? Number(input.author) : undefined,
          clientId: input.client,
          totalPrice: totalPrice.toString(),
        })
        .returning(),
    )
    if (qErr) throw new RpcException({ code: 13, message: 'Error creating quote', cause: qErr })

    if (input.items?.length) {
      const [_, itemsErr] = await to(
        db.insert(quoteItems).values(
          input.items.map((item) => ({
            quantity: item.quantity ?? 1,
            category: item.category ?? 'General',
            annotations: item.annotations ?? null,
            price: item.price != null ? item.price.toString() : null,
            productId: item.productId ?? 0,
            productDescription: item.productDescription,
            productUnit: item.productUnit ?? null,
            quoteId: consecutiveId,
          })),
        ),
      )
      if (itemsErr) throw new RpcException({ code: 13, message: 'Error saving quote items' })
    }

    if (input.adjustments?.length) {
      const [_, adjErr] = await to(
        db.insert(adjustments).values(
          input.adjustments.map((adj) => ({
            name: adj.name,
            type: adj.type,
            calculationType: protoCalculationTypeToString(adj.calculationType),
            value: adj.value.toString(),
            amount: adj.amount !== undefined ? adj.amount.toString() : null,
            order: adj.order,
            description: adj.description ?? null,
            quoteId: consecutiveId,
          })),
        ),
      )
      if (adjErr) throw new RpcException({ code: 13, message: 'Error saving adjustments' })
    }

    const items = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, consecutiveId))
    const atts = await db.select().from(attachments).where(eq(attachments.quoteId, consecutiveId))
    const adj = await db.select().from(adjustments).where(eq(adjustments.quoteId, consecutiveId))

    return this.toQuoteResponse(q[0], items, atts, adj)
  }

  async update(input: UpdateQuoteRequest): Promise<QuoteResponse> {
    const db = this.drizzle.db
    const [existing, findErr] = await to(
      db.select().from(quotes).where(eq(quotes.id, input.id)).limit(1),
    )
    if (findErr) throw new RpcException({ code: 13, message: 'Error finding quote' })
    if (!existing[0]) throw new RpcException({ code: 5, message: 'Quote not found' })

    const existingItems = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, input.id))

    const updateData: Record<string, unknown> = {}
    if (input.expireDate !== undefined) updateData.expireDate = new Date(input.expireDate)
    if (input.deliveryDate !== undefined) updateData.deliveryDate = new Date(input.deliveryDate)
    if (input.annotations !== undefined) updateData.annotations = input.annotations
    if (input.observations !== undefined) updateData.observations = input.observations
    if (input.paymentType !== undefined) updateData.paymentType = input.paymentType
    if (input.deliverySite !== undefined) updateData.deliverySite = input.deliverySite
    if (input.priority !== undefined) updateData.priority = protoPriorityToString(input.priority)
    if (input.currency !== undefined) updateData.currency = protoCurrencyToString(input.currency)
    if (input.status !== undefined) updateData.status = protoStatusToString(input.status)
    if (input.approvedBy !== undefined) updateData.approvedById = input.approvedBy
    if (input.approvedAt !== undefined) updateData.approvedAt = new Date(input.approvedAt)
    if (input.client !== undefined) updateData.clientId = input.client
    if (input.companyId !== undefined) updateData.companyId = input.companyId

    const totalPrice = calculateTotalPrice(
      existingItems.map((i) => ({
        quantity: i.quantity,
        price: i.price ?? undefined,
      })),
    )
    updateData.totalPrice = totalPrice.toString()

    const priority = calculatePriority(totalPrice, input.priority ?? undefined)
    updateData.priority = priority

    const [_, updateErr] = await to(
      db.update(quotes).set(updateData).where(eq(quotes.id, input.id)),
    )
    if (updateErr) throw new RpcException({ code: 13, message: 'Error updating quote' })

    const items = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, input.id))
    const atts = await db.select().from(attachments).where(eq(attachments.quoteId, input.id))
    const adj = await db.select().from(adjustments).where(eq(adjustments.quoteId, input.id))
    const [updated] = await db.select().from(quotes).where(eq(quotes.id, input.id)).limit(1)

    return this.toQuoteResponse(updated, items, atts, adj)
  }

  async delete(input: DeleteQuoteRequest): Promise<void> {
    const [_, err] = await to(this.drizzle.db.delete(quotes).where(eq(quotes.id, input.id)))
    if (err) throw new RpcException({ code: 13, message: 'Error deleting quote' })
  }

  async updateItemPrice(input: UpdateItemPriceRequest): Promise<UpdateItemPriceResponse> {
    const db = this.drizzle.db
    const [existing, findErr] = await to(
      db.select().from(quotes).where(eq(quotes.id, input.quoteId)).limit(1),
    )
    if (findErr) throw new RpcException({ code: 13, message: 'Error finding quote' })
    if (!existing[0]) throw new RpcException({ code: 5, message: 'Quote not found' })

    const allItems = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, input.quoteId))
    const item = allItems.find((i) => i.id === input.itemId)
    if (!item) throw new RpcException({ code: 5, message: 'Item not found' })

    const [savedItem, saveErr] = await to(
      db
        .update(quoteItems)
        .set({ price: input.price.toString() })
        .where(eq(quoteItems.id, input.itemId))
        .returning(),
    )
    if (saveErr) throw new RpcException({ code: 13, message: 'Error saving item price' })

    const updatedItems = allItems.map((i) =>
      i.id === input.itemId ? { ...i, price: input.price.toString() } : i,
    )
    const newTotalPrice = calculateTotalPrice(
      updatedItems.map((i) => ({ quantity: i.quantity, price: i.price ?? undefined })),
    )

    const [_, updateErr] = await to(
      db
        .update(quotes)
        .set({ totalPrice: newTotalPrice.toString() })
        .where(eq(quotes.id, input.quoteId)),
    )
    if (updateErr) throw new RpcException({ code: 13, message: 'Error updating quote total' })

    return {
      message: 'Item price updated successfully',
      item: this.toQuoteItemProto(savedItem![0]),
      totalPrice: newTotalPrice,
    }
  }

  async getItemsWithoutPrice(
    input: GetItemsWithoutPriceRequest,
  ): Promise<GetItemsWithoutPriceResponse> {
    const db = this.drizzle.db
    const [existing, findErr] = await to(
      db.select().from(quotes).where(eq(quotes.id, input.quoteId)).limit(1),
    )
    if (findErr) throw new RpcException({ code: 13, message: 'Error finding quote' })
    if (!existing[0]) throw new RpcException({ code: 5, message: 'Quote not found' })

    const allItems = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, input.quoteId))
    const itemsWithoutPrice = allItems.filter((i) => !i.price)

    return {
      quoteId: input.quoteId,
      items: itemsWithoutPrice.map((i) => this.toQuoteItemProto(i)),
      count: itemsWithoutPrice.length,
      totalItems: allItems.length,
    }
  }

  async createAttachment(input: CreateAttachmentRequest): Promise<AttachmentResponse> {
    const [saved, saveErr] = await to(
      this.drizzle.db
        .insert(attachments)
        .values({
          type: 'upload',
          category: input.category,
          link: '',
          name: input.metadata?.name ?? '',
          metadata: this.toMetadataJson(input.metadata) as Record<string, unknown>,
          userId: 0,
          quoteId: input.quoteId,
        })
        .returning(),
    )
    if (saveErr) throw new RpcException({ code: 13, message: 'Error saving attachment' })
    return this.toAttachmentResponse(saved[0])
  }

  async createManualAttachment(input: CreateManualAttachmentRequest): Promise<AttachmentResponse> {
    const [saved, saveErr] = await to(
      this.drizzle.db
        .insert(attachments)
        .values({
          type: 'link',
          category: input.category,
          link: input.link,
          name: input.metadata?.name ?? 'Linked file',
          metadata: this.toMetadataJson(input.metadata) as Record<string, unknown>,
          userId: 0,
          quoteId: input.quoteId,
        })
        .returning(),
    )
    if (saveErr) throw new RpcException({ code: 13, message: 'Error saving attachment' })
    return this.toAttachmentResponse(saved[0])
  }

  private async generateConsecutiveId(): Promise<string> {
    const [result, err] = await to(
      this.drizzle.db
        .select({ id: quotes.id })
        .from(quotes)
        .orderBy(desc(quotes.createdAt))
        .limit(1),
    )
    if (err) throw new RpcException({ code: 13, message: 'Error generating consecutive ID' })

    const lastNumber = result[0] ? parseInt(result[0].id.split('-')[2] ?? '0', 10) : 0
    const nextNumber = lastNumber + 1
    return `FT-CO-${String(nextNumber).padStart(4, '0')}`
  }

  private toQuoteResponse(
    q: typeof quotes.$inferSelect,
    items: (typeof quoteItems.$inferSelect)[],
    atts: (typeof attachments.$inferSelect)[],
    adj: (typeof adjustments.$inferSelect)[],
  ): QuoteResponse {
    return {
      id: q.id,
      companyId: q.companyId,
      expireDate: formatDateString(q.expireDate),
      deliveryDate: formatDateString(q.deliveryDate),
      annotations: q.annotations ?? undefined,
      observations: q.observations ?? undefined,
      paymentType: q.paymentType ?? undefined,
      deliverySite: q.deliverySite ?? undefined,
      totalPrice: Number(q.totalPrice),
      priority: q.priority as unknown as QuoteResponse['priority'],
      currency: q.currency as unknown as QuoteResponse['currency'],
      status: q.status as unknown as QuoteResponse['status'],
      approvedAt: formatDateString(q.approvedAt),
      createdAt: q.createdAt.toISOString(),
      updatedAt: q.updatedAt.toISOString(),
      approvedBy: q.approvedById ?? undefined,
      client: q.clientId ?? undefined,
      authorId: q.authorId ?? undefined,
      items: items.map((i) => this.toQuoteItemProto(i)),
      attachments: atts.map((a) => this.toAttachmentResponse(a)),
      adjustments: adj.map((a) => this.toAdjustmentResponse(a)),
    }
  }

  private toQuoteItemProto(i: typeof quoteItems.$inferSelect): QuoteItemProto {
    return {
      id: i.id,
      quantity: i.quantity,
      price: i.price ?? undefined,
      category: i.category,
      annotations: i.annotations ?? undefined,
      productId: i.productId,
      productDescription: i.productDescription,
      productUnit: i.productUnit ?? undefined,
    }
  }

  private toAttachmentResponse(a: typeof attachments.$inferSelect): AttachmentResponse {
    const meta = (a.metadata ?? {}) as Record<string, unknown>
    return {
      id: a.id,
      type: a.type as unknown as AttachmentResponse['type'],
      category: a.category,
      name: a.name,
      link: a.link,
      metadata: {
        fileId: (meta.fileId as string) ?? undefined,
        url: (meta.url as string) ?? undefined,
        name: (meta.name as string) ?? undefined,
        mimeType: (meta.mimeType as string) ?? undefined,
        size: (meta.size as number) ?? undefined,
        createdAt: (meta.createdAt as string) ?? undefined,
        updatedAt: (meta.updatedAt as string) ?? undefined,
      },
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
      quoteId: a.quoteId ?? undefined,
      userId: a.userId ?? undefined,
    }
  }

  private toAdjustmentResponse(a: typeof adjustments.$inferSelect): AdjustmentResponse {
    return {
      id: a.id,
      name: a.name,
      type: a.type,
      calculationType: a.calculationType as unknown as AdjustmentResponse['calculationType'],
      value: Number(a.value),
      amount: toOptionalNumber(a.amount),
      order: a.order,
      description: a.description ?? undefined,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    }
  }

  private toMetadataJson(meta?: AttachmentMetadata): Record<string, unknown> {
    if (!meta) return {}
    return Object.fromEntries(Object.entries(meta).filter(([, v]) => v !== undefined && v !== null))
  }
}
