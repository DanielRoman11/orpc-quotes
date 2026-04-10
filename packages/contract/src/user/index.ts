import {
  currentUserContract,
  listUsersContract,
  getUserImageContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export type UserContractRouter = {
  current: typeof currentUserContract;
  list: typeof listUsersContract;
  image: typeof getUserImageContract;
};

export const userContractRouter: UserContractRouter = {
  current: currentUserContract,
  list: listUsersContract,
  image: getUserImageContract,
};
