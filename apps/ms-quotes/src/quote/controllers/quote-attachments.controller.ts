import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { QuoteService } from '../services/quote.service'
import { GRPC_QUOTE_SERVICE } from '../../common/grpc-services'
import type {
  CreateAttachmentRequest,
  CreateManualAttachmentRequest,
  AttachmentResponse,
} from '@repo/protos/quote'

@Controller()
export class QuoteAttachmentsController {
  constructor(private readonly quoteService: QuoteService) {}

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'CreateAttachment')
  createAttachment(data: CreateAttachmentRequest): Promise<AttachmentResponse> {
    return this.quoteService.createAttachment(data)
  }

  @GrpcMethod(GRPC_QUOTE_SERVICE, 'CreateManualAttachment')
  createManualAttachment(data: CreateManualAttachmentRequest): Promise<AttachmentResponse> {
    return this.quoteService.createManualAttachment(data)
  }
}
