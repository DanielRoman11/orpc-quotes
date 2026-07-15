import { router } from "../../_lib/define.js";
import { crudRoutes } from "./crud.routes.js";
import { itemRoutes } from "./items.routes.js";
import { attachmentRoutes } from "./attachments.routes.js";

export const quoteRouter = router({
  ...crudRoutes,
  ...itemRoutes,
  ...attachmentRoutes,
});

export type QuoteRouter = typeof quoteRouter;
