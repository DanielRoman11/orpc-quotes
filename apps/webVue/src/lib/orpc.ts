import type { ContractRouterClient } from "@orpc/contract";
import { createORPCClient } from "@orpc/client";
import { OpenAPILink } from "@orpc/openapi-client/fetch";
import { createORPCVueQueryUtils } from "@orpc/vue-query";
import { getStoredAccessToken } from "./auth-session";
import { contract } from "@repo/contract";

const link = new OpenAPILink(contract, {
  url: import.meta.env.VITE_API_URL,
  headers: () => {
    const accessToken = getStoredAccessToken();
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  },
});

export const client: ContractRouterClient<typeof contract> =
  createORPCClient(link);

export const orpc = createORPCVueQueryUtils(client);
