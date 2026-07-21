import { Module } from '@nestjs/common'
import { ProductCrudController } from './product-crud.controller'
import { ProductSuggestionsController } from './product-suggestions.controller'
import { ProductService } from './product.service'

@Module({
  controllers: [ProductCrudController, ProductSuggestionsController],
  providers: [ProductService],
})
export class ProductModule {}
