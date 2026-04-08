import {
  suggestionsProductContract,
  findProductContract,
  listProductContract,
  createProductContract,
  updateProductContract,
  deleteProductContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export const productContractRouter = {
  suggestions: suggestionsProductContract,
  find: findProductContract,
  list: listProductContract,
  create: createProductContract,
  update: updateProductContract,
  delete: deleteProductContract,
};
