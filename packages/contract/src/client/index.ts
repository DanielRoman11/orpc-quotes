import {
  listClientContract,
  createClientContract,
  suggestionsClientContract,
  findClientContract,
  updateClientContract,
  removeClientContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export type ClientContractRouter = {
  list: typeof listClientContract;
  create: typeof createClientContract;
  suggestions: typeof suggestionsClientContract;
  find: typeof findClientContract;
  update: typeof updateClientContract;
  remove: typeof removeClientContract;
};

export const clientContractRouter: ClientContractRouter = {
  list: listClientContract,
  create: createClientContract,
  suggestions: suggestionsClientContract,
  find: findClientContract,
  update: updateClientContract,
  remove: removeClientContract,
};
