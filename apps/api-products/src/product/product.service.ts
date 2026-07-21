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

async function to<T>(promise: Promise<T>): Promise<[T, null] | [null, Error]> {
  try {
    const r = await promise
    return [r, null]
  } catch (e) {
    return [null, e as Error]
  }
}

@Injectable()
export class ProductService {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(input: CreateProductRequest): Promise<ProductResponse> {
    const [result, err] = await to(
      this.drizzle.db
        .insert(products)
        .values({ description: input.description, unit: input.unit })
        .returning(),
    )
    if (err) throw new RpcException({ code: 13, message: 'Error creating product' })
    if (!result[0]) throw new RpcException({ code: 3, message: 'Product could not be created' })
    return this.toResponse(result[0])
  }

  async findAll(input: FindAllProductsRequest): Promise<ProductListResponse> {
    const { search = '', page = 1, limit = 10 } = input
    const searchTerm = search?.trim()
    const [data, err] = await to(
      this.drizzle.db
        .select()
        .from(products)
        .where(searchTerm ? like(products.description, `%${searchTerm}%`) : undefined)
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(limit)
        .offset((page - 1) * limit),
    )
    if (err) throw err
    const [totalResult] = await to(
      this.drizzle.db
        .select({ count: products.id })
        .from(products)
        .where(searchTerm ? like(products.description, `%${searchTerm}%`) : undefined),
    )
    const total = Array.isArray(totalResult) ? totalResult.length : 0
    const totalPages = Math.ceil(total / limit)
    return {
      products: data.map((p) => this.toResponse(p)),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    }
  }

  async findById(input: FindByIdRequest): Promise<ProductResponse> {
    const [result, err] = await to(
      this.drizzle.db.select().from(products).where(eq(products.id, input.id)).limit(1),
    )
    if (err) throw err
    if (!result[0]) throw new RpcException({ code: 5, message: 'Product not found' })
    return this.toResponse(result[0])
  }

  async update(input: UpdateProductRequest): Promise<ProductResponse> {
    const [existing, existingErr] = await to(
      this.drizzle.db.select().from(products).where(eq(products.id, input.id)).limit(1),
    )
    if (existingErr) throw new RpcException({ code: 13, message: 'Error preloading product' })
    if (!existing[0]) throw new RpcException({ code: 5, message: 'Product not found' })
    const [result, err] = await to(
      this.drizzle.db
        .update(products)
        .set({ description: input.description, unit: input.unit })
        .where(eq(products.id, input.id))
        .returning(),
    )
    if (err) throw new RpcException({ code: 13, message: 'Error updating product' })
    return this.toResponse(result[0])
  }

  async remove(input: DeleteRequest): Promise<void> {
    const [_, err] = await to(this.drizzle.db.delete(products).where(eq(products.id, input.id)))
    if (err) throw new RpcException({ code: 13, message: 'Error deleting product' })
  }

  async suggestions(input: SuggestionsRequest): Promise<ProductListResponse> {
    const [result, err] = await to(
      this.drizzle.db
        .select()
        .from(products)
        .where(like(products.description, `%${input.description}%`))
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(10),
    )
    if (err) throw new RpcException({ code: 13, message: 'Error getting product suggestions' })
    const total = result.length
    const totalPages = Math.ceil(total / 10)
    return {
      products: result.map((p) => this.toResponse(p)),
      pagination: { page: 1, limit: total, total, totalPages, hasNext: false, hasPrev: false },
    }
  }

  private toResponse(p: { id: number; description: string; unit: string }): ProductResponse {
    return { id: p.id, description: p.description, unit: p.unit }
  }
}
