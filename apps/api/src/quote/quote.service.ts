import { Injectable, NotFoundException } from '@nestjs/common'
import { CreateQuoteDto } from './dto/create-quote.dto'
import { UpdateQuoteDto } from './dto/update-quote.dto'
import { InjectRepository } from '@nestjs/typeorm'
import { ILike, Repository, type DeepPartial } from 'typeorm'
import { Priority, Quote, QuoteStatus } from './entities/quote.entity'
import {
  addDaysToDate,
  formatDateString,
  PaginationResult,
  createPaginationResult,
  to,
} from '../utils/common'
import BigNumber from 'bignumber.js'
import { QuoteItem } from './entities/quoteItem.entity'
import { FindAllQuotesInput } from './dto/find-all-quotes.input'
import { ORPCError } from '@orpc/server'
import { UserService } from '@/user/user.service'
import type { AuthUser } from '@repo/contract'

@Injectable()
export class QuoteService {
  private today = formatDateString(new Date())
  constructor(
    @InjectRepository(Quote)
    private quoteRepo: Repository<Quote>,
    private userService: UserService,
  ) {}

  private async generateConsecutive() {
    const last = (
      await this.quoteRepo.find({
        select: ['id'],
        order: { id: 'DESC' },
      })
    )[0]
    const id = last ? last.id : 'FT-CO-0230'
    const lastConsecutive = Number(id.split('-').at(-1)) + 1
    return `FT-CO-${lastConsecutive.toString().padStart(4, '0')}`
  }

  private calculatePriority(totalPrice: number, currency: string) {
    if (!totalPrice || totalPrice === 0) {
      return Priority.low
    }

    const priceInCOP =
      currency === 'USD' ? totalPrice * 4000 : currency === 'EUR' ? totalPrice * 4500 : totalPrice

    return priceInCOP > 10000000
      ? Priority.high
      : priceInCOP > 5000000
        ? Priority.normal
        : Priority.low
  }

  private calculateTotalPrice(items: QuoteItem[]) {
    return items
      .reduce((total, item) => {
        return !item.price ? total : total.plus(new BigNumber(item.price).times(item.quantity))
      }, new BigNumber(0))
      .toNumber()
      .toFixed(2)
  }

  async create(dto: CreateQuoteDto, authUser?: AuthUser) {
    try {
      if (!authUser?.email || !authUser.name) {
        throw new ORPCError('UNAUTHORIZED', { message: 'Authenticated user is required' })
      }

      const author = await this.userService.findOrCreateUser(
        authUser.name,
        authUser.email,
        authUser.picture ?? undefined,
      )
      const id = await this.generateConsecutive()
      const items = dto.items as unknown as QuoteItem[]
      const totalPrice = Number(this.calculateTotalPrice(items))
      const status = dto.status ?? QuoteStatus.ongoing
      const priority = this.calculatePriority(totalPrice, dto.currency)

      const quoteData = {
        author,
        annotations: dto.annotations,
        currency: dto.currency,
        items,
        id,
        status,
        expireDate: dto.expireDate ? new Date(dto.expireDate) : addDaysToDate(this.today, 15),
        deliveryDate: dto.status === QuoteStatus.approved ? this.today : undefined,
        totalPrice,
        priority,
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
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      throw new Error(message)
    }
  }

  async findAll(query: FindAllQuotesInput): Promise<PaginationResult<Quote>> {
    const { search, page = 1, limit = 10, distribute } = query

    if (distribute) {
      const [data, error] = await to(this.findAllDistributedByAuthor(search, limit))
      if (error) {
        throw new ORPCError('INTERNAL_SERVER_ERROR', { message: `Error fetching quotes: ${error}` })
      }
      return data
    }

    const skip = (page - 1) * limit

    const whereConditions = search
      ? [
          { id: ILike(`%${search}%`) },
          { items: { product: { description: ILike(`%${search}%`) } } },
          { order: { id: ILike(`%${search}%`) } },
          { client: { companyName: ILike(`%${search}%`) } },
        ]
      : undefined

    const [data, total] = await this.quoteRepo.findAndCount({
      relations: ['order', 'client', 'items', 'author'],
      where: whereConditions,
      skip,
      take: limit,
      order: { id: 'DESC' },
    })

    return createPaginationResult(data, total, page, limit)
  }

  private async findAllDistributedByAuthor(
    search?: string,
    limit: number = 20,
  ): Promise<PaginationResult<Quote>> {
    const authorsQuery = this.quoteRepo
      .createQueryBuilder('quote')
      .select('DISTINCT quote.author', 'author')
      .orderBy('quote.author', 'ASC')

    if (search) {
      authorsQuery.where([{ id: ILike(`%${search}%`) }, { author: ILike(`%${search}%`) }])
    }

    const [authors, authorsError] = await to(authorsQuery.getRawMany())

    if (authorsError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Unexpected error fetching authors: ${authorsError}`,
      })
    }

    if (!authors || authors.length === 0) {
      throw new ORPCError('NOT_FOUND', { message: 'No authors found' })
    }

    const authorsArray = authors.map((a) => a.author).filter(Boolean)
    const quotesPerAuthor = Math.floor(limit / authorsArray.length)
    const remainingQuotes = limit % authorsArray.length

    const allQuotes: Quote[] = []

    for (let i = 0; i < authorsArray.length; i++) {
      const author = authorsArray[i]
      const authorLimit = quotesPerAuthor + (i < remainingQuotes ? 1 : 0)

      const whereConditions = search
        ? [
            { author, id: ILike(`%${search}%`) },
            {
              author,
              items: { product: { description: ILike(`%${search}%`) } },
            },
            { author, order: { id: ILike(`%${search}%`) } },
            { author, client: { companyName: ILike(`%${search}%`) } },
          ]
        : [{ author }]

      const [authorQuotes, authorQuotesError] = await to(
        this.quoteRepo.find({
          relations: ['order', 'client', 'items', 'author'],
          where: whereConditions,
          take: authorLimit,
          order: { id: 'DESC' },
        }),
      )

      if (authorQuotesError) {
        throw new ORPCError('INTERNAL_SERVER_ERROR', {
          message: `Unexpected error fetching quotes for author ${author}: ${authorQuotesError}`,
        })
      }

      allQuotes.push(...authorQuotes)
    }

    const totalWhereConditions = search
      ? [
          { id: ILike(`%${search}%`) },
          { items: { product: { description: ILike(`%${search}%`) } } },
          { order: { id: ILike(`%${search}%`) } },
          { client: { companyName: ILike(`%${search}%`) } },
        ]
      : undefined

    const [total, totalError] = await to(
      this.quoteRepo.count({
        where: totalWhereConditions,
      }),
    )

    if (totalError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error fetching total: ${totalError}`,
      })
    }

    if (!total) {
      throw new ORPCError('NOT_FOUND', { message: 'No quotes found' })
    }

    return createPaginationResult(allQuotes, total, 1, limit)
  }

  async findOne(id: string) {
    const [quote, quoteError] = await to(
      this.quoteRepo.findOne({
        where: { id },
        relations: ['order', 'client', 'items', 'items.product', 'author'],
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

  async update(id: string, dto: UpdateQuoteDto) {
    try {
      const [quote, quoteError] = await to(this.findOne(id))
      if (quoteError) {
        throw new ORPCError('INTERNAL_SERVER_ERROR', {
          message: `Unexpected error fetching quote: ${quoteError}`,
        })
      }

      const items = dto.items as unknown as QuoteItem[]
      const totalPrice = dto.items
        ? Number(this.calculateTotalPrice(items))
        : Number(quote.totalPrice)
      const priority = this.calculatePriority(totalPrice, dto.currency ?? quote.currency)
      const updateData = {
        ...quote,
        annotations: dto.annotations ?? quote.annotations,
        currency: dto.currency ?? quote.currency,
        items,
        expireDate: dto.expireDate ? new Date(dto.expireDate) : quote.expireDate,
        deliveryDate:
          dto.status && dto.status !== quote?.status && dto.status === QuoteStatus.approved
            ? this.today
            : quote?.deliveryDate,
        totalPrice,
        priority,
        status: dto.status ?? quote.status,
      } as unknown as DeepPartial<Quote>
      const [newQuote, newQuoteError] = await to(this.quoteRepo.save(updateData))
      if (newQuoteError) {
        throw new ORPCError('INTERNAL_SERVER_ERROR', {
          message: `Unexpected error updating quote: ${newQuoteError}`,
        })
      }

      if (!newQuote) {
        throw new ORPCError('UNPROCESSABLE_CONTENT', { message: 'Quote content is not available' })
      }

      return newQuote
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      throw new Error(message)
    }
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
    try {
      const quote = await this.quoteRepo.findOne({
        where: { id: quoteId },
        relations: ['items'],
      })

      if (!quote) {
        throw new NotFoundException('No se encontró la cotización')
      }

      const item = quote.items.find((item) => item.id === itemId)
      if (!item) {
        throw new NotFoundException('No se encontró el item especificado')
      }

      item.price = price.toString()

      const totalPrice = Number(this.calculateTotalPrice(quote.items))
      const priority = this.calculatePriority(totalPrice, quote.currency)

      await this.quoteRepo.save({
        ...quote,
        items: quote.items,
        totalPrice,
        priority,
      })

      return { message: 'Precio actualizado correctamente', item, totalPrice }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      throw new Error(message)
    }
  }

  async getItemsWithoutPrice(quoteId: string) {
    try {
      const quote = await this.quoteRepo.findOne({
        where: { id: quoteId },
        relations: ['items'],
      })

      if (!quote) {
        throw new NotFoundException('No se encontró la cotización')
      }

      const data = quote.items.filter((item) => !item.price)

      return {
        quoteId,
        data,
        count: data.length,
        totalItems: quote.items.length,
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      throw new Error(message)
    }
  }
}
