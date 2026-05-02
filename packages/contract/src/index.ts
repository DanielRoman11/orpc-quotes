import {
  populateContractRouterPaths,
  type PopulatedContractRouterPaths,
} from "@orpc/contract";
import { authContractRouter, type AuthContractRouter } from "./auth/index.ts";
import {
  clientContractRouter,
  type ClientContractRouter,
} from "./client/index.ts";
import {
  productContractRouter,
  type ProductContractRouter,
} from "./product/index.ts";
import {
  quoteContractRouter,
  type QuoteContractRouter,
} from "./quote/index.ts";
import { userContractRouter, type UserContractRouter } from "./user/index.ts";

export * from "./auth/index.ts";
export {
  clientContractRouter,
  type ClientContractRouter,
} from "./client/index.ts";
export * from "./client/schemas/index.ts";
export * from "./client/routes/contracts.ts";
export * from "./product/index.ts";
export {
  quoteContractRouter,
  type QuoteContractRouter,
} from "./quote/index.ts";
export * from "./quote/schemas/index.ts";
export * from "./quote/routes/contracts.ts";
export * from "./user/index.ts";

export type AppContractRouter = {
  auth: AuthContractRouter;
  client: ClientContractRouter;
  product: ProductContractRouter;
  quote: QuoteContractRouter;
  user: UserContractRouter;
};

export const contract: PopulatedContractRouterPaths<AppContractRouter> =
  populateContractRouterPaths({
    auth: authContractRouter,
    client: clientContractRouter,
    product: productContractRouter,
    quote: quoteContractRouter,
    user: userContractRouter,
  });
