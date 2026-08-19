# Codebase Structure

**Analysis Date:** 2026-04-08

## Directory Layout

```text
orpc-quotes/
├── apps/                    # Deployable applications
│   ├── api/                 # NestJS + Fastify backend
│   └── web-admin/              # Vue 3 + Vite frontend
├── packages/                # Shared workspace packages
│   ├── contract/            # Shared oRPC contract and schemas
│   ├── eslint-config/       # Shared ESLint presets
│   └── prettier-config/     # Shared Prettier config
├── .planning/codebase/      # Generated codebase mapping documents
├── package.json             # Workspace scripts and Bun workspaces
├── turbo.json               # Turborepo task graph
├── bun.lock                 # Bun lockfile
└── docker-compose.yml       # Local infrastructure for development
```

## Directory Purposes

**`apps/api/`:**

- Purpose: Backend application package.
- Contains: Nest bootstrap, feature modules, TypeORM entities, tests, Nest config files.
- Key files: `apps/api/src/main.ts`, `apps/api/src/app.module.ts`, `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/api/test/jest-e2e.json`.

**`apps/api/src/`:**

- Purpose: All backend runtime source.
- Contains: Root app files plus feature folders `auth/`, `client/`, `mail/`, `order/`, `product/`, `quote/`, `user/`, and `utils/`.
- Key files: `apps/api/src/main.ts`, `apps/api/src/app.controller.ts`, `apps/api/src/app.service.ts`, `apps/api/src/utils/common.ts`.

**`apps/api/src/auth/`:**

- Purpose: Authentication and request authorization.
- Contains: `auth.controller.ts`, `auth.service.ts`, `auth.guard.ts`, `public.decorator.ts`, `auth.types.ts`, `auth.module.ts`.
- Key files: `apps/api/src/auth/auth.guard.ts`, `apps/api/src/auth/auth.controller.ts`.

**`apps/api/src/{client,product,quote,user,order}/`:**

- Purpose: Domain-specific backend modules.
- Contains: Module, controller, service, DTOs, entities, and some unit specs.
- Key files: `apps/api/src/quote/quote.service.ts`, `apps/api/src/client/client.controller.ts`, `apps/api/src/product/product.controller.ts`, `apps/api/src/order/order.controller.ts`, `apps/api/src/user/user.service.ts`.

**`apps/api/src/mail/`:**

- Purpose: Cross-cutting outbound email service.
- Contains: Global mail module, service, and interface types.
- Key files: `apps/api/src/mail/mail.module.ts`, `apps/api/src/mail/mail.service.ts`.

**`apps/web-admin/`:**

- Purpose: Frontend application package.
- Contains: Vite config, TypeScript configs, static assets, built output, and all Vue source under `src/`.
- Key files: `apps/web-admin/package.json`, `apps/web-admin/vite.config.ts`, `apps/web-admin/tsconfig.app.json`, `apps/web-admin/index.html`.

**`apps/web-admin/src/`:**

- Purpose: Frontend runtime source.
- Contains: `App.vue`, layouts, reusable components, router, stores, feature views, plugins, CSS, and transport helpers.
- Key files: `apps/web-admin/src/main.ts`, `apps/web-admin/src/App.vue`, `apps/web-admin/src/router/index.ts`.

**`apps/web-admin/src/views/`:**

- Purpose: Feature-oriented screens and feature-local UI logic.
- Contains: `auth/`, `dashboard/`, `home/`, and `quotes/` view trees, with nested `components/` and `composables/`.
- Key files: `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/web-admin/src/views/dashboard/composables/useStats.ts`, `apps/web-admin/src/views/auth/LoginView.vue`.

**`apps/web-admin/src/lib/`:**

- Purpose: Shared frontend transport and session helpers.
- Contains: HTTP client setup, oRPC client setup, browser session persistence helpers.
- Key files: `apps/web-admin/src/lib/http.ts`, `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/lib/auth-session.ts`.

**`apps/web-admin/src/stores/`:**

- Purpose: App-wide state containers and UI/session state.
- Contains: `auth.ts` and `layout.ts`.
- Key files: `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/stores/layout.ts`.

**`packages/contract/`:**

- Purpose: Shared API contract package consumed directly from source.
- Contains: Feature routers, route contracts, Zod schemas, exported shared types.
- Key files: `packages/contract/src/index.ts`, `packages/contract/src/quote/routes/contracts.ts`, `packages/contract/src/auth/routes/contracts.ts`.

**`packages/contract/src/{auth,client,product,quote,user}/`:**

- Purpose: Per-domain contract definitions included in the root router.
- Contains: `index.ts`, `routes/contracts.ts`, and usually `schemas/index.ts`.
- Key files: `packages/contract/src/client/routes/contracts.ts`, `packages/contract/src/user/routes/contracts.ts`, `packages/contract/src/product/routes/contracts.ts`.

**`packages/contract/src/order/`:**

- Purpose: Order schema exports only.
- Contains: `index.ts` plus schema files.
- Key files: `packages/contract/src/order/index.ts`, `packages/contract/src/order/schemas/index.ts`.

**`packages/eslint-config/` and `packages/prettier-config/`:**

- Purpose: Shared lint/format presets.
- Contains: reusable config modules referenced by the app packages.
- Key files: `packages/eslint-config/base.mjs`, `packages/eslint-config/node.mjs`, `packages/eslint-config/vue.mjs`, `packages/prettier-config/index.json`.

## Key File Locations

**Entry Points:**

- `apps/api/src/main.ts`: Backend process entry.
- `apps/api/src/app.module.ts`: Backend composition root.
- `apps/web-admin/src/main.ts`: Frontend process entry.
- `apps/web-admin/src/App.vue`: Frontend shell entry.
- `packages/contract/src/index.ts`: Shared contract entry.

**Configuration:**

- `package.json`: Root workspace scripts.
- `turbo.json`: Root task graph.
- `apps/api/package.json`: API scripts and Jest config.
- `apps/api/tsconfig.json`: API compiler options and `@/*` alias.
- `apps/web-admin/package.json`: Web scripts and dependencies.
- `apps/web-admin/vite.config.ts`: Vite plugins and aliases.
- `apps/web-admin/tsconfig.app.json`: Web app TS include list and `@/*` alias.

**Core Logic:**

- `apps/api/src/quote/quote.service.ts`: Main quote business rules and repository orchestration.
- `apps/api/src/auth/auth.service.ts`: Google OAuth and token/session behavior.
- `apps/api/src/client/client.service.ts`: Client CRUD and suggestions.
- `apps/api/src/order/order.service.ts`: Order CRUD linked to quotes.
- `apps/web-admin/src/views/quotes/composables/useQuotes.ts`: Quote page state, queries, mutations, and UI behavior.
- `apps/web-admin/src/views/dashboard/composables/useStats.ts`: Dashboard aggregation and chart shaping.
- `apps/web-admin/src/stores/auth.ts`: Session lifecycle and auth helpers.

**Testing:**

- `apps/api/src/**/*.spec.ts`: Backend unit specs, for example `apps/api/src/quote/quote.service.spec.ts` and `apps/api/src/product/product.controller.spec.ts`.
- `apps/api/test/`: Backend e2e test assets and Jest e2e config.
- `apps/web-admin/src/**/__tests__/`: Reserved by config but not currently populated.

## Naming Conventions

**Files:**

- Nest feature classes use suffix-based names: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.entity.ts`, `*.dto.ts`, `*.spec.ts`; examples: `apps/api/src/quote/quote.module.ts`, `apps/api/src/client/client.service.ts`.
- Contract route files are always `routes/contracts.ts`; example: `packages/contract/src/quote/routes/contracts.ts`.
- Contract schema files are grouped as `schemas/index.ts`; example: `packages/contract/src/auth/schemas/index.ts`.
- Vue single-file components use PascalCase names; examples: `apps/web-admin/src/views/auth/LoginView.vue`, `apps/web-admin/src/layouts/AppTopbar.vue`, `apps/web-admin/src/components/common/Card.vue`.
- Feature composables use `use*.ts`; examples: `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/web-admin/src/views/dashboard/composables/useStats.ts`.
- Plain CSS files mirror their component or view names; examples: `apps/web-admin/src/views/auth/LoginView.css`, `apps/web-admin/src/layouts/AppFooter.css`.

**Directories:**

- Backend feature directories are lower-case singular nouns under `apps/api/src/`; examples: `apps/api/src/quote/`, `apps/api/src/product/`, `apps/api/src/user/`.
- Backend subdirectories use role names like `dto/` and `entities/`; examples: `apps/api/src/product/dto/`, `apps/api/src/quote/entities/`.
- Frontend route areas live under `apps/web-admin/src/views/<feature>/`; examples: `apps/web-admin/src/views/quotes/`, `apps/web-admin/src/views/dashboard/`.
- Frontend shared areas use purpose names such as `layouts/`, `components/`, `stores/`, `router/`, `lib/`, and `plugins/`.
- Contract package directories mirror backend domains: `packages/contract/src/auth/`, `packages/contract/src/client/`, `packages/contract/src/quote/`, `packages/contract/src/user/`.

## Where to Add New Code

**New backend feature with shared API contract:**

- Primary contract code: `packages/contract/src/<feature>/index.ts`, `packages/contract/src/<feature>/routes/contracts.ts`, and `packages/contract/src/<feature>/schemas/index.ts`.
- Backend module: `apps/api/src/<feature>/` with `<feature>.module.ts`, `<feature>.controller.ts`, `<feature>.service.ts`, and optional `dto/` and `entities/`.
- App registration: add the module import to `apps/api/src/app.module.ts` and, if it is contract-backed, add the router to `packages/contract/src/index.ts`.

**New backend-only REST endpoint:**

- Primary code: inside an existing Nest module under `apps/api/src/<feature>/`.
- Example reference: `apps/api/src/order/order.controller.ts` and `apps/api/src/order/order.service.ts`.

**New frontend route/page:**

- Primary code: add a `.vue` view under `apps/web-admin/src/views/<feature>/`.
- Route registration: `apps/web-admin/src/router/index.ts`.
- Shell-aware pages: set `meta.shell` and `meta.public` in the route record if they should bypass or use the main layout.

**New frontend feature component:**

- Implementation: colocate in `apps/web-admin/src/views/<feature>/components/` if feature-specific.
- Shared UI: place reusable pieces in `apps/web-admin/src/components/`.
- Styling: add a sibling `.css` file matching the component name if following the current pattern.

**New frontend composable or API helper:**

- Feature-specific logic: `apps/web-admin/src/views/<feature>/composables/`.
- Cross-feature transport/session helper: `apps/web-admin/src/lib/`.
- Cross-feature state: `apps/web-admin/src/stores/`.

**New utility/helper on the backend:**

- Shared helpers: `apps/api/src/utils/`.
- Feature-local helpers: keep them inside the owning module folder to avoid broad coupling.

**New tests:**

- Backend unit tests: place next to the source file as `*.spec.ts` in `apps/api/src/<feature>/`.
- Backend e2e tests: place under `apps/api/test/`.
- Frontend tests: if added, follow the exclusion/include intent around `apps/web-admin/src/**/__tests__/` from `apps/web-admin/tsconfig.app.json`.

## Special Directories

**`apps/api/test/`:**

- Purpose: API e2e tests and Jest e2e config.
- Generated: No.
- Committed: Yes.

**`apps/api/dist/`:**

- Purpose: Built backend artifacts.
- Generated: Yes.
- Committed: Yes, currently present in the workspace.

**`apps/web-admin/dist/`:**

- Purpose: Built frontend assets.
- Generated: Yes.
- Committed: Yes, currently present in the workspace.

**`apps/web-admin/public/`:**

- Purpose: Static files copied by Vite.
- Generated: No.
- Committed: Yes.

**`packages/contract/dist/`:**

- Purpose: Built contract artifacts in addition to the source-exported package entry.
- Generated: Yes.
- Committed: Yes, currently present in the workspace.

**`node_modules/`, `apps/api/node_modules/`, `apps/web-admin/node_modules/`:**

- Purpose: Installed dependencies.
- Generated: Yes.
- Committed: No.

**`.planning/codebase/`:**

- Purpose: Generated repository reference docs for later planner/executor commands.
- Generated: Yes.
- Committed: Expected to be committed when updated by GSD workflows.

**Environment files present:**

- `.env` exists at `apps/api/.env` and `apps/web-admin/.env`.
- Generated: No.
- Committed: Present in the workspace; contents were not read.

---

_Structure analysis: 2026-04-08_
