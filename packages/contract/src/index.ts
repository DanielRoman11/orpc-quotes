import {
  populateContractRouterPaths,
  type PopulatedContractRouterPaths,
} from "@orpc/contract";
import { authContractRouter, type AuthContractRouter } from "./auth/auth.ts";
import {
  clientContractRouter,
  type ClientContractRouter,
} from "./client/client.ts";
import {
  productContractRouter,
  type ProductContractRouter,
} from "./product/product.ts";
import {
  quoteContractRouter,
  type QuoteContractRouter,
} from "./quote/quote.ts";
import { userContractRouter, type UserContractRouter } from "./user/user.ts";

export * from "./auth/auth.ts";
export * from "./auth/schemas.ts";
export * from "./auth/contracts.ts";
export {
  clientContractRouter,
  type ClientContractRouter,
} from "./client/client.ts";
export * from "./client/schemas.ts";
export * from "./client/contracts.ts";
export * from "./client/routes/contracts.ts";
export * from "./product/product.ts";
export * from "./product/schemas.ts";
export * from "./product/contracts.ts";
export {
  quoteContractRouter,
  type QuoteContractRouter,
} from "./quote/quote.ts";
export * from "./quote/schemas.ts";
export * from "./quote/routes/contracts.ts";
export * from "./quote/contracts.ts";
export * from "./user/user.ts";
export * from "./user/schemas.ts";
export * from "./user/contracts.ts";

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
