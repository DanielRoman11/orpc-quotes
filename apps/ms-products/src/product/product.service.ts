import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { eq, like, desc } from 'drizzle-orm'
import { DrizzleService } from '../db/drizzle.service'
import { products } from '../db/schema'
import type {
  CreateProductRequest,
  UpdateProductRequest,
  FindAllProductsRequest,
  FindByIdRequest,
  DeleteRequest,
  SuggestionsRequest,
  ProductResponse,
  ProductListResponse,
} from '@repo/protos/product'
import { to } from '@repo/common'

@Injectable()
export class ProductService {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(input: CreateProductRequest): Promise<ProductResponse> {
    const result = await to(
      this.drizzle.db
        .insert(products)
        .values({ description: input.description, unit: input.unit })
        .returning(),
      'Failed to create product',
    )
    if (!result[0]) throw new RpcException({ code: 3, message: 'Product could not be created' })
    return result[0]
  }

  async findAll(input: FindAllProductsRequest): Promise<ProductListResponse> {
    const { search = '', page = 1, limit = 10 } = input
    const searchTerm = search?.trim()
    const data = await to(
      this.drizzle.db
        .select()
        .from(products)
        .where(searchTerm ? like(products.description, `%${searchTerm}%`) : undefined)
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(limit)
        .offset((page - 1) * limit),
      'Failed to find products',
    )
    const totalResult = await to(
      this.drizzle.db
        .select({ count: products.id })
        .from(products)
        .where(searchTerm ? like(products.description, `%${searchTerm}%`) : undefined),
      'Failed to count products',
    )
    const total = Array.isArray(totalResult) ? totalResult.length : 0
    const totalPages = Math.ceil(total / limit)
    return {
      products: data,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    }
  }

  async findById(input: FindByIdRequest): Promise<ProductResponse> {
    const result = await to(
      this.drizzle.db.select().from(products).where(eq(products.id, input.id)).limit(1),
      'Failed to find product',
    )
    if (!result[0]) throw new RpcException({ code: 5, message: 'Product not found' })
    return result[0]
  }

  async update(input: UpdateProductRequest): Promise<ProductResponse> {
    const existing = await to(
      this.drizzle.db.select().from(products).where(eq(products.id, input.id)).limit(1),
      'Failed to preload product',
    )
    if (!existing[0]) throw new RpcException({ code: 5, message: 'Product not found' })
    const result = await to(
      this.drizzle.db
        .update(products)
        .set({ description: input.description, unit: input.unit })
        .where(eq(products.id, input.id))
        .returning(),
      'Failed to update product',
    )
    return result[0]
  }

  async remove(input: DeleteRequest): Promise<void> {
    await to(
      this.drizzle.db.delete(products).where(eq(products.id, input.id)),
      'Failed to delete product',
    )
  }

  async suggestions(input: SuggestionsRequest): Promise<ProductListResponse> {
    const result = await to(
      this.drizzle.db
        .select()
        .from(products)
        .where(like(products.description, `%${input.description}%`))
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(10),
      'Failed to get product suggestions',
    )
    const total = result.length
    const totalPages = Math.ceil(total / 10)
    return {
      products: result,
      pagination: { page: 1, limit: total, total, totalPages, hasNext: false, hasPrev: false },
    }
  }
}

