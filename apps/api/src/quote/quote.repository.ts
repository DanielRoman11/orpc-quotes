import { Injectable, Scope } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { ILike, Repository, type DeepPartial, type FindOneOptions } from 'typeorm'
import { ORPCError } from '@orpc/server'
import { BaseRepository } from '@/common/base.repository'
import { RequestContext } from '@/common/context'
import { Quote } from './entities/quote.entity'
import { to } from '@/utils/common'
import type { QuoteInputs } from '@repo/contract'
import { createPaginationResult } from '@/utils/common'
import { QUOTE_DEFAULTS } from '@/common/constants'

@Injectable({ scope: Scope.REQUEST })
export class QuoteRepository extends BaseRepository {
  constructor(
    @InjectRepository(Quote)
    private readonly repo: Repository<Quote>,
    ctx: RequestContext,
  ) {
    super(ctx)
  }

  async findAll(query: QuoteInputs['findAllQuotes']) {
    const {
      search,
      page = QUOTE_DEFAULTS.PAGINATION_PAGE,
      limit = QUOTE_DEFAULTS.PAGINATION_LIMIT,
    } = query
    const skip = (page - 1) * limit

    const where = search
      ? [
          { id: ILike(`%${search}%`), companyId: this.companyId },
          { client: { companyName: ILike(`%${search}%`) }, companyId: this.companyId },
          { items: { product: { description: ILike(`%${search}%`) } }, companyId: this.companyId },
        ]
      : { companyId: this.companyId }

    const [[data, total], error] = await to(
      this.repo.findAndCount({
        where,
        relations: ['client', 'items', 'items.product', 'author', 'adjustments', 'approvedBy'],
        skip,
        take: limit,
        order: { id: 'DESC' },
      }),
    )
    if (error)
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Error fetching quotes', cause: error })
    return createPaginationResult(data, total, page, limit)
  }

  async findOne(id: string, options?: FindOneOptions<Quote>) {
    const [quote, error] = await to(
      this.repo.findOne({ where: { id, companyId: this.companyId }, ...options }),
    )
    if (error)
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Error fetching quote', cause: error })
    if (!quote) throw new ORPCError('NOT_FOUND', { message: 'Quote not found' })
    return quote
  }

  async findWithRelations(id: string) {
    return this.findOne(id, {
      relations: ['client', 'author', 'approvedBy', 'items', 'items.product', 'adjustments'],
    })
  }

  async findWithItems(id: string) {
    return this.findOne(id, { relations: ['items'] })
  }

  async save(data: DeepPartial<Quote>) {
    const [result, error] = await to(this.repo.save(data))
    if (error)
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Error saving quote', cause: error })
    return result
  }

  async delete(id: string) {
    const [result, error] = await to(this.repo.delete({ id, companyId: this.companyId }))
    if (error)
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Error deleting quote', cause: error })
    return result
  }

  async findLast() {
    const [result, error] = await to(
      this.repo.find({
        select: ['id'],
        where: { companyId: this.companyId },
        order: { id: 'DESC' },
        take: 1,
      }),
    )
    if (error)
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Error getting last quote', cause: error })
    return result[0] ?? null
  }
}
