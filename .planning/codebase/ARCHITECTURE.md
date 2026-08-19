# Architecture

**Analysis Date:** 2026-04-08

## Pattern Overview

**Overall:** Monorepo with a contract-first API layer, a modular NestJS backend, and a Vue SPA frontend.

**Key Characteristics:**

- Keep shared API shape definitions in `packages/contract/src`, then consume them from both `apps/api/src` and `apps/web-admin/src`.
- Organize backend business logic by domain module under `apps/api/src/{auth,client,order,product,quote,user}` with Nest controllers, services, DTOs, and TypeORM entities.
- Organize frontend by application shell plus feature-first view folders under `apps/web-admin/src/views`, with shared transport code in `apps/web-admin/src/lib` and global state in `apps/web-admin/src/stores`.

## Layers

**Workspace orchestration:**

- Purpose: Define the repo-level build graph and workspace boundaries.
- Location: `package.json`, `turbo.json`, `apps/`, `packages/`.
- Contains: Bun workspace config, Turborepo tasks, app packages, shared packages.
- Depends on: Bun workspaces and package-local scripts.
- Used by: All development, build, lint, and type-check commands.

**Shared contract layer:**

- Purpose: Define HTTP route paths, methods, and request schemas once.
- Location: `packages/contract/src/index.ts`, `packages/contract/src/*/index.ts`, `packages/contract/src/*/routes/contracts.ts`, `packages/contract/src/*/schemas/index.ts`.
- Contains: oRPC contract routers, Zod schemas, shared domain types such as `AuthUser` and quote/client/product schema types.
- Depends on: `@orpc/contract` and `zod`.
- Used by: `apps/api/src/**/*.controller.ts` via `@Implement(contract.*)` and `apps/web-admin/src/lib/orpc.ts` via `createORPCClient`.

**Backend bootstrap/config layer:**

- Purpose: Initialize the Nest application, cross-cutting middleware, config validation, logging, ORM, and oRPC context.
- Location: `apps/api/src/main.ts` and `apps/api/src/app.module.ts`.
- Contains: Fastify bootstrap, global validation pipe, CORS, OpenAPI generation from the contract, env validation, TypeORM setup, logger setup, auth guard registration.
- Depends on: `@nestjs/*`, `@orpc/*`, `nestjs-pino`, `typeorm`, `@repo/contract`.
- Used by: All backend modules and every incoming API request.

**Backend domain module layer:**

- Purpose: Encapsulate each business area behind a Nest module.
- Location: `apps/api/src/auth/`, `apps/api/src/client/`, `apps/api/src/order/`, `apps/api/src/product/`, `apps/api/src/quote/`, `apps/api/src/user/`, `apps/api/src/mail/`.
- Contains: Controllers, services, DTOs, entities, decorators, and feature-local helpers.
- Depends on: Shared contract layer, TypeORM repositories, other feature modules when needed.
- Used by: `apps/api/src/app.module.ts` imports and intra-module service calls.

**Backend persistence layer:**

- Purpose: Persist domain state in Postgres using TypeORM entities and repositories.
- Location: `apps/api/src/*/entities/*.entity.ts` and repository injection inside `apps/api/src/*/*.service.ts`.
- Contains: Relational models such as `Quote`, `QuoteItem`, `Client`, `Product`, `Order`, and `User`.
- Depends on: TypeORM and Nest `TypeOrmModule.forFeature(...)` registration.
- Used by: Feature services such as `apps/api/src/quote/quote.service.ts`, `apps/api/src/client/client.service.ts`, and `apps/api/src/order/order.service.ts`.

**Frontend shell/router layer:**

- Purpose: Mount the SPA, install plugins, and switch between shell and auth-only routes.
- Location: `apps/web-admin/src/main.ts`, `apps/web-admin/src/App.vue`, `apps/web-admin/src/router/index.ts`, `apps/web-admin/src/layouts/*.vue`.
- Contains: Vue app bootstrap, Vue Query client, Pinia, PrimeVue setup, route guards, layout components.
- Depends on: Vue, Vue Router, Pinia, PrimeVue, Vue Query.
- Used by: All frontend pages.

**Frontend transport/state layer:**

- Purpose: Handle API access, auth session persistence, and reusable query/mutation behavior.
- Location: `apps/web-admin/src/lib/http.ts`, `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/lib/auth-session.ts`, `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/stores/layout.ts`.
- Contains: `fetch` helper, Axios instance, oRPC client, session cache helpers, Pinia-ish composable store state.
- Depends on: `@repo/contract`, `@orpc/*`, browser storage, `VITE_API_URL`.
- Used by: Feature composables and router guards.

**Frontend feature layer:**

- Purpose: Implement screens and screen-specific logic.
- Location: `apps/web-admin/src/views/**`, especially `apps/web-admin/src/views/quotes/`, `apps/web-admin/src/views/dashboard/`, `apps/web-admin/src/views/auth/`, `apps/web-admin/src/views/home/`.
- Contains: Vue views, feature components, CSS files, composables like `useQuotes` and `useStats`.
- Depends on: Router, shared lib helpers, stores, and API calls.
- Used by: Route records in `apps/web-admin/src/router/index.ts` and `router-view` in `apps/web-admin/src/App.vue`.

## Data Flow

**Contract-backed quote flow:**

1. Route definitions originate in `packages/contract/src/quote/routes/contracts.ts` and are composed into the root contract in `packages/contract/src/index.ts`.
2. The backend binds those routes in `apps/api/src/quote/quote.controller.ts` using `@Implement(contract.quote)` and delegates to `apps/api/src/quote/quote.service.ts`.
3. `apps/api/src/quote/quote.service.ts` reads and writes `Quote` and `QuoteItem` through TypeORM repositories registered in `apps/api/src/quote/quote.module.ts`.
4. The frontend loads quote data from `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, which currently calls raw HTTP through `apps/web-admin/src/lib/http.ts` for list and update flows.
5. Shared types for quote payloads come from `@repo/contract` imports inside `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

**Authentication flow:**

1. Auth endpoints are declared in `packages/contract/src/auth/routes/contracts.ts`.
2. Public auth handlers live in `apps/api/src/auth/auth.controller.ts`, backed by `apps/api/src/auth/auth.service.ts`.
3. Global request protection is enforced by `apps/api/src/auth/auth.guard.ts`, which is registered as `APP_GUARD` in `apps/api/src/app.module.ts`.
4. The guard attaches `request.user` after decoding the bearer token; that user object becomes part of the oRPC context declared in `apps/api/src/app.module.ts`.
5. The frontend restores, creates, and clears sessions in `apps/web-admin/src/stores/auth.ts`, with persistence handled by `apps/web-admin/src/lib/auth-session.ts`.
6. Route access is gated in `apps/web-admin/src/router/index.ts` by calling `restoreSession()` before each navigation.

**Dashboard/stats flow:**

1. The backend exposes a conventional Nest endpoint in `apps/api/src/app.controller.ts` at `GET /stats` and quote collection endpoints in `apps/api/src/quote/quote.controller.ts`.
2. The frontend dashboard composable `apps/web-admin/src/views/dashboard/composables/useStats.ts` currently derives its own metrics by requesting `/quote` through `apps/web-admin/src/lib/http.ts` instead of using `GET /stats`.
3. Aggregated numbers are converted into chart models inside `apps/web-admin/src/views/dashboard/composables/useStats.ts` and rendered by dashboard widgets under `apps/web-admin/src/views/dashboard/components/`.

**State Management:**

- Server state is primarily handled with Vue Query in `apps/web-admin/src/main.ts` and feature composables such as `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Session-like client state is handled in `apps/web-admin/src/stores/auth.ts` with module-level refs and browser storage.
- Layout/UI state is isolated in `apps/web-admin/src/stores/layout.ts`.
- Persistent backend state is managed with TypeORM entities and repositories in `apps/api/src/*/entities/*.entity.ts` and services.

## Key Abstractions

**Root contract router:**

- Purpose: Centralize the app-wide API surface.
- Examples: `packages/contract/src/index.ts`, `packages/contract/src/quote/index.ts`, `packages/contract/src/auth/index.ts`.
- Pattern: Compose feature routers into one exported `contract` object, then reuse it in both apps.

**Contract-implemented Nest controller:**

- Purpose: Map contract operations to service handlers without duplicating route definitions.
- Examples: `apps/api/src/auth/auth.controller.ts`, `apps/api/src/client/client.controller.ts`, `apps/api/src/quote/quote.controller.ts`, `apps/api/src/user/user.controller.ts`.
- Pattern: `@Implement(contract.feature)` returns an object of `implement(contract.feature.operation).handler(...)` callbacks.

**Feature service as business boundary:**

- Purpose: Keep persistence, calculations, and feature rules out of controllers.
- Examples: `apps/api/src/quote/quote.service.ts`, `apps/api/src/client/client.service.ts`, `apps/api/src/order/order.service.ts`, `apps/api/src/user/user.service.ts`.
- Pattern: Inject repositories and other services, then expose async CRUD or domain-specific methods.

**Entity graph around quotes:**

- Purpose: Represent the main business object and its related records.
- Examples: `apps/api/src/quote/entities/quote.entity.ts`, `apps/api/src/quote/entities/quoteItem.entity.ts`, `apps/api/src/client/entities/client.entity.ts`, `apps/api/src/order/entities/order.entity.ts`, `apps/api/src/user/entities/user.entity.ts`.
- Pattern: Use TypeORM relations so quote fetches can include `author`, `client`, `items`, and `order` in one query.

**Frontend composable feature controller:**

- Purpose: Concentrate feature-specific fetches, derived state, and mutations outside `.vue` templates.
- Examples: `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/web-admin/src/views/dashboard/composables/useStats.ts`.
- Pattern: A large composable exposes refs, computed values, async loaders, and mutation helpers to components.

**API client split:**

- Purpose: Support both typed oRPC access and direct HTTP access.
- Examples: `apps/web-admin/src/lib/orpc.ts` and `apps/web-admin/src/lib/http.ts`.
- Pattern: Use `client.user.image(...)` from oRPC where adopted, but still call `requestJson('/quote?...')` and raw `fetch` for several feature paths.

## Entry Points

**Backend runtime entry:**

- Location: `apps/api/src/main.ts`
- Triggers: `bun --cwd apps/api run dev`, `bun --cwd apps/api run build`, and production start for the API package.
- Responsibilities: Create the Fastify-backed Nest app, register validation, logging, CORS, and serve API reference docs generated from the shared contract.

**Backend composition root:**

- Location: `apps/api/src/app.module.ts`
- Triggers: Imported by `apps/api/src/main.ts` during bootstrap.
- Responsibilities: Wire config validation, TypeORM, oRPC request context, feature modules, and the global auth guard.

**Frontend runtime entry:**

- Location: `apps/web-admin/src/main.ts`
- Triggers: Vite startup via `bun --cwd apps/web-admin run dev` or production build output from `apps/web-admin/vite.config.ts`.
- Responsibilities: Create the Vue app, install Pinia, Vue Query, PrimeVue, and the router, then mount `apps/web-admin/src/App.vue`.

**Frontend route shell entry:**

- Location: `apps/web-admin/src/App.vue`
- Triggers: Mounted from `apps/web-admin/src/main.ts`.
- Responsibilities: Toggle between the main app shell and auth-only pages using route meta, render `router-view`, and mount global toast UI.

**Frontend route registry:**

- Location: `apps/web-admin/src/router/index.ts`
- Triggers: Installed into the app in `apps/web-admin/src/main.ts`.
- Responsibilities: Define route-to-view mapping, run auth restoration on navigation, and redirect guests to `/login`.

**Contract export entry:**

- Location: `packages/contract/src/index.ts`
- Triggers: Imported by both `apps/api/src/main.ts` and `apps/web-admin/src/lib/orpc.ts`.
- Responsibilities: Export shared schemas and the root contract router that drives API route generation and typed clients.

## Error Handling

**Strategy:** Use domain/service exceptions on the backend, route-level guard rejection for auth, and frontend catch blocks that convert unknown errors into user-friendly messages.

**Patterns:**

- Throw `ORPCError` from backend services and guards for request-facing failures, as seen in `apps/api/src/auth/auth.guard.ts`, `apps/api/src/client/client.service.ts`, and `apps/api/src/quote/quote.service.ts`.
- Use `ValidationPipe` in `apps/api/src/main.ts` plus Zod contract schemas in `packages/contract/src/*/routes/contracts.ts` for request validation.
- Wrap repository calls with helper functions from `apps/api/src/utils/common.ts` such as `to(...)` and `safe(...)` to normalize error capture.
- Convert fetch failures to thrown JSON payloads in `apps/web-admin/src/lib/http.ts`, then normalize them with helpers like `getErrorMessage(...)` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Cross-Cutting Concerns

**Logging:** Use Pino through `nestjs-pino` in `apps/api/src/app.module.ts` and `app.useLogger(app.get(Logger))` in `apps/api/src/main.ts`; some frontend code still logs directly with `console.error(...)` in `apps/web-admin/src/stores/auth.ts` and `apps/web-admin/src/views/dashboard/composables/useStats.ts`.

**Validation:** Validate env at startup in `apps/api/src/app.module.ts`, validate DTOs through Nest global pipes in `apps/api/src/main.ts`, and validate API shapes with Zod contracts in `packages/contract/src/*/routes/contracts.ts`.

**Authentication:** Enforce bearer-token auth globally via `apps/api/src/auth/auth.guard.ts`, expose public auth endpoints through `apps/api/src/auth/auth.controller.ts`, and restore client sessions in `apps/web-admin/src/stores/auth.ts` before route navigation in `apps/web-admin/src/router/index.ts`.

**Documentation:** Generate OpenAPI from the shared contract in `apps/api/src/main.ts` and serve it at `/reference`, rather than manually maintaining Swagger decorators for the oRPC modules.

**Notable hybrid edge:** `apps/api/src/order/order.controller.ts` remains a conventional Nest REST controller while `packages/contract/src/index.ts` does not include an `order` router. Treat `order` as backend-only REST until the shared contract is extended.

---

_Architecture analysis: 2026-04-08_
