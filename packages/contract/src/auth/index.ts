import {
  getGoogleAuthorizationUrlContract,
  exchangeGoogleCodeContract,
  getSessionContract,
} from "./routes/contracts.ts";

export * from "./schemas/index.ts";
export * from "./routes/contracts.ts";

export const authContractRouter = {
  googleUrl: getGoogleAuthorizationUrlContract,
  exchangeGoogleCode: exchangeGoogleCodeContract,
  getSession: getSessionContract,
};
