import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository, ILike } from 'typeorm'
import { CreateProductDto } from './dto/create-product.dto'
import { UpdateProductDto } from './dto/update-product.dto'
import { Product } from './entities/product.entity'
import { to } from '@/utils/common'
import { ORPCError } from '@orpc/server'

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto) {
    const [result, resultError] = await to(this.productRepository.save(createProductDto))

    if (resultError) {
      throw new ORPCError('INTERNAL_ERROR', { message: 'Error creating product' })
    }

    if (!result) {
      throw new ORPCError('BAD_REQUEST', { message: 'Product could not be created' })
    }

    return result
  }

  async findAll() {
    const [result, resultError] = await to(this.productRepository.find())

    if (resultError) {
      throw resultError
    }

    return result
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

  async update(id: number, updateProductDto: UpdateProductDto) {
    const [result, resultError] = await to(this.productRepository.update(id, updateProductDto))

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
    return this.productRepository.find({
      where: { description: ILike(`%${description}%`) },
      take: 10,
    })
  }
}
