import { Module } from '@nestjs/common'
import { QuoteService } from './quote.service'
import { QuoteController } from './quote.controller'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Quote } from './entities/quote.entity'
import { QuoteItem } from './entities/quoteItem.entity'
import { UserModule } from '@/user/user.module'

@Module({
  imports: [TypeOrmModule.forFeature([Quote, QuoteItem]), UserModule],
  controllers: [QuoteController],
  providers: [QuoteService],
  exports: [QuoteService],
})
export class QuoteModule {}
