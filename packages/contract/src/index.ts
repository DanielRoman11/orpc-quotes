import { populateContractRouterPaths } from "@orpc/contract";
import { authContractRouter } from "./auth/index.ts";
import { clientContractRouter } from "./client/index.ts";
import { productContractRouter } from "./product/index.ts";
import { quoteContractRouter } from "./quote/index.ts";
import { userContractRouter } from "./user/index.ts";

export * from "./auth/index.ts";
export * from "./client/index.ts";
export * from "./quote/index.ts";
export * from "./order/index.ts";
export * from "./product/index.ts";
export * from "./user/index.ts";

export const contract = populateContractRouterPaths({
  auth: authContractRouter,
  client: clientContractRouter,
  product: productContractRouter,
  quote: quoteContractRouter,
  user: userContractRouter,
});
