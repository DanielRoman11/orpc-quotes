import { z } from "zod";
import { route, router }  from "../_lib/define.js";
import { ClientInputs }   from "./inputs.js";
import { ClientEntity }   from "./entities.js";

export const clientRouter = router({
  list:        route({ method: "GET",    path: "/client",             input: ClientInputs.findAll,     output: z.array(ClientEntity), tags: ["Client"] }),
  find:        route({ method: "GET",    path: "/client/{id}",        input: ClientInputs.find,        output: ClientEntity,          tags: ["Client"] }),
  create:      route({ method: "POST",   path: "/client",             input: ClientInputs.create,      output: ClientEntity,          tags: ["Client"] }),
  update:      route({ method: "PATCH",  path: "/client/{id}",        input: ClientInputs.update,      output: ClientEntity,          tags: ["Client"] }),
  remove:      route({ method: "DELETE", path: "/client/{id}",        input: ClientInputs.remove,      output: z.void(),              tags: ["Client"] }),
  suggestions: route({ method: "GET",    path: "/client/suggestions", input: ClientInputs.suggestions,                                tags: ["Client"] }),
});

export type ClientRouter = typeof clientRouter;
