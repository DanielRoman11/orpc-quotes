import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Quote } from './entities/quote.entity'
import { QuoteItem } from './entities/quoteItem.entity'
import { Attachment } from './entities/attachment.entity'
import { Adjustments } from './entities/adjustments.entity'
import { QuoteController } from './quote.controller'
import { QuoteService } from './services/quote.service'
import { QuoteRepository } from './quote.repository'
import { QuoteDriveService } from './services/quote-drive.service'
import { QuoteDriveConfigProvider } from './config/quote-drive.config'
import { QuoteFilesService } from './services/quote-files.service'
import { RequestContext } from '@/common/context'

@Module({
  imports: [TypeOrmModule.forFeature([Quote, QuoteItem, Attachment, Adjustments])],
  controllers: [QuoteController],
  providers: [
    RequestContext,
    QuoteRepository,
    QuoteService,
    QuoteDriveService,
    QuoteDriveConfigProvider,
    QuoteFilesService,
  ],
  exports: [QuoteService],
})
export class QuoteModule {}
