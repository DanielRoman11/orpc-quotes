import { Module } from '@nestjs/common'
import { QuoteService } from './services/quote.service'
import { QuoteController } from './quote.controller'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Quote } from './entities/quote.entity'
import { QuoteItem } from './entities/quoteItem.entity'
import { Attachment } from './entities/attachment.entity'
import { UserModule } from '@/user/user.module'
import { QuoteDriveService } from './services/quote-drive.service'
import { QuoteDriveConfigProvider } from './config/quote-drive.config'
import { QuoteFilesService } from './services/quote-files.service'
import { Adjustments } from './entities/adjustments.entity'

@Module({
  imports: [TypeOrmModule.forFeature([Quote, QuoteItem, Attachment, Adjustments]), UserModule],
  controllers: [QuoteController],
  providers: [QuoteService, QuoteDriveService, QuoteDriveConfigProvider, QuoteFilesService],
  exports: [QuoteService],
})
export class QuoteModule {}
