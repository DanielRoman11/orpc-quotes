import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { QuoteService } from '../services/quote.service'
import { GRPC_QUOTE_SERVICE } from '../../common/grpc-services'
import type {
  FindQuoteRequest,
  FindAllQuotesRequest,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  DeleteQuoteRequest,
  QuoteResponse,
  QuoteListResponse,
} from '@repo/protos/quote'

@Controller()
export class QuoteCrudController {
  constructor(private readonly quoteService: QuoteService) {}

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'FindById')
  findById(data: FindQuoteRequest): Promise<QuoteResponse> {
    return this.quoteService.findById(data)
  }

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'FindAll')
  findAll(data: FindAllQuotesRequest): Promise<QuoteListResponse> {
    return this.quoteService.findAll(data)
  }

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'Create')
  create(data: CreateQuoteRequest): Promise<QuoteResponse> {
    return this.quoteService.create(data)
  }

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'Update')
  update(data: UpdateQuoteRequest): Promise<QuoteResponse> {
    return this.quoteService.update(data)
  }

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'Delete')
  async delete(data: DeleteQuoteRequest): Promise<void> {
    await this.quoteService.delete(data)
  }
}
