import { router } from "../../_lib/define.js";
import { crudProductRoutes } from "./crud.routes.js";
import { suggestionRoutes } from "./suggestions.routes.js";

export const productRouter = router({
  ...crudProductRoutes,
  ...suggestionRoutes,
});

export type ProductRouter = typeof productRouter;
