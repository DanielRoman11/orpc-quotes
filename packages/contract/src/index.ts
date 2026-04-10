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
export * from "./client/index.ts";
export * from "./quote/index.ts";
export * from "./order/index.ts";
export * from "./product/index.ts";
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
