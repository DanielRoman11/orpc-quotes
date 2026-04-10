import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository, ILike } from 'typeorm'
import { Product } from './entities/product.entity'
import { createPaginationResult, to, type PaginationResult } from '@/utils/common'
import { ORPCError } from '@orpc/server'
import { CreateProductInput, ListProductInput, UpdateProductInput } from '@repo/contract'

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(input: CreateProductInput) {
    const [result, resultError] = await to(this.productRepository.save(input))

    if (resultError) {
      throw new ORPCError('INTERNAL_ERROR', { message: 'Error creating product' })
    }

    if (!result) {
      throw new ORPCError('BAD_REQUEST', { message: 'Product could not be created' })
    }

    return result
  }

  async findAll({
    search,
    page = 1,
    limit = 10,
  }: ListProductInput): Promise<PaginationResult<Product>> {
    const searchTerm = search?.trim()
    const [result, resultError] = await to(
      this.productRepository.findAndCount({
        where: searchTerm ? { description: ILike(`%${searchTerm}%`) } : undefined,
        order: { createdAt: 'DESC', id: 'DESC' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    )

    if (resultError) {
      throw resultError
    }

    const [data, total] = result

    return createPaginationResult(data, total, page, limit)
  }

  async findOne(id: number) {
    const [result, resultError] = await to(this.productRepository.findOne({ where: { id } }))

    if (resultError) {
      throw resultError
    }

    if (!result) {
      throw new ORPCError('NOT_FOUND', { message: 'Product not found' })
    }

    return result
  }

  async update(input: UpdateProductInput) {
    const [result, resultError] = await to(this.productRepository.update(input.id, input))

    if (resultError) {
      throw new ORPCError('INTERNAL_ERROR', { message: 'Error updating product' })
    }

    if (!result) {
      throw new ORPCError('BAD_REQUEST', { message: 'Product could not be updated' })
    }

    return result
  }

  async remove(id: number) {
    const [result, resultError] = await to(this.productRepository.delete(id))

    if (resultError) {
      throw new ORPCError('INTERNAL_ERROR', { message: 'Error deleting product' })
    }

    if (!result) {
      throw new ORPCError('BAD_REQUEST', { message: 'Product could not be deleted' })
    }

    return result
  }

  async suggestions(description: string) {
    const [result, resultError] = await to(
      this.productRepository.find({
        where: { description: ILike(`%${description}%`) },
        order: { createdAt: 'DESC', id: 'DESC' },
        take: 10,
      }),
    )

    if (resultError) {
      throw new ORPCError('INTERNAL_ERROR', { message: 'Error getting product suggestions' })
    }

    return result
  }
}
