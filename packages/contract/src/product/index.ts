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

export type ProductContractRouter = {
  suggestions: typeof suggestionsProductContract;
  find: typeof findProductContract;
  list: typeof listProductContract;
  create: typeof createProductContract;
  update: typeof updateProductContract;
  delete: typeof deleteProductContract;
};

export const productContractRouter: ProductContractRouter = {
  suggestions: suggestionsProductContract,
  find: findProductContract,
  list: listProductContract,
  create: createProductContract,
  update: updateProductContract,
  delete: deleteProductContract,
};
