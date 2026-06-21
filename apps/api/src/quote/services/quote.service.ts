import { Injectable, Scope } from '@nestjs/common'
import { ORPCError } from '@orpc/server'
import { QuoteRepository } from '../quote.repository'
import { RequestContext } from '@/common/context'
import { EXCHANGE_RATES_TO_COP, PRIORITY_THRESHOLDS, QUOTE_DEFAULTS } from '@/common/constants'
import { addDaysToDate, formatDateString } from '@/utils/common'
import BigNumber from 'bignumber.js'
import { QuoteItem } from '../entities/quoteItem.entity'
import type { QuoteInputs } from '@repo/contract'
import { QuotePriorityEntity } from '@repo/contract'
import { QuoteStatusEntity } from '@repo/contract'
import type { DeepPartial } from 'typeorm'
import type { Quote } from '../entities/quote.entity'

@Injectable({ scope: Scope.REQUEST })
export class QuoteService {
  constructor(
    private readonly repo: QuoteRepository,
    private readonly ctx: RequestContext,
  ) {}

  private get today() {
    return formatDateString(new Date())
  }

  private calculatePriority(totalPrice: number, currency: string): QuotePriorityEntity {
    if (!totalPrice) return QuotePriorityEntity.enum.low
    const rate = EXCHANGE_RATES_TO_COP[currency] ?? 1
    const priceInCOP = totalPrice * rate
    if (priceInCOP > PRIORITY_THRESHOLDS.HIGH) return QuotePriorityEntity.enum.high
    if (priceInCOP > PRIORITY_THRESHOLDS.MEDIUM) return QuotePriorityEntity.enum.medium
    return QuotePriorityEntity.enum.low
  }

  private calculateTotalPrice(items: QuoteItem[]) {
    return items
      .reduce(
        (total, item) =>
          !item.price ? total : total.plus(new BigNumber(item.price).times(item.quantity)),
        new BigNumber(0),
      )
      .toNumber()
  }

  private async generateConsecutive() {
    const last = await this.repo.findLast()
    const lastNum = last ? Number(last.id.split('-').at(-1)) + 1 : 1
    return `FT-CO-${lastNum.toString().padStart(4, '0')}`
  }

  async create(dto: QuoteInputs['createQuote']) {
    const { user } = this.ctx
    const id = await this.generateConsecutive()
    const items = dto.items as unknown as QuoteItem[]
    const totalPrice = this.calculateTotalPrice(items)
    const status = dto.status ?? QuoteStatusEntity.enum.draft
    const priority = this.calculatePriority(totalPrice, dto.currency)
    const deliveryDate =
      !dto.deliveryDate && status === QuoteStatusEntity.enum.sent ? this.today : undefined

    const quoteData: DeepPartial<Quote> = {
      id,
      status,
      priority,
      totalPrice,
      items,
      currency: dto.currency,
      annotations: dto.annotations,
      client: dto.client as any,
      author: { email: user.email } as any,
      companyId: this.ctx.companyId,
      expireDate: dto.expireDate
        ? new Date(dto.expireDate)
        : addDaysToDate(this.today, QUOTE_DEFAULTS.EXPIRE_DAYS),
      deliveryDate,
    }

    const saved = await this.repo.save(quoteData)
    return this.repo.findWithRelations(saved.id)
  }

  async findAll(query: QuoteInputs['findAllQuotes']) {
    return this.repo.findAll(query)
  }

  async findOneWithCriteria(input: QuoteInputs['findQuote']) {
    return this.repo.findOne(input.id, {
      relations: {
        items: { product: true },
        client: input.relations?.client ?? true,
        author: input.relations?.author ?? true,
        attachments: input.relations?.attachments,
        adjustments: input.relations?.adjustments,
      },
    })
  }

  async update(input: QuoteInputs['updateQuote']) {
    const { id, ...dto } = input
    const quote = await this.repo.findWithItems(id)
    const items = (dto.items ?? quote.items) as unknown as QuoteItem[]
    const totalPrice = this.calculateTotalPrice(items)
    const priority = this.calculatePriority(totalPrice, dto.currency ?? quote.currency)

    const saved = await this.repo.save({ ...quote, ...dto, items, totalPrice, priority } as any)
    return this.repo.findWithRelations(saved.id)
  }

  async remove(id: string) {
    return this.repo.delete(id)
  }

  async updateItemPrice(quoteId: string, itemId: number, price: number) {
    const quote = await this.repo.findWithItems(quoteId)
    const item = quote.items.find((i) => i.id === itemId)
    if (!item) throw new ORPCError('NOT_FOUND', { message: 'Item not found' })

    item.price = price.toString()
    const totalPrice = this.calculateTotalPrice(quote.items)
    const priority = this.calculatePriority(totalPrice, quote.currency)

    await this.repo.save({ ...quote, items: quote.items, totalPrice, priority })
    return { message: 'Precio actualizado correctamente', item, totalPrice }
  }

  async getItemsWithoutPrice(quoteId: string) {
    const quote = await this.repo.findWithItems(quoteId)
    const data = quote.items.filter((i) => !i.price)
    return { quoteId, data, count: data.length, totalItems: quote.items.length }
  }
}
