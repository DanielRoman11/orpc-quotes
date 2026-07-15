import { router } from "../../_lib/define.js";
import { crudClientRoutes } from "./crud.routes.js";
import { suggestionRoutes } from "./suggestions.routes.js";

export const clientRouter = router({
  ...crudClientRoutes,
  ...suggestionRoutes,
});

export type ClientRouter = typeof clientRouter;
