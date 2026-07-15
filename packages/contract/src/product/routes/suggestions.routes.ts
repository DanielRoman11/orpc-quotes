import { route } from "../../_lib/define.js";
import { ProductInputs } from "../inputs.js";

export const suggestionRoutes = {
  suggestions: route({
    method: "GET",
    path: "/product/suggestions",
    input: ProductInputs.suggestionsInput,
    tags: ["Product"],
  }),
} as const;
