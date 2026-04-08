import {
  createQuoteContract,
  listQuoteContract,
  findQuoteContract,
  updateQuoteContract,
  removeQuoteContract,
  updateItemPriceContract,
  getItemsWithoutPriceContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export const quoteContractRouter = {
  create: createQuoteContract,
  list: listQuoteContract,
  find: findQuoteContract,
  update: updateQuoteContract,
  remove: removeQuoteContract,
  updateItemPrice: updateItemPriceContract,
  getItemsWithoutPrice: getItemsWithoutPriceContract,
};
