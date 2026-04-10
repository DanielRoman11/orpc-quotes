import {
  createQuoteContract,
  listQuoteContract,
  findQuoteContract,
  updateQuoteContract,
  removeQuoteContract,
  updateItemPriceContract,
  getItemsWithoutPriceContract,
  uploadAttachmentContract,
  manualLinkAttachmentContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export type QuoteContractRouter = {
  create: typeof createQuoteContract;
  list: typeof listQuoteContract;
  find: typeof findQuoteContract;
  update: typeof updateQuoteContract;
  remove: typeof removeQuoteContract;
  updateItemPrice: typeof updateItemPriceContract;
  getItemsWithoutPrice: typeof getItemsWithoutPriceContract;
  uploadAttachment: typeof uploadAttachmentContract;
  manualLinkAttachment: typeof manualLinkAttachmentContract;
};

export const quoteContractRouter: QuoteContractRouter = {
  create: createQuoteContract,
  list: listQuoteContract,
  find: findQuoteContract,
  update: updateQuoteContract,
  remove: removeQuoteContract,
  updateItemPrice: updateItemPriceContract,
  getItemsWithoutPrice: getItemsWithoutPriceContract,
  uploadAttachment: uploadAttachmentContract,
  manualLinkAttachment: manualLinkAttachmentContract,
};
