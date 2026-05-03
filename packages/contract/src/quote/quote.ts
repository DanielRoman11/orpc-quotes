import {
  createQuoteContract,
  findQuoteContract,
  getItemsWithoutPriceContract,
  listQuoteContract,
  manualLinkAttachmentContract,
  removeQuoteContract,
  updateItemPriceContract,
  updateQuoteContract,
  uploadAttachmentContract,
} from "./routes/contracts.ts";

export * from "./schemas.ts";
export * from "./contracts.ts";

export const quoteContractRouter = {
  create: createQuoteContract,
  list: listQuoteContract,
  find: findQuoteContract,
  update: updateQuoteContract,
  remove: removeQuoteContract,
  updateItemPrice: updateItemPriceContract,
  getItemsWithoutPrice: getItemsWithoutPriceContract,
  uploadAttachment: uploadAttachmentContract,
  manualLinkAttachment: manualLinkAttachmentContract,
} as const;

export type QuoteContractRouter = typeof quoteContractRouter;
