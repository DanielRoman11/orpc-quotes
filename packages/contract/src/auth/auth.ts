import {
  exchangeGoogleCodeContract,
  getGoogleAuthorizationUrlContract,
  getSessionContract,
} from "./routes/contracts.ts";

export * from "./schemas.ts";
export * from "./contracts.ts";

export const authContractRouter = {
  googleUrl: getGoogleAuthorizationUrlContract,
  exchangeGoogleCode: exchangeGoogleCodeContract,
  getSession: getSessionContract,
} as const;

export type AuthContractRouter = typeof authContractRouter;
