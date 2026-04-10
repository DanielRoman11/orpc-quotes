import { Controller } from '@nestjs/common'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { ProductService } from './product.service'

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
        return this.productService.create(input)
      }),

      list: implement(contract.product.list).handler(async ({ input }) => {
        return this.productService.findAll(input)
      }),

      find: implement(contract.product.find).handler(async ({ input }) => {
        return this.productService.findOne(input.id)
      }),

      update: implement(contract.product.update).handler(async ({ input }) => {
        return this.productService.update(input)
      }),

      delete: implement(contract.product.delete).handler(async ({ input }) => {
        return this.productService.remove(input.id)
      }),
    }
  }
}
