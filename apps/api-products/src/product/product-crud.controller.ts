import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { ProductService } from './product.service'
import { GRPC_PRODUCT_SERVICE } from '../common/grpc-services'
import type {
  CreateProductRequest,
  UpdateProductRequest,
  FindAllProductsRequest,
  FindByIdRequest,
  DeleteRequest,
  ProductResponse,
  ProductListResponse,
} from '@repo/protos/product'

@Controller()
export class ProductCrudController {
  constructor(private readonly productService: ProductService) {}

  @GrpcMethod(GRPC_PRODUCT_SERVICE, 'Create')
  create(data: CreateProductRequest): Promise<ProductResponse> {
    return this.productService.create(data)
  }

  @GrpcMethod(GRPC_PRODUCT_SERVICE, 'FindAll')
  findAll(data: FindAllProductsRequest): Promise<ProductListResponse> {
    return this.productService.findAll(data)
  }

  @GrpcMethod(GRPC_PRODUCT_SERVICE, 'FindById')
  findById(data: FindByIdRequest): Promise<ProductResponse> {
    return this.productService.findById(data)
  }

  @GrpcMethod(GRPC_PRODUCT_SERVICE, 'Update')
  update(data: UpdateProductRequest): Promise<ProductResponse> {
    return this.productService.update(data)
  }

  @GrpcMethod(GRPC_PRODUCT_SERVICE, 'Delete')
  async delete(data: DeleteRequest): Promise<void> {
    await this.productService.remove(data)
  }
}
