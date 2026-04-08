import { Controller, Logger } from '@nestjs/common';
import { QuoteService } from './quote.service';
import { Implement, implement } from '@orpc/nest';
import { contract } from '@repo/contract';
import { CreateQuoteDto } from './dto/create-quote.dto';
import { UpdateQuoteDto } from './dto/update-quote.dto';

@Controller()
export class QuoteController {
	private readonly logger = new Logger(QuoteController.name)
  constructor(private readonly quoteService: QuoteService) {}

  @Implement(contract.quote)
  quote() {
    return {
      create: implement(contract.quote.create).handler(async ({ input }) => {
        return this.quoteService.create(input as CreateQuoteDto);
      }),

      list: implement(contract.quote.list).handler(async ({ input, context }) => {
				this.logger.debug("Contexto de la respuesta", context)
        return this.quoteService.findAll(input);
      }),

      find: implement(contract.quote.find).handler(async ({ input }) => {
        return this.quoteService.findOne(input.id);
      }),

      update: implement(contract.quote.update).handler(async ({ input }) => {
        const { id, ...updateDto } = input;
        return this.quoteService.update(id, updateDto as UpdateQuoteDto);
      }),

      remove: implement(contract.quote.remove).handler(async ({ input }) => {
        return this.quoteService.remove(input.id);
      }),

      updateItemPrice: implement(contract.quote.updateItemPrice).handler(
        async ({ input }) => {
          return this.quoteService.updateItemPrice(
            input.id,
            input.itemId,
            input.price,
          );
        },
      ),

      getItemsWithoutPrice: implement(
        contract.quote.getItemsWithoutPrice,
      ).handler(async ({ input }) => {
        return this.quoteService.getItemsWithoutPrice(input.id);
      }),
    };
  }
}
