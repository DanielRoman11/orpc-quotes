import { route, router }  from "../_lib/define.js";
import { QuoteInputs }    from "./inputs.js";
import {
  QuoteEntity,
  AttachmentEntity,
  QuoteListOutput,
  RemoveQuoteOutput,
  UpdateItemPriceOutput,
  ItemsWithoutPriceOutput,
} from "./entities.js";

export const quoteRouter = router({
  list:   route({ method: "GET",    path: "/quote",                  input: QuoteInputs.findAllQuotes,        output: QuoteListOutput,         tags: ["Quote"] }),
  find:   route({ method: "GET",    path: "/quote/{id}",            input: QuoteInputs.findQuote,            output: QuoteEntity,             tags: ["Quote"] }),
  create: route({ method: "POST",   path: "/quote",                  input: QuoteInputs.createQuote,          output: QuoteEntity,             tags: ["Quote"] }),
  update: route({ method: "PATCH",  path: "/quote/{id}",            input: QuoteInputs.updateQuote,          output: QuoteEntity,             tags: ["Quote"] }),
  remove: route({ method: "DELETE", path: "/quote/{id}",            input: QuoteInputs.removeQuote,          output: RemoveQuoteOutput,       tags: ["Quote"] }),

  updateItemPrice:     route({ method: "PATCH", path: "/quote/{id}/items/{itemId}/price", input: QuoteInputs.updateItemPrice,        output: UpdateItemPriceOutput,    tags: ["Quote"] }),
  getItemsWithoutPrice:route({ method: "GET",  path: "/quote/{id}/items/without-price",   input: QuoteInputs.getItemsWithoutPrice,   output: ItemsWithoutPriceOutput,  tags: ["Quote"] }),
  uploadAttachment:    route({ method: "POST", path: "/quote/{id}/attachments/upload",    input: QuoteInputs.uploadAttachment,       output: AttachmentEntity,         tags: ["Quote"] }),
  manualLinkAttachment:route({ method: "POST", path: "/quote/{id}/attachments/link",      input: QuoteInputs.manualLinkAttachment,   output: AttachmentEntity,         tags: ["Quote"] }),
});

export type QuoteRouter = typeof quoteRouter;
