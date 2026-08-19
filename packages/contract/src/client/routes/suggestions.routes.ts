import { route } from "../../_lib/define.js";
import { ClientInputs } from "../inputs.js";

export const suggestionRoutes = {
  suggestions: route({
    method: "GET",
    path: "/client/suggestions",
    input: ClientInputs.suggestionsInput,
    tags: ["Client"],
  }),
} as const;
