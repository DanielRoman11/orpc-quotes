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

export const clientContractRouter = {
  list: listClientContract,
  create: createClientContract,
  suggestions: suggestionsClientContract,
  find: findClientContract,
  update: updateClientContract,
  remove: removeClientContract,
};
