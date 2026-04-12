import { Controller, Logger } from '@nestjs/common'
import { QuoteService } from './services/quote.service'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { QuoteFilesService } from './services/quote-files.service'

@Controller()
export class QuoteController {
  private readonly logger = new Logger(QuoteController.name)
  constructor(
    private readonly quoteService: QuoteService,
    private readonly quoteFileService: QuoteFilesService,
  ) {}

  @Implement(contract.quote)
  quote() {
    return {
      create: implement(contract.quote.create).handler(async ({ input, context }) => {
        return this.quoteService.create(input, context.request.user)
      }),

      list: implement(contract.quote.list).handler(async ({ input }) => {
        return this.quoteService.findAll(input)
      }),

      find: implement(contract.quote.find).handler(async ({ input }) => {
        return this.quoteService.findOneQuoteWithCriteria(input)
      }),

      update: implement(contract.quote.update).handler(async ({ input, context }) => {
        return this.quoteService.update(input, context.request.user)
      }),

      remove: implement(contract.quote.remove).handler(async ({ input }) => {
        return this.quoteService.remove(input.id)
      }),

      updateItemPrice: implement(contract.quote.updateItemPrice).handler(async ({ input }) => {
        return this.quoteService.updateItemPrice(input.id, input.itemId, input.price)
      }),

      getItemsWithoutPrice: implement(contract.quote.getItemsWithoutPrice).handler(
        async ({ input }) => {
          return this.quoteService.getItemsWithoutPrice(input.id)
        },
      ),

      uploadAttachment: implement(contract.quote.uploadAttachment).handler(
        async ({ input, context }) => {
          return this.quoteFileService.uploadAttachment(input, context.request.user)
        },
      ),

      manualLinkAttachment: implement(contract.quote.manualLinkAttachment).handler(
        async ({ input }) => {
          return this.quoteFileService.manualLinkAttachment(input)
        },
      ),
    }
  }
}
