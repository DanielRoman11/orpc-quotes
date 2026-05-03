import { Injectable, Logger } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import {
  FindOneOptions,
  ILike,
  Repository,
  type DeepPartial,
  type FindOptionsRelations,
} from 'typeorm'
import { Quote } from '../entities/quote.entity'
import {
  addDaysToDate,
  formatDateString,
  PaginationResult,
  createPaginationResult,
  to,
} from '../../utils/common'
import BigNumber from 'bignumber.js'
import { QuoteItem } from '../entities/quoteItem.entity'
import { ORPCError } from '@orpc/server'
import { UserService } from '@/user/user.service'
import type { AuthUser, CreateQuoteInput, FindAllQuotesInput, QuotePriority } from '@repo/contract'
import { QuotePrioritySchema, QuoteStatusSchema, UpdateQuoteInput } from '@repo/contract'
import { QuoteDriveService } from './quote-drive.service'
import { CurrencySchema, FindQuoteInput } from '@repo/contract'

@Injectable()
export class QuoteService {
  private readonly logger = new Logger(QuoteService.name)
  private today = formatDateString(new Date())

  constructor(
    @InjectRepository(Quote)
    private readonly quoteRepo: Repository<Quote>,
    private readonly userService: UserService,
    private readonly quoteDriveService: QuoteDriveService,
  ) {}

  private async generateConsecutive() {
    const [last, lastError] = await to(
      this.quoteRepo.find({
        select: ['id'],
        order: { id: 'DESC' },
        take: 1,
      }),
    )

    if (lastError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error getting last quote',
        cause: lastError,
      })
    }

    const id = last.length ? last[0].id : 'FT-CO-0001'
    const lastConsecutive = Number(id.split('-').at(-1)) + 1
    return `FT-CO-${lastConsecutive.toString().padStart(4, '0')}`
  }

  private calculatePriority(totalPrice: number, currency: string): QuotePriority {
    if (!totalPrice) {
      return QuotePrioritySchema.enum.low
    }

    const exchangeRates: Record<string, number> = {
      [CurrencySchema.enum.USD]: 4000,
      [CurrencySchema.enum.EUR]: 4500,
      [CurrencySchema.enum.COP]: 1,
    }

    const rate = exchangeRates[currency] ?? 1
    const priceInCOP = totalPrice * rate

    if (priceInCOP > 10_000_000) {
      return QuotePrioritySchema.enum.high
    }

    if (priceInCOP > 5_000_000) {
      return QuotePrioritySchema.enum.medium
    }

    return QuotePrioritySchema.enum.low
  }

  private calculateTotalPrice(items: QuoteItem[]) {
    return items
      .reduce((total, item) => {
        return !item.price ? total : total.plus(new BigNumber(item.price).times(item.quantity))
      }, new BigNumber(0))
      .toNumber()
      .toFixed(2)
  }

  async create(dto: CreateQuoteInput, authUser?: AuthUser) {
    if (!authUser?.email || !authUser.name) {
      throw new ORPCError('UNAUTHORIZED', { message: 'Authenticated user is required' })
    }

    const [author, authorError] = await to(
      this.userService.findOrCreateUser(
        authUser.name,
        authUser.email,
        authUser.picture ?? undefined,
      ),
    )

    if (authorError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error fetching author',
        cause: authorError,
      })
    }

    const [id, idError] = await to(this.generateConsecutive())
    if (idError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error generating consecutive',
        cause: idError,
      })
    }

    if (!id) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Consecutive could not be generated',
      })
    }

    const items = dto.items as unknown as QuoteItem[]
    const totalPrice = Number(this.calculateTotalPrice(items))
    const status = dto.status ?? QuoteStatusSchema.enum['draft']
    const priority = this.calculatePriority(totalPrice, dto.currency)
    const deliveryDate =
      !dto.deliveryDate && status === QuoteStatusSchema.enum.sent ? this.today : undefined

    const approvedBy = dto.approvedBy ? await this.userService.findOne(dto.approvedBy) : undefined
    const quoteData: DeepPartial<Quote> = {
      author,
      annotations: dto.annotations,
      currency: dto.currency,
      items,
      id,
      status,
      expireDate: dto.expireDate ? new Date(dto.expireDate) : addDaysToDate(this.today, 15),
      deliveryDate,
      totalPrice,
      priority,
      approvedBy,
      client: dto.client,
    } as unknown as DeepPartial<Quote>
    const [savedQuote, savedQuoteError] = await to(this.quoteRepo.save(quoteData))

    if (savedQuoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error creating quote: ${savedQuoteError}`,
      })
    }

    if (!savedQuote) {
      throw new ORPCError('BAD_REQUEST', { message: 'Quote could not be created' })
    }

    return this.findOne(savedQuote.id, {
      relations: ['client', 'author', 'approvedBy', 'items', 'items.product', 'adjustments'],
    })
  }

  async findAll(query: FindAllQuotesInput) {
    const { search, page = 1, limit = 10 } = query

    const skip = (page - 1) * limit

    const whereConditions = search
      ? [
          { id: ILike(`%${search}%`) },
          { items: { product: { description: ILike(`%${search}%`) } } },
          { client: { companyName: ILike(`%${search}%`) } },
        ]
      : undefined

    const [[data, total], findCountError] = await to(
      this.quoteRepo.findAndCount({
        relations: ['client', 'items', 'items.product', 'author', 'adjustments', 'approvedBy'],
        where: whereConditions,
        skip,
        take: limit,
        order: { id: 'DESC' },
      }),
    )

    if (findCountError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error fetching quotes',
        cause: findCountError,
      })
    }

    return createPaginationResult(data, total, page, limit)
  }

  async findOne(id: string, options?: FindOneOptions<Quote>) {
    const [quote, quoteError] = await to(
      this.quoteRepo.findOne({
        where: { id },
        ...options,
      }),
    )

    if (quoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error fetching quote: ${quoteError}`,
      })
    }

    if (!quote) {
      throw new ORPCError('NOT_FOUND', { message: 'No quote found' })
    }

    return quote
  }

  private buildQuoteRelations(
    relations?: FindQuoteInput['relations'],
  ): FindOptionsRelations<Quote> {
    return {
      items: {
        product: true,
      },
      client: relations?.client ?? true,
      author: relations?.author ?? true,
      attachments: relations?.attachments,
      adjustments: relations?.adjustments,
    }
  }

  async findOneQuoteWithCriteria(input: FindQuoteInput) {
    const { id, relations } = input
    const [quote, quoteError] = await to(
      this.quoteRepo.findOne({
        where: { id },
        relations: this.buildQuoteRelations(relations),
      }),
    )
    if (quoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error fetching quote: ${quoteError}`,
      })
    }
    if (!quote) {
      throw new ORPCError('NOT_FOUND', { message: 'No quote found' })
    }
    return quote
  }

  async update(input: UpdateQuoteInput, user: AuthUser) {
    const { id, ...dto } = input
    if (!user?.email || !user.name) {
      throw new ORPCError('UNAUTHORIZED', { message: 'Authenticated user is required' })
    }
    const [quote, quoteError] = await to(this.findOne(id))
    if (quoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Unexpected error fetching quote',
        cause: quoteError,
      })
    }

    const [author, authorError] = await to(
      this.userService.findOrCreateUser(user.name, user.email, user.picture),
    )

    if (authorError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error fetching author',
        cause: authorError,
      })
    }

    const items = dto.items as unknown as QuoteItem[]
    const totalPrice = dto.items
      ? Number(this.calculateTotalPrice(items))
      : Number(quote.totalPrice)
    const priority = this.calculatePriority(totalPrice, dto.currency ?? quote.currency)
    const approvedBy = dto.approvedBy
      ? await this.userService.findOne(dto.approvedBy)
      : quote.approvedBy
    const updateData: DeepPartial<Quote> = {
      ...quote,
      ...dto,
      author,
      items,
      approvedBy,
      expireDate: dto.expireDate ? new Date(dto.expireDate) : quote.expireDate,
      totalPrice,
      priority,
    } as unknown as DeepPartial<Quote>

    const [savedQuote, savedQuoteError] = await to(this.quoteRepo.save(updateData))
    if (savedQuoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Unexpected error updating quote',
        cause: savedQuoteError,
      })
    }

    if (!savedQuote) {
      throw new ORPCError('UNPROCESSABLE_CONTENT', { message: 'Quote content is not available' })
    }

    return this.findOne(savedQuote.id, {
      relations: ['client', 'author', 'approvedBy', 'items', 'items.product', 'adjustments'],
    })
  }

  async remove(id: string) {
    const [result, error] = await to(this.quoteRepo.delete(id))
    if (error) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: `Error deleting quote: ${error}` })
    }

    if (!result) {
      throw new ORPCError('UNPROCESSABLE_CONTENT', { message: 'Result content is not available' })
    }

    return result
  }

  async updateItemPrice(quoteId: string, itemId: number, price: number) {
    const [quote, quoteError] = await to(
      this.quoteRepo.findOne({
        where: { id: quoteId },
        relations: ['items'],
      }),
    )

    if (quoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error fetching quote',
        cause: quoteError,
      })
    }

    if (!quote) {
      throw new ORPCError('NOT_FOUND', { message: 'Quote not found' })
    }

    const item = quote.items.find((item) => item.id === itemId)
    if (!item) {
      throw new ORPCError('NOT_FOUND', { message: 'Item not found' })
    }

    item.price = price.toString()

    const totalPrice = Number(this.calculateTotalPrice(quote.items))
    const priority = this.calculatePriority(totalPrice, quote.currency)

    const [, updatedQuoteError] = await to(
      this.quoteRepo.save({
        ...quote,
        items: quote.items,
        totalPrice,
        priority,
      }),
    )

    if (updatedQuoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error updating quote',
        cause: updatedQuoteError,
      })
    }

    return { message: 'Precio actualizado correctamente', item, totalPrice }
  }

  async getItemsWithoutPrice(quoteId: string) {
    const [quote, quoteError] = await to(
      this.quoteRepo.findOne({
        where: { id: quoteId },
        relations: ['items'],
      }),
    )

    if (quoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error fetching quote',
        cause: quoteError,
      })
    }

    if (!quote) {
      throw new ORPCError('NOT_FOUND', { message: 'Quote not found' })
    }

    const data = quote.items.filter((item) => !item.price)

    return {
      quoteId,
      data,
      count: data.length,
      totalItems: quote.items.length,
    }
  }
}
