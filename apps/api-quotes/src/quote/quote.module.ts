import { Module } from '@nestjs/common'
import { QuoteCrudController } from './controllers/quote-crud.controller'
import { QuoteAttachmentsController } from './controllers/quote-attachments.controller'
import { QuoteItemsController } from './controllers/quote-items.controller'
import { QuoteService } from './services/quote.service'

@Module({
  controllers: [QuoteCrudController, QuoteAttachmentsController, QuoteItemsController],
  providers: [QuoteService],
})
export class QuoteModule {}
