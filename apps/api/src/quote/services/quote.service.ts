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
import type {
  AuthUser,
  CreateQuoteInput,
  FindAllQuotesInput,
  ManualLinkAttachmentInput,
  UploadAttachmentInput,
} from '@repo/contract'
import { Attachment } from '../entities/attachment.entity'
import { QuoteDriveService } from './quote-drive.service'
import { Readable } from 'node:stream'
import { FindQuoteInput } from '@repo/contract'
import {
  AttachmentTypeSchema,
  PrioritySchema,
  QuoteStatusSchema,
  UpdateQuoteInput,
} from '@repo/contract'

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

  private calculatePriority(totalPrice: number, currency: string) {
    if (!totalPrice || totalPrice === 0) {
      return PrioritySchema.enum.Baja
    }

    const priceInCOP =
      currency === 'USD' ? totalPrice * 4000 : currency === 'EUR' ? totalPrice * 4500 : totalPrice

    return priceInCOP > 10000000
      ? PrioritySchema.enum.Alta
      : priceInCOP > 5000000
        ? PrioritySchema.enum.Normal
        : PrioritySchema.enum.Baja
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
      approvedBy: dto.approvedBy,
      client: dto.client,
    } as unknown as DeepPartial<Quote>
    const [newQuote, newQuoteError] = await to(this.quoteRepo.save(quoteData))

    if (newQuoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error creating quote: ${newQuoteError}`,
      })
    }

    if (!newQuote) {
      throw new ORPCError('BAD_REQUEST', { message: 'Quote could not be created' })
    }

    return newQuote
  }

  async findAll(query: FindAllQuotesInput): Promise<PaginationResult<Quote>> {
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
        relations: ['client', 'items', 'author'],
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
      attachments: relations?.attachments ?? false,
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
    const updateData: DeepPartial<Quote> = {
      ...quote,
      author,
      annotations: dto.annotations ?? quote.annotations,
      currency: dto.currency ?? quote.currency,
      items,
      expireDate: dto.expireDate ? new Date(dto.expireDate) : quote.expireDate,
      deliveryDate:
        dto.status && dto.status !== quote?.status && dto.status === QuoteStatusSchema.enum.Aprobada
          ? this.today
          : quote?.deliveryDate,
      totalPrice,
      priority,
      status: dto.status ?? quote.status,
      approvedBy: dto.approvedBy ?? quote.approvedBy,
      client: dto.client ?? quote.client,
    } as unknown as DeepPartial<Quote>

    const [newQuote, newQuoteError] = await to(this.quoteRepo.save(updateData))
    if (newQuoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Unexpected error updating quote',
        cause: newQuoteError,
      })
    }

    if (!newQuote) {
      throw new ORPCError('UNPROCESSABLE_CONTENT', { message: 'Quote content is not available' })
    }

    return newQuote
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
