import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { ProductService } from './product.service'
import { GRPC_PRODUCT_SERVICE } from '../common/grpc-services'
import type { SuggestionsRequest, ProductListResponse } from '@repo/protos/product'

@Controller()
export class ProductSuggestionsController {
  constructor(private readonly productService: ProductService) {}

  @GrpcMethod(GRPC_PRODUCT_SERVICE, 'Suggestions')
  suggestions(data: SuggestionsRequest): Promise<ProductListResponse> {
    return this.productService.suggestions(data)
  }
}
