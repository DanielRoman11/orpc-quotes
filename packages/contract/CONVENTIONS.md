# packages/contract — Conventions

## Rule 1 — 3 files per domain, always

```
<domain>/
  inputs.ts    ← all zod input schemas
  entities.ts  ← all zod output/entity schemas + inferred types
  index.ts     ← router only, imports from the two above
```

Never add a 4th file. If a domain grows, the files get longer — not wider.

## Rule 2 — inputs.ts structure

All inputs grouped in a single const object. No individual named exports per schema. Types are always inferred, never manually declared.

```ts
// ✅ correct
import { z } from "zod";

export const ClientInputs = {
  find: z.object({ id: z.number() }),
  findAll: z.object({
    page: z.number().default(1),
    search: z.string().optional(),
  }),
  create: z.object({ companyName: z.string(), email: z.string().optional() }),
  update: z.object({ id: z.number(), companyName: z.string().optional() }),
  remove: z.object({ id: z.number() }),
} as const;

export type ClientInputs = {
  [K in keyof typeof ClientInputs]: z.infer<(typeof ClientInputs)[K]>;
};
```

```ts
// ❌ wrong — file per input, manual type declarations
export const CreateClientInputSchema = z.object({ ... });
export type CreateClientInput = z.infer<typeof CreateClientInputSchema>;
```

## Rule 3 — entities.ts structure

Each entity is a named const + an inferred type of the same name. Related sub-entities defined above the parent that uses them.

```ts
// ✅ correct
import { z } from "zod";

export const ClientContactEntity = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
});

export const ClientEntity = z.object({
  id: z.number(),
  companyName: z.string(),
  email: z.string().nullable(),
  contacts: z.array(ClientContactEntity),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ClientContactEntity = z.infer<typeof ClientContactEntity>;
export type ClientEntity = z.infer<typeof ClientEntity>;
```

```ts
// ❌ wrong — manually written types, mismatched names
export interface IClient {
  id: number;
  companyName: string;
}
```

## Rule 4 — index.ts structure

Only imports and route definitions. No schema logic, no type declarations. Routes grouped with consistent column alignment for readability.

```ts
// ✅ correct
import { z } from "zod";
import { route, router } from "../_lib/define.js";
import { ClientInputs } from "./inputs.js";
import { ClientEntity } from "./entities.js";

export const clientRouter = router({
  list: route({
    method: "GET",
    path: "/client",
    input: ClientInputs.findAll,
    output: z.array(ClientEntity),
    tags: ["Client"],
  }),
  find: route({
    method: "GET",
    path: "/client/{id}",
    input: ClientInputs.find,
    output: ClientEntity,
    tags: ["Client"],
  }),
  create: route({
    method: "POST",
    path: "/client",
    input: ClientInputs.create,
    output: ClientEntity,
    tags: ["Client"],
  }),
  update: route({
    method: "PATCH",
    path: "/client/{id}",
    input: ClientInputs.update,
    output: ClientEntity,
    tags: ["Client"],
  }),
  remove: route({
    method: "DELETE",
    path: "/client/{id}",
    input: ClientInputs.remove,
    output: z.void(),
    tags: ["Client"],
  }),
});
```

```ts
// ❌ wrong — schema logic inside the router file
export const clientRouter = router({
  create: route({
    method: "POST",
    path: "/client",
    input: z.object({ companyName: z.string() }),
  }),
});
```

## Rule 5 — imports always use .js extensions

```ts
// ✅ correct
import { ClientInputs } from "./inputs.js";
import { route, router } from "../_lib/define.js";

// ❌ wrong
import { ClientInputs } from "./inputs.ts";
import { ClientInputs } from "./inputs";
```

## Rule 6 — src/index.ts is the only public surface

```ts
// ✅ correct
import {
  contract,
  ClientInputs,
  ClientEntity,
  AppRouter,
} from "@repo/contract";

// ❌ wrong
import { ClientInputs } from "@repo/contract/src/client/inputs";
import { clientRouter } from "@repo/contract/dist/client/index";
```

## Rule 7 — src/index.ts uses sentinel comments for scaffold auto-patching

```ts
import { populateContractRouterPaths } from "@orpc/contract";
// [imports]  ← scaffold injects new router imports above this line

export const contract = populateContractRouterPaths({
  // [routes]  ← scaffold injects new route entry above this line
});

export type AppRouter = typeof contract;

// [exports]  ← scaffold injects new export * lines above this line
```

## Rule 8 — naming conventions

| Thing         | Convention             | Example                                |
| ------------- | ---------------------- | -------------------------------------- |
| Input object  | `{Domain}Inputs`       | `ClientInputs`                         |
| Entity schema | `{Domain}Entity`       | `ClientEntity`                         |
| Sub-entity    | `{Domain}{Sub}Entity`  | `ClientContactEntity`                  |
| Router const  | `{domain}Router`       | `clientRouter`                         |
| Route keys    | camelCase verb or noun | `list`, `find`, `create`, `updateRole` |
| Tags          | `["{Domain}"]`         | `["Client"]`                           |
| Path params   | `{id}` style           | `/client/{id}`                         |

## Rule 9 — non-CRUD routes

Add domain-specific routes after the standard CRUD block, named by what they do.

```ts
export const quoteRouter = router({
  list:   route({ method: "GET",    path: "/quote",      ... }),
  find:   route({ method: "GET",    path: "/quote/{id}", ... }),
  create: route({ method: "POST",   path: "/quote",      ... }),
  update: route({ method: "PATCH",  path: "/quote/{id}", ... }),
  remove: route({ method: "DELETE", path: "/quote/{id}", ... }),

  approve:             route({ method: "PATCH", path: "/quote/{id}/approve",              input: QuoteInputs.approve,             output: QuoteEntity,      tags: ["Quote"] }),
  uploadAttachment:    route({ method: "POST",  path: "/quote/{id}/attachment",           input: QuoteInputs.uploadAttachment,    output: AttachmentEntity, tags: ["Quote"] }),
  manualLinkAttachment:route({ method: "POST",  path: "/quote/{id}/attachment/link",      input: QuoteInputs.manualLinkAttachment,output: AttachmentEntity, tags: ["Quote"] }),
  updateItemPrice:     route({ method: "PATCH", path: "/quote/{id}/item/{itemId}/price",  input: QuoteInputs.updateItemPrice,     output: QuoteItemEntity,  tags: ["Quote"] }),
});
```

## Rule 10 — shared/reusable schemas go in `_lib/`

```ts
// _lib/common.ts
import { z } from "zod";

export const PaginationInput = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

export const DateRangeInput = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});
```

```ts
// quote/inputs.ts
import { PaginationInput, DateRangeInput } from "../_lib/common.js";

export const QuoteInputs = {
  findAll: PaginationInput.extend({ status: z.string().optional() }).merge(
    DateRangeInput,
  ),
} as const;
```
