import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { QuoteService } from '../services/quote.service'
import { GRPC_QUOTE_SERVICE } from '../../common/grpc-services'
import type {
  UpdateItemPriceRequest,
  GetItemsWithoutPriceRequest,
  UpdateItemPriceResponse,
  GetItemsWithoutPriceResponse,
} from '@repo/protos/quote'

@Controller()
export class QuoteItemsController {
  constructor(private readonly quoteService: QuoteService) {}

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'UpdateItemPrice')
  updateItemPrice(data: UpdateItemPriceRequest): Promise<UpdateItemPriceResponse> {
    return this.quoteService.updateItemPrice(data)
  }

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'GetItemsWithoutPrice')
  getItemsWithoutPrice(data: GetItemsWithoutPriceRequest): Promise<GetItemsWithoutPriceResponse> {
    return this.quoteService.getItemsWithoutPrice(data)
  }
}
