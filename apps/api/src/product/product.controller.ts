import { Controller } from '@nestjs/common'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { ProductService } from './product.service'
import { CreateProductDto } from './dto/create-product.dto'
import { UpdateProductDto } from './dto/update-product.dto'

@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Implement(contract.product)
  product() {
    return {
      suggestions: implement(contract.product.suggestions).handler(async ({ input }) => {
        return this.productService.suggestions(input.description)
      }),

      create: implement(contract.product.create).handler(async ({ input }) => {
        return this.productService.create(input as CreateProductDto)
      }),

      list: implement(contract.product.list).handler(async () => {
        return this.productService.findAll()
      }),

      find: implement(contract.product.find).handler(async ({ input }) => {
        return this.productService.findOne(input.id)
      }),

      update: implement(contract.product.update).handler(async ({ input }) => {
        return this.productService.update(input.id, input as UpdateProductDto)
      }),

      delete: implement(contract.product.delete).handler(async ({ input }) => {
        return this.productService.remove(input.id)
      }),
    }
  }
}
