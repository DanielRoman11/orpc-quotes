import {
  currentUserContract,
  getUserImageContract,
  listUsersContract,
} from "./routes/contracts.ts";

export * from "./schemas.ts";
export * from "./contracts.ts";

export const userContractRouter = {
  current: currentUserContract,
  list: listUsersContract,
  image: getUserImageContract,
} as const;

export type UserContractRouter = typeof userContractRouter;
