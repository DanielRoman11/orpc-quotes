# AGENTS.md

## Hard Rules (Cross-Repo)

- **NO `any` type.** Never use `as any`, `as unknown as any`, `@ts-expect-error` to bypass type-checking. Use `as never` for gRPC/contract boundary bridging (established codebase pattern), or add proper mappers. `any` is banned.

## Source Of Truth

- Ignore the root `README.md` for repo structure; it is still the default Turborepo starter text. Trust `package.json`, `turbo.json`, and package-local configs instead.
- Always read `.planning/codebase/` before making non-trivial changes or architectural assumptions. Treat these documents as required project context, especially:
- `.planning/codebase/STACK.md` for tooling, runtimes, and dependency expectations.
- `.planning/codebase/ARCHITECTURE.md` and `.planning/codebase/STRUCTURE.md` for system layout, module boundaries, and key entry points.
- `.planning/codebase/CONVENTIONS.md` and `.planning/codebase/TESTING.md` for code style, patterns, and verification expectations.
- `.planning/codebase/INTEGRATIONS.md` and `.planning/codebase/CONCERNS.md` for external dependencies, operational constraints, and known fragile areas.
- If `.planning/codebase/` exists and conflicts with assumptions from other docs, prefer the codebase map and verify against live code.

## Workspace Shape

- Real workspaces are `apps/api`, `apps/web-admin`, and `packages/{contract,eslint-config,prettier-config,typescript-config,ui}`.
- Cross-app API types live in `packages/contract/src`. That package exports `src/index.ts` directly, not `dist`, so contract edits affect both API and web immediately.

## Package Manager

- Use `bun`, not `npm`. This repo uses Bun workspaces (`packageManager: bun@1.3.9`), `workspace:*` dependencies, and a local path dependency for `@repo/contract`; `npm install` will fail.

## Commands

- Root tasks: `bun run dev`, `bun run build`, `bun run lint`, `bun run check-types`.
- `turbo.json` only wires `build`, `lint`, `check-types`, and `dev`. There is no root `test` task.
- Focused web commands: `bun --cwd apps/web-admin run dev`, `bun --cwd apps/web-admin run type-check`, `bun --cwd apps/web-admin run lint`, `bun --cwd apps/web-admin run build`.
- Focused API commands: `bun --cwd apps/api run dev`, `bun --cwd apps/api run lint`, `bun --cwd apps/api run build`, `bun --cwd apps/api run test`, `bun --cwd apps/api run test:e2e`.
- Focused contract check: `bun --cwd packages/contract run check-types`.

## Temporal Over Date

- Always use `Temporal` API for date/time, never `Date`. Uses polyfill `@js-temporal/polyfill` — import from `@js-temporal/polyfill`.
- See `.planning/codebase/CONVENTIONS.md` for replacement patterns and guidance.
- Use `performance.now()` for elapsed time measurements, not `Temporal`.

## Formatting Gotcha

- Root `bun run format` only formats `**/*.{ts,tsx,md}`. It will not format `.vue` files.
- For frontend edits that touch `.vue`, use `bun --cwd apps/web-admin run format`.
- For API formatting, use `bun --cwd apps/api run format`.

## API Setup

- Local Postgres is defined in `docker-compose.yml`: Postgres 15 on `localhost:5432`, database `quotes`, user `postgres`, password `password`.
- API env load order is in `apps/api/src/app.module.ts`: `.env.development.local`, `.env.development`, `.env`, `.env.test`.
- Required backend env vars are `DATABASE_URL`, `BREVO_KEY`, and `BREVO_SENDER_EMAIL`. `PORT` defaults to `3000`.

## API Architecture

- The Nest app uses Fastify, not Express (`NestFastifyApplication` in `apps/api/src/main.ts`).
- oRPC is wired through `ORPCModule.forRootAsync(...)` in `apps/api/src/app.module.ts`; contract-backed endpoints are implemented with `@Implement(contract.*)` controllers.
- OpenAPI docs are generated from `@repo/contract` and served at `http://localhost:3000/reference`.

## Frontend Architecture

- The Vue app is in `apps/web-admin` and uses Vue 3 + Vite + PrimeVue + Pinia.
- The router currently uses `createMemoryHistory()` in `apps/web-admin/src/router/index.ts`. Do not assume browser history behavior.
- The `@/*` alias is defined only for the web app in `apps/web-admin/tsconfig.app.json`.

## Current Integration State

- Do not assume the frontend is fully migrated to oRPC/TanStack Query. The web package has `@orpc/*` and `@tanstack/vue-query` installed, but `apps/web-admin/src/main.ts` currently installs only Pinia, PrimeVue, and the router.
- There is still direct `axios` usage in the web app for API calls. When changing API shapes, inspect both `packages/contract` and the current frontend call sites before assuming one client layer.

## Change Order For API Work

- For any endpoint shape change that should be shared across backend and frontend, update `packages/contract/src` first, then the Nest implementation in `apps/api`, then the Vue consumer in `apps/web-admin`.
- Verify cross-stack changes with `bun run check-types` at the repo root; add package-local checks if you touched only one side.

<!-- GSD:project-start source:PROJECT.md -->

## Project

**oRPC Quotes Attachment Centralization**

This is an existing quotes management monorepo with a NestJS API, shared oRPC contract package, and Vue frontend for internal staff workflows. The current project focus is replacing the legacy quote entity-centric attachment approach with a quote-linked attachment model that centralizes invoices, quote artifacts, calculations, and related metadata, with Google Drive used as the backing file store.

**Core Value:** Internal staff can attach, organize, and retrieve quote-related documents through one consistent quote-linked attachment flow without keeping file storage logic inside the legacy quote entity model.

### Constraints

- **Access control**: Only internal staff can use this flow — it must remain behind existing guards
- **Storage model**: Google Drive is the source of truth for uploaded files — the API stores returned links and metadata, not local file blobs
- **Architecture**: Cross-stack API shape changes should follow contract first, then backend, then frontend — this repo depends on `@repo/contract`
- **Platform**: Backend persistence remains in Postgres through TypeORM — new attachment data should fit the existing ORM-backed model
<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->

## Technology Stack

## Languages

- TypeScript - primary language across the monorepo root in `package.json`, the Nest backend in `apps/api/package.json`, the Vue frontend in `apps/web-admin/package.json`, and the shared contract package in `packages/contract/package.json`.
- Vue Single-File Components - UI layer in `apps/web-admin/src/**/*.vue`, compiled through Vite and `vue-tsc` from `apps/web-admin/package.json`.
- CSS - frontend styling entrypoint in `apps/web-admin/src/assets/styles/main.css` (global.css deprecated), with Tailwind integration configured in `apps/web-admin/vite.config.ts`.
- JSON config - workspace and tool configuration in `package.json`, `turbo.json`, `apps/api/nest-cli.json`, `apps/api/tsconfig.json`, `apps/web-admin/tsconfig.app.json`, and `packages/contract/tsconfig.json`.

## Runtime

- Bun 1.3.9 is the workspace package manager from `package.json`.
- Node.js >=18 is required at the root per `package.json`.
- `apps/web-admin/package.json` raises the frontend engine requirement to `^20.19.0 || >=22.12.0`.
- The backend runs on Node with NestJS and Fastify in `apps/api/src/main.ts`.
- Bun 1.3.9 - workspace package manager declared in `package.json`.
- Lockfile: present as `bun.lock`.

## Frameworks

- NestJS 11 - backend application framework in `apps/api/package.json`, bootstrapped from `apps/api/src/main.ts` and wired in `apps/api/src/app.module.ts`.
- Fastify adapter for NestJS - HTTP server runtime in `apps/api/src/main.ts` via `@nestjs/platform-fastify`.
- Vue 3.5 - frontend application framework in `apps/web-admin/package.json`, mounted in `apps/web-admin/src/main.ts`.
- Vue Router 5 - SPA routing in `apps/web-admin/src/router/index.ts`.
- Pinia 3 - client-side state store installed in `apps/web-admin/src/main.ts` and used in `apps/web-admin/src/stores/auth.ts`.
- oRPC 1.13 - shared contract/API layer across `packages/contract/src/index.ts`, `apps/api/src/auth/auth.controller.ts`, and `apps/web-admin/src/lib/orpc.ts`.
- Jest 30 - backend unit and e2e test runner configured in `apps/api/package.json`.
- Supertest 7 - backend HTTP testing dependency in `apps/api/package.json`.
- No frontend test framework is detected in `apps/web-admin/package.json`.
- Turborepo 2.9 - workspace task runner in `package.json` and `turbo.json`.
- Vite 8 - frontend dev server and bundler in `apps/web-admin/package.json` and `apps/web-admin/vite.config.ts`.
- Vue TSC 3.2 - frontend type-checking in `apps/web-admin/package.json`.
- Nest CLI with SWC builder - backend build pipeline in `apps/api/nest-cli.json`.
- TypeORM 0.3 - backend ORM configured in `apps/api/src/app.module.ts`.
- Prettier 3 - formatting from `package.json`, `apps/api/package.json`, `apps/web-admin/package.json`, and shared config in `packages/prettier-config/index.json`.
- ESLint 9 - linting shared through `packages/eslint-config/package.json` and consumed by `apps/api/package.json` and `apps/web-admin/package.json`.

## Key Dependencies

- `@repo/contract` - shared API contract package exported directly from `packages/contract/src/index.ts`, consumed by both `apps/api` and `apps/web-admin`.
- `@orpc/nest`, `@orpc/openapi`, `@orpc/server`, `@orpc/zod` - backend contract implementation and OpenAPI generation in `apps/api/package.json`, used in `apps/api/src/app.module.ts` and `apps/api/src/main.ts`.
- `@orpc/client`, `@orpc/openapi-client`, `@orpc/vue-query`, `@tanstack/vue-query` - frontend typed API client stack in `apps/web-admin/package.json`, instantiated in `apps/web-admin/src/lib/orpc.ts` and installed in `apps/web-admin/src/main.ts`.
- `typeorm` and `pg` - PostgreSQL persistence layer in `apps/api/package.json`, configured in `apps/api/src/app.module.ts` and used by modules such as `apps/api/src/quote/quote.module.ts` and `apps/api/src/client/client.module.ts`.
- `@nestjs/config` + `joi` - environment loading and validation in `apps/api/src/app.module.ts`.
- `nestjs-pino` + `pino-pretty` - backend structured logging in `apps/api/src/app.module.ts` and `apps/api/src/main.ts`.
- `@getbrevo/brevo` - transactional email integration in `apps/api/src/mail/mail.service.ts`.
- `axios` - still used for frontend HTTP access alongside fetch/oRPC in `apps/web-admin/src/lib/http.ts`.
- `primevue`, `primeicons`, `@primeuix/themes` - UI component system in `apps/web-admin/package.json`, configured in `apps/web-admin/src/plugins/primevue.ts` and installed from `apps/web-admin/src/main.ts`.
- `tailwindcss`, `@tailwindcss/vite`, `tailwindcss-primeui` - frontend styling pipeline in `apps/web-admin/package.json` and `apps/web-admin/vite.config.ts`.
- `bignumber.js` - numeric calculations in both backend and frontend from `apps/api/package.json` and `apps/web-admin/package.json`.

## Configuration

- Backend environment variables are loaded by `ConfigModule.forRoot` in `apps/api/src/app.module.ts` using the file order `.env.development.local`, `.env.development`, `.env`, `.env.test`.
- Backend variables validated in `apps/api/src/app.module.ts`: `NODE_ENV`, `PORT`, `DATABASE_URL`, `BREVO_KEY`, `BREVO_SENDER_NAME`, `BREVO_SENDER_EMAIL`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`, `AUTH_TOKEN_SECRET`, and `AUTH_ALLOWED_DOMAIN`.
- Frontend runtime API base URL is `VITE_API_URL`, used in `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/lib/http.ts`, and `apps/web-admin/src/stores/auth.ts`.
- Environment files exist at `apps/api/.env` and `apps/web-admin/.env`.
- Workspace task orchestration lives in `turbo.json`.
- Backend compile settings live in `apps/api/tsconfig.json` and `apps/api/nest-cli.json`.
- Frontend compile and alias settings live in `apps/web-admin/tsconfig.app.json`, `apps/web-admin/tsconfig.json`, and `apps/web-admin/vite.config.ts`.
- Shared contract compile settings live in `packages/contract/tsconfig.json`.
- Shared formatting rules live in `packages/prettier-config/index.json`.

## Styling Guidelines

- Follow the design system in `DESIGN.md` (Framer-inspired dark theme with pure black background, Framer Blue accents, pill-shaped buttons)
- **Prefer minimal borders**: Use background colors and subtle shadows instead of visible borders, similar to `CreateQuoteDetails.vue` pattern
- CSS entry point is `apps/web-admin/src/assets/styles/main.css` (global.css has been deprecated)
- Use Tailwind v4 with `@theme` for custom properties
- Avoid blue ring borders (`rgba(0, 153, 255, 0.15)`) on cards and containers - keep them borderless for cleaner look
- Form inputs and buttons can still use accent colors for interactive states

## Platform Requirements

- Bun workspaces are required by `package.json` and the workspace layout in `package.json`.
- Node.js must satisfy the root and app engine ranges in `package.json` and `apps/web-admin/package.json`.
- A PostgreSQL database connection is required through `DATABASE_URL` in `apps/api/src/app.module.ts`.
- Local database development is expected through `docker-compose.yml` plus the backend `DATABASE_URL` setting referenced by `apps/api/src/app.module.ts`.
- The frontend expects the backend to be reachable at `VITE_API_URL` and the backend CORS allowlist currently includes `http://localhost:5173` in `apps/api/src/main.ts`.
- The backend production path is `node dist/main` from `apps/api/package.json`.
- TypeORM `synchronize` and SQL logging are disabled in production mode inside `apps/api/src/app.module.ts`.
- Deployment target is not explicitly configured in repository files; no Dockerfile, infrastructure-as-code, or CI deployment config is detected.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

## Naming Patterns

- Use kebab-case for backend TypeScript files in `apps/api/src`, including DTOs such as `apps/api/src/quote/dto/create-quote.dto.ts`, `apps/api/src/quote/dto/find-all-quotes.input.ts`, and services/controllers like `apps/api/src/client/client.service.ts`.
- Use PascalCase for Vue single-file components in `apps/web-admin/src`, such as `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue`, `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`, and `apps/web-admin/src/views/auth/LoginView.vue`.
- Use lower-case feature folders for domain grouping: `apps/api/src/quote`, `apps/api/src/auth`, `apps/web-admin/src/views/quotes`, and `packages/contract/src/quote`.
- Current contract files in `packages/contract/src/**/*.ts` also use lower-case feature folders plus `index.ts` and `contracts.ts` entry files, for example `packages/contract/src/quote/routes/contracts.ts`.
- Use camelCase for functions and methods throughout the repo: `generateConsecutive()` in `apps/api/src/quote/quote.service.ts`, `extractBearerToken()` in `apps/api/src/auth/auth.guard.ts`, `restoreSession()` in `apps/web-admin/src/stores/auth.ts`, and `normalizeQuoteUpdateInput()` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Prefix boolean-returning helpers with `is`, `has`, or `can` when practical: `isAuthenticated` in `apps/web-admin/src/stores/auth.ts`, `isFormValid` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `hasAuthorImage()` in `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`.
- Use descriptive camelCase locals and refs: `authorizationHeader` in `apps/api/src/auth/auth.guard.ts`, `clientSearchTimeout` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `queryClient` in `apps/web-admin/src/main.ts`.
- Use UPPER_SNAKE_CASE for module-level constants and env-backed values: `API_URL` and `APP_ACCESS_KEY` in `apps/web-admin/src/stores/auth.ts`.
- Use singular names for entity/repository pairs in Nest services: `quoteRepo` in `apps/api/src/quote/quote.service.ts` and `clientRepo` in `apps/api/src/client/client.service.ts`.
- Use PascalCase for classes, interfaces, and exported types: `CreateQuoteDto` in `apps/api/src/quote/dto/create-quote.dto.ts`, `PaginationResult` in `apps/api/src/utils/common.ts`, `AuthSession` in `packages/contract/src/auth/schemas/index.ts`, and `QuoteListOutput` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Use `type` aliases for frontend composition helpers and ORPC inference output: `QuoteClientInput`, `ClientInputs`, and `EditableQuoteResponse` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Code Style

- Use Prettier via the shared config in `packages/prettier-config/index.json`.
- Current enforced settings from `packages/prettier-config/index.json`: no semicolons, single quotes, `printWidth: 100`, `trailingComma: 'all'`, and `tabWidth: 2`.
- Both app-level Prettier configs point to the shared package: `apps/api/.prettierrc` and `apps/web-admin/.prettierrc`.
- Root formatting only covers `**/*.{ts,tsx,md}` from `package.json`; format Vue files with `bun --cwd apps/web-admin run format` from `apps/web-admin/package.json`.
- Use ESLint 9 flat config everywhere.
- Shared base rules live in `packages/eslint-config/base.mjs`; backend extends `packages/eslint-config/node.mjs` through `apps/api/eslint.config.mjs`, and frontend extends `packages/eslint-config/vue.mjs` through `apps/web-admin/eslint.config.mjs`.
- The shared config disables strict TypeScript rules like `@typescript-eslint/no-explicit-any` and explicit return type requirements in `packages/eslint-config/base.mjs`.
- Backend adds only one local override: warn on `console` in `apps/api/eslint.config.mjs`.
- Vue config turns off `vue/multi-word-component-names` in `packages/eslint-config/vue.mjs`.

## Import Organization

- **Icons**: Always use Lucide icons (`lucide-vue-next`) or shadcn/ui components for icons. Never use primeicons (`pi-` classes) or inline SVGs.
- Use `@/*` for app-local imports in both apps: defined in `apps/api/tsconfig.json` and `apps/web-admin/tsconfig.app.json`.
- Use `@repo/contract` for shared API types/contracts across `apps/api/src/main.ts`, `apps/api/src/auth/auth.service.ts`, `apps/web-admin/src/lib/orpc.ts`, and `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- `packages/contract` uses relative imports with explicit `.ts` extensions, such as `packages/contract/src/index.ts` and `packages/contract/src/quote/routes/contracts.ts`.

## Error Handling

- In backend services, prefer domain-specific exceptions instead of silent failures. Current pattern is `ORPCError` for API-visible failures in `apps/api/src/client/client.service.ts`, `apps/api/src/auth/auth.guard.ts`, and `apps/api/src/auth/auth.service.ts`.
- Use the tuple helpers `to()` and `safe()` from `apps/api/src/utils/common.ts` to avoid repeated `try/catch` blocks around repository and parsing calls.
- For missing HTTP auth state, throw early with a specific message, as in `extractBearerToken()` inside `apps/api/src/auth/auth.guard.ts`.
- Backend also still mixes Nest exceptions and generic `Error` throws in `apps/api/src/quote/quote.service.ts`; when editing that service, preserve the externally visible message format and prefer existing `ORPCError` branches over introducing ad hoc return values.
- Frontend network helpers throw on non-OK responses in `apps/web-admin/src/lib/http.ts`, and callers convert unknown errors into toast text with `getErrorMessage()` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Frontend components/composables usually log the raw error and keep UI responsive rather than rethrowing, as in `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`.

## Logging

- Backend app bootstrap installs Pino through `LoggerModule.forRoot()` in `apps/api/src/app.module.ts` and `app.useLogger(app.get(Logger))` in `apps/api/src/main.ts`.
- Nest controllers may allocate `Logger` instances, as in `apps/api/src/quote/quote.controller.ts`, although current handlers mostly delegate without explicit log calls.
- Frontend uses `console.error(...)` for recoverable UI/network failures in `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`.
- Avoid adding new `console.log(...)` calls; one debug log still exists in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Comments

- Keep comments sparse and practical.
- Use inline comments to explain non-obvious intent, such as cache behavior in `apps/web-admin/src/stores/auth.ts`, async placeholder notes in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and fallback lookup behavior in `apps/api/src/user/user.service.ts`.
- Use grouping comments in large Vue `<script setup>` destructures to document UI sections, as seen in `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue`.
- Use JSDoc selectively for shared helpers, not for most application code.
- Current examples are in `apps/api/src/utils/common.ts` and `apps/api/src/mail/mail.service.ts`.
- Do not expect consistent documentation coverage on services, controllers, or composables.

## Function Design

- Small Nest services like `apps/api/src/client/client.service.ts` keep one method per CRUD action.
- Frontend composables may be large and stateful; `apps/web-admin/src/views/quotes/composables/useQuotes.ts` centralizes normalization, queries, mutations, validation, and UI state in one module.
- Use typed DTO/classes on the backend (`CreateQuoteDto`, `UpdateClientDto`) and inferred contract types on the frontend (`CreateQuoteInput`, `UpdateQuoteInput`).
- Normalize loose UI input before sending it over the wire with helper functions like `toOptionalNumber()`, `toOptionalDateString()`, `normalizeClient()`, and `normalizeItems()` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Event handlers usually accept explicit object shapes instead of `any`, for example `onPageChange(event: { page: number })` in `apps/web-admin/src/views/quotes/components/QuotesTableView.vue` and `onCellEditComplete(event: { newValue: unknown; field: string; data: QuoteItem })` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Backend service methods usually return ORM results directly (`Quote`, `Client`, `UpdateResult`, `DeleteResult`) rather than wrapper objects; see `apps/api/src/client/client.service.ts` and `apps/api/src/quote/quote.service.ts`.
- Shared pagination helpers return structured objects with `data`, `total`, `page`, `limit`, and booleans from `apps/api/src/utils/common.ts`.
- Vue composables return a flat object of refs, computed state, and handlers for template consumption, as in the return blocks of `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Module Design

- Nest backend favors one class per file with named exports, such as `QuoteService`, `AuthGuard`, and `CreateQuoteDto` in `apps/api/src/**`.
- Frontend utilities/composables export named helpers or one default composable plus named secondary composables, as in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Contract package exports constants and types from per-feature `index.ts` files, then re-exports them from `packages/contract/src/index.ts`.
- Use barrel files in `packages/contract/src/*/index.ts` and `apps/api/src/mail/index.ts`.
- App code outside those areas imports concrete files directly instead of creating broad barrels.

## Repository-Specific Guidance

- Follow app-level formatting rules (no semicolons, single quotes) in `apps/api/src/**` and `apps/web-admin/src/**`.
- Preserve the current contract package style when editing `packages/contract/src/**`; those files currently use double quotes and semicolons in `packages/contract/src/index.ts` and `packages/contract/src/quote/routes/contracts.ts`.
- For cross-stack API changes, type the contract first in `packages/contract/src/**`, then update Nest handlers in `apps/api/src/**`, then update Vue consumers in `apps/web-admin/src/**`.
- Prefer alias imports over deep relative paths inside apps, and prefer contract-inferred types over duplicating request/response shapes in new frontend code.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

## Pattern Overview

- Keep shared API shape definitions in `packages/contract/src`, then consume them from both `apps/api/src` and `apps/web-admin/src`.
- Organize backend business logic by domain module under `apps/api/src/{auth,client,order,product,quote,user}` with Nest controllers, services, DTOs, and TypeORM entities.
- Organize frontend by application shell plus feature-first view folders under `apps/web-admin/src/views`, with shared transport code in `apps/web-admin/src/lib` and global state in `apps/web-admin/src/stores`.

## Layers

- Purpose: Define the repo-level build graph and workspace boundaries.
- Location: `package.json`, `turbo.json`, `apps/`, `packages/`.
- Contains: Bun workspace config, Turborepo tasks, app packages, shared packages.
- Depends on: Bun workspaces and package-local scripts.
- Used by: All development, build, lint, and type-check commands.
- Purpose: Define HTTP route paths, methods, and request schemas once.
- Location: `packages/contract/src/index.ts`, `packages/contract/src/*/index.ts`, `packages/contract/src/*/routes/contracts.ts`, `packages/contract/src/*/schemas/index.ts`.
- Contains: oRPC contract routers, Zod schemas, shared domain types such as `AuthUser` and quote/client/product schema types.
- Depends on: `@orpc/contract` and `zod`.
- Used by: `apps/api/src/**/*.controller.ts` via `@Implement(contract.*)` and `apps/web-admin/src/lib/orpc.ts` via `createORPCClient`.
- Purpose: Initialize the Nest application, cross-cutting middleware, config validation, logging, ORM, and oRPC context.
- Location: `apps/api/src/main.ts` and `apps/api/src/app.module.ts`.
- Contains: Fastify bootstrap, global validation pipe, CORS, OpenAPI generation from the contract, env validation, TypeORM setup, logger setup, auth guard registration.
- Depends on: `@nestjs/*`, `@orpc/*`, `nestjs-pino`, `typeorm`, `@repo/contract`.
- Used by: All backend modules and every incoming API request.
- Purpose: Encapsulate each business area behind a Nest module.
- Location: `apps/api/src/auth/`, `apps/api/src/client/`, `apps/api/src/order/`, `apps/api/src/product/`, `apps/api/src/quote/`, `apps/api/src/user/`, `apps/api/src/mail/`.
- Contains: Controllers, services, DTOs, entities, decorators, and feature-local helpers.
- Depends on: Shared contract layer, TypeORM repositories, other feature modules when needed.
- Used by: `apps/api/src/app.module.ts` imports and intra-module service calls.
- Purpose: Persist domain state in Postgres using TypeORM entities and repositories.
- Location: `apps/api/src/*/entities/*.entity.ts` and repository injection inside `apps/api/src/*/*.service.ts`.
- Contains: Relational models such as `Quote`, `QuoteItem`, `Client`, `Product`, `Order`, and `User`.
- Depends on: TypeORM and Nest `TypeOrmModule.forFeature(...)` registration.
- Used by: Feature services such as `apps/api/src/quote/quote.service.ts`, `apps/api/src/client/client.service.ts`, and `apps/api/src/order/order.service.ts`.
- Purpose: Mount the SPA, install plugins, and switch between shell and auth-only routes.
- Location: `apps/web-admin/src/main.ts`, `apps/web-admin/src/App.vue`, `apps/web-admin/src/router/index.ts`, `apps/web-admin/src/layouts/*.vue`.
- Contains: Vue app bootstrap, Vue Query client, Pinia, PrimeVue setup, route guards, layout components.
- Depends on: Vue, Vue Router, Pinia, PrimeVue, Vue Query.
- Used by: All frontend pages.
- Purpose: Handle API access, auth session persistence, and reusable query/mutation behavior.
- Location: `apps/web-admin/src/lib/http.ts`, `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/lib/auth-session.ts`, `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/stores/layout.ts`.
- Contains: `fetch` helper, Axios instance, oRPC client, session cache helpers, Pinia-ish composable store state.
- Depends on: `@repo/contract`, `@orpc/*`, browser storage, `VITE_API_URL`.
- Used by: Feature composables and router guards.
- Purpose: Implement screens and screen-specific logic.
- Location: `apps/web-admin/src/views/**`, especially `apps/web-admin/src/views/quotes/`, `apps/web-admin/src/views/dashboard/`, `apps/web-admin/src/views/auth/`, `apps/web-admin/src/views/home/`.
- Contains: Vue views, feature components, CSS files, composables like `useQuotes` and `useStats`.
- Depends on: Router, shared lib helpers, stores, and API calls.
- Used by: Route records in `apps/web-admin/src/router/index.ts` and `router-view` in `apps/web-admin/src/App.vue`.

## Data Flow

- Server state is primarily handled with Vue Query in `apps/web-admin/src/main.ts` and feature composables such as `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Session-like client state is handled in `apps/web-admin/src/stores/auth.ts` with module-level refs and browser storage.
- Layout/UI state is isolated in `apps/web-admin/src/stores/layout.ts`.
- Persistent backend state is managed with TypeORM entities and repositories in `apps/api/src/*/entities/*.entity.ts` and services.

## Key Abstractions

- Purpose: Centralize the app-wide API surface.
- Examples: `packages/contract/src/index.ts`, `packages/contract/src/quote/index.ts`, `packages/contract/src/auth/index.ts`.
- Pattern: Compose feature routers into one exported `contract` object, then reuse it in both apps.
- Purpose: Map contract operations to service handlers without duplicating route definitions.
- Examples: `apps/api/src/auth/auth.controller.ts`, `apps/api/src/client/client.controller.ts`, `apps/api/src/quote/quote.controller.ts`, `apps/api/src/user/user.controller.ts`.
- Pattern: `@Implement(contract.feature)` returns an object of `implement(contract.feature.operation).handler(...)` callbacks.
- Purpose: Keep persistence, calculations, and feature rules out of controllers.
- Examples: `apps/api/src/quote/quote.service.ts`, `apps/api/src/client/client.service.ts`, `apps/api/src/order/order.service.ts`, `apps/api/src/user/user.service.ts`.
- Pattern: Inject repositories and other services, then expose async CRUD or domain-specific methods.
- Purpose: Represent the main business object and its related records.
- Examples: `apps/api/src/quote/entities/quote.entity.ts`, `apps/api/src/quote/entities/quoteItem.entity.ts`, `apps/api/src/client/entities/client.entity.ts`, `apps/api/src/order/entities/order.entity.ts`, `apps/api/src/user/entities/user.entity.ts`.
- Pattern: Use TypeORM relations so quote fetches can include `author`, `client`, `items`, and `order` in one query.
- Purpose: Concentrate feature-specific fetches, derived state, and mutations outside `.vue` templates.
- Examples: `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/web-admin/src/views/dashboard/composables/useStats.ts`.
- Pattern: A large composable exposes refs, computed values, async loaders, and mutation helpers to components.
- Purpose: Support both typed oRPC access and direct HTTP access.
- Examples: `apps/web-admin/src/lib/orpc.ts` and `apps/web-admin/src/lib/http.ts`.
- Pattern: Use `client.user.image(...)` from oRPC where adopted, but still call `requestJson('/quote?...')` and raw `fetch` for several feature paths.

## Entry Points

- Location: `apps/api/src/main.ts`
- Triggers: `bun --cwd apps/api run dev`, `bun --cwd apps/api run build`, and production start for the API package.
- Responsibilities: Create the Fastify-backed Nest app, register validation, logging, CORS, and serve API reference docs generated from the shared contract.
- Location: `apps/api/src/app.module.ts`
- Triggers: Imported by `apps/api/src/main.ts` during bootstrap.
- Responsibilities: Wire config validation, TypeORM, oRPC request context, feature modules, and the global auth guard.
- Location: `apps/web-admin/src/main.ts`
- Triggers: Vite startup via `bun --cwd apps/web-admin run dev` or production build output from `apps/web-admin/vite.config.ts`.
- Responsibilities: Create the Vue app, install Pinia, Vue Query, PrimeVue, and the router, then mount `apps/web-admin/src/App.vue`.
- Location: `apps/web-admin/src/App.vue`
- Triggers: Mounted from `apps/web-admin/src/main.ts`.
- Responsibilities: Toggle between the main app shell and auth-only pages using route meta, render `router-view`, and mount global toast UI.
- Location: `apps/web-admin/src/router/index.ts`
- Triggers: Installed into the app in `apps/web-admin/src/main.ts`.
- Responsibilities: Define route-to-view mapping, run auth restoration on navigation, and redirect guests to `/login`.
- Location: `packages/contract/src/index.ts`
- Triggers: Imported by both `apps/api/src/main.ts` and `apps/web-admin/src/lib/orpc.ts`.
- Responsibilities: Export shared schemas and the root contract router that drives API route generation and typed clients.

## Error Handling

- Throw `ORPCError` from backend services and guards for request-facing failures, as seen in `apps/api/src/auth/auth.guard.ts`, `apps/api/src/client/client.service.ts`, and `apps/api/src/quote/quote.service.ts`.
- Use `ValidationPipe` in `apps/api/src/main.ts` plus Zod contract schemas in `packages/contract/src/*/routes/contracts.ts` for request validation.
- Wrap repository calls with helper functions from `apps/api/src/utils/common.ts` such as `to(...)` and `safe(...)` to normalize error capture.
- Convert fetch failures to thrown JSON payloads in `apps/web-admin/src/lib/http.ts`, then normalize them with helpers like `getErrorMessage(...)` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Cross-Cutting Concerns

<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

### Always Use

- **caveman** - Token compression. Load always via `skill(name="caveman")` at task start. Use level: `lite` for simple tasks, `full` (default) for standard work, `ultra` for max compression.

### Context Triggers

Load skill when working in matching context:

| Context                                               | Skills to Load                                              |
| ----------------------------------------------------- | ----------------------------------------------------------- |
| `apps/api/src/**/*.ts` (backend)                      | `nestjs-best-practices`, `zod`, `typescript-advanced-types` |
| `apps/api/src/**/eslint.config.mjs` or linting        | `oxlint`                                                    |
| `apps/web-admin/src/**/*.vue`                            | `vue`, `vue-best-practices`                                 |
| `apps/web-admin/src/**/*.ts` (composables/stores)        | `vue-pinia-best-practices`                                  |
| `apps/web-admin/src/**/vite.config.ts` or frontend build | `vite`                                                      |
| Styling `.vue` files                                  | `tailwind-css-patterns`, `tailwind-v4-shadcn`               |
| UI components                                         | `shadcn`, `frontend-design`                                 |
| Vue debugging                                         | `vue-debug-guides`                                          |
| Accessibility audit                                   | `accessibility`                                             |
| SEO optimization                                      | `seo`                                                       |
| `turbo.json`, monorepo tasks                          | `turborepo`                                                 |
| TypeScript type logic                                 | `typescript-advanced-types`                                 |

### Usage Pattern

```
skill(name="caveman")
skill(name="nestjs-best-practices")  // when editing backend
skill(name="vue-best-practices")     // when editing .vue files
skill(name="oxlint")                 // when running/fixing lints
```

<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:

- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.

<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.

<!-- GSD:profile-end -->
