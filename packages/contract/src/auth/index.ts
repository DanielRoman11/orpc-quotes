import {
  getGoogleAuthorizationUrlContract,
  exchangeGoogleCodeContract,
  getSessionContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export type AuthContractRouter = {
  googleUrl: typeof getGoogleAuthorizationUrlContract;
  exchangeGoogleCode: typeof exchangeGoogleCodeContract;
  getSession: typeof getSessionContract;
};

export const authContractRouter: AuthContractRouter = {
  googleUrl: getGoogleAuthorizationUrlContract,
  exchangeGoogleCode: exchangeGoogleCodeContract,
  getSession: getSessionContract,
};
