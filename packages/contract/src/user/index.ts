import {
  currentUserContract,
  listUsersContract,
  getUserImageContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export const userContractRouter = {
  current: currentUserContract,
  list: listUsersContract,
  image: getUserImageContract,
};
