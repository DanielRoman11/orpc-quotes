import { router } from "../../_lib/define.js";
import { crudCompanyRoutes } from "./crud.routes.js";
import { roleRoutes } from "./roles.routes.js";
import { memberRoutes } from "./members.routes.js";
import { permissionRoutes } from "./permissions.routes.js";

export const companyRouter = router({
  ...crudCompanyRoutes,
  ...roleRoutes,
  ...memberRoutes,
  ...permissionRoutes,
});

export type CompanyRouter = typeof companyRouter;
