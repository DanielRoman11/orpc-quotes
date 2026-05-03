import {
  createProductContract,
  deleteProductContract,
  findProductContract,
  listProductContract,
  suggestionsProductContract,
  updateProductContract,
} from "./routes/contracts.ts";

export * from "./schemas.ts";
export * from "./contracts.ts";

export const productContractRouter = {
  suggestions: suggestionsProductContract,
  find: findProductContract,
  list: listProductContract,
  create: createProductContract,
  update: updateProductContract,
  delete: deleteProductContract,
} as const;

export type ProductContractRouter = typeof productContractRouter;
