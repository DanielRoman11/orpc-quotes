import { z } from "zod";
import { route, router }   from "../_lib/define.js";
import { ProductInputs }   from "./inputs.js";
import { ProductEntity }   from "./entities.js";

export const productRouter = router({
  list:        route({ method: "GET",    path: "/product",            input: ProductInputs.list,         output: z.array(ProductEntity),  tags: ["Product"] }),
  find:        route({ method: "GET",    path: "/product/{id}",       input: ProductInputs.find,         output: ProductEntity,            tags: ["Product"] }),
  create:      route({ method: "POST",   path: "/product",            input: ProductInputs.create,       output: ProductEntity,            tags: ["Product"] }),
  update:      route({ method: "PUT",    path: "/product/{id}",       input: ProductInputs.update,       output: ProductEntity,            tags: ["Product"] }),
  delete:      route({ method: "DELETE", path: "/product/{id}",       input: ProductInputs.delete,       output: z.void(),                 tags: ["Product"] }),
  suggestions: route({ method: "GET",    path: "/product/suggestions", input: ProductInputs.suggestions,                                  tags: ["Product"] }),
});

export type ProductRouter = typeof productRouter;
