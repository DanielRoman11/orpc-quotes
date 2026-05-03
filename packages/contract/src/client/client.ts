import {
  createClientContract,
  findClientContract,
  listClientContract,
  removeClientContract,
  suggestionsClientContract,
  updateClientContract,
} from "./routes/contracts.ts";

export * from "./schemas.ts";
export * from "./contracts.ts";

export const clientContractRouter = {
  list: listClientContract,
  create: createClientContract,
  suggestions: suggestionsClientContract,
  find: findClientContract,
  update: updateClientContract,
  remove: removeClientContract,
} as const;

export type ClientContractRouter = typeof clientContractRouter;
