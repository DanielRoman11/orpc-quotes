import { populateContractRouterPaths, type PopulatedContractRouterPaths } from "@orpc/contract";
import { authRouter, type AuthRouter }       from "./auth/index.js";
import { clientRouter, type ClientRouter }    from "./client/index.js";
import { companyRouter, type CompanyRouter }  from "./company/index.js";
import { productRouter, type ProductRouter }  from "./product/index.js";
import { quoteRouter, type QuoteRouter }      from "./quote/index.js";
import { userRouter, type UserRouter }        from "./user/index.js";

// [imports]

type AppRouter_ = {
  auth:    AuthRouter;
  client:  ClientRouter;
  company: CompanyRouter;
  product: ProductRouter;
  quote:   QuoteRouter;
  user:    UserRouter;
};

export const contract: PopulatedContractRouterPaths<AppRouter_> = populateContractRouterPaths({
  auth:    authRouter,
  client:  clientRouter,
  company: companyRouter,
  product: productRouter,
  quote:   quoteRouter,
  user:    userRouter,
  // [routes]
});

export * from "./auth/inputs.js";
export * from "./auth/entities.js";
export * from "./client/inputs.js";
export * from "./client/entities.js";
export * from "./company/inputs.js";
export * from "./company/entities.js";
export * from "./product/inputs.js";
export * from "./product/entities.js";
export * from "./quote/inputs.js";
export * from "./quote/entities.js";
export * from "./user/inputs.js";
export * from "./user/entities.js";
// [exports]
