# Coding Conventions

**Analysis Date:** 2026-04-08

## Naming Patterns

**Files:**

- Use kebab-case for backend TypeScript files in `apps/api/src`, including DTOs such as `apps/api/src/quote/dto/create-quote.dto.ts`, `apps/api/src/quote/dto/find-all-quotes.input.ts`, and services/controllers like `apps/api/src/client/client.service.ts`.
- Use PascalCase for Vue single-file components in `apps/web-admin/src`, such as `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue`, `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`, and `apps/web-admin/src/views/auth/LoginView.vue`.
- Use lower-case feature folders for domain grouping: `apps/api/src/quote`, `apps/api/src/auth`, `apps/web-admin/src/views/quotes`, and `packages/contract/src/quote`.
- Current contract files in `packages/contract/src/**/*.ts` also use lower-case feature folders plus `index.ts` and `contracts.ts` entry files, for example `packages/contract/src/quote/routes/contracts.ts`.

**Functions:**

- Use camelCase for functions and methods throughout the repo: `generateConsecutive()` in `apps/api/src/quote/quote.service.ts`, `extractBearerToken()` in `apps/api/src/auth/auth.guard.ts`, `restoreSession()` in `apps/web-admin/src/stores/auth.ts`, and `normalizeQuoteUpdateInput()` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Prefix boolean-returning helpers with `is`, `has`, or `can` when practical: `isAuthenticated` in `apps/web-admin/src/stores/auth.ts`, `isFormValid` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `hasAuthorImage()` in `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`.

**Variables:**

- Use descriptive camelCase locals and refs: `authorizationHeader` in `apps/api/src/auth/auth.guard.ts`, `clientSearchTimeout` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `queryClient` in `apps/web-admin/src/main.ts`.
- Use UPPER_SNAKE_CASE for module-level constants and env-backed values: `API_URL` and `APP_ACCESS_KEY` in `apps/web-admin/src/stores/auth.ts`.
- Use singular names for entity/repository pairs in Nest services: `quoteRepo` in `apps/api/src/quote/quote.service.ts` and `clientRepo` in `apps/api/src/client/client.service.ts`.

**Types:**

- Use PascalCase for classes, interfaces, and exported types: `CreateQuoteDto` in `apps/api/src/quote/dto/create-quote.dto.ts`, `PaginationResult` in `apps/api/src/utils/common.ts`, `AuthSession` in `packages/contract/src/auth/schemas/index.ts`, and `QuoteListOutput` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Use `type` aliases for frontend composition helpers and ORPC inference output: `QuoteClientInput`, `ClientInputs`, and `EditableQuoteResponse` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Code Style

**Formatting:**

- Use Prettier via the shared config in `packages/prettier-config/index.json`.
- Current enforced settings from `packages/prettier-config/index.json`: no semicolons, single quotes, `printWidth: 100`, `trailingComma: 'all'`, and `tabWidth: 2`.
- Both app-level Prettier configs point to the shared package: `apps/api/.prettierrc` and `apps/web-admin/.prettierrc`.
- Root formatting only covers `**/*.{ts,tsx,md}` from `package.json`; format Vue files with `bun --cwd apps/web-admin run format` from `apps/web-admin/package.json`.

**Linting:**

- Use ESLint 9 flat config everywhere.
- Shared base rules live in `packages/eslint-config/base.mjs`; backend extends `packages/eslint-config/node.mjs` through `apps/api/eslint.config.mjs`, and frontend extends `packages/eslint-config/vue.mjs` through `apps/web-admin/eslint.config.mjs`.
- The shared config disables strict TypeScript rules like `@typescript-eslint/no-explicit-any` and explicit return type requirements in `packages/eslint-config/base.mjs`.
- Backend adds only one local override: warn on `console` in `apps/api/eslint.config.mjs`.
- Vue config turns off `vue/multi-word-component-names` in `packages/eslint-config/vue.mjs`.

## Import Organization

**Order:**

1. Third-party/framework imports first, such as `@nestjs/*`, `typeorm`, `vue`, `primevue`, or `@tanstack/vue-query` in `apps/api/src/main.ts`, `apps/api/src/quote/quote.service.ts`, and `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`.
2. Internal alias imports next, such as `@/stores/auth`, `@/utils/common`, and `@repo/contract` in `apps/web-admin/src/stores/auth.ts` and `apps/api/src/quote/quote.service.ts`.
3. Relative imports last, such as `./app.module`, `./auth-session`, and `../composables/useQuotes` in `apps/api/src/main.ts`, `apps/web-admin/src/lib/orpc.ts`, and `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue`.

**Path Aliases:**

- Use `@/*` for app-local imports in both apps: defined in `apps/api/tsconfig.json` and `apps/web-admin/tsconfig.app.json`.
- Use `@repo/contract` for shared API types/contracts across `apps/api/src/main.ts`, `apps/api/src/auth/auth.service.ts`, `apps/web-admin/src/lib/orpc.ts`, and `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- `packages/contract` uses relative imports with explicit `.ts` extensions, such as `packages/contract/src/index.ts` and `packages/contract/src/quote/routes/contracts.ts`.

## Error Handling

**Patterns:**

- In backend services, prefer domain-specific exceptions instead of silent failures. Current pattern is `ORPCError` for API-visible failures in `apps/api/src/client/client.service.ts`, `apps/api/src/auth/auth.guard.ts`, and `apps/api/src/auth/auth.service.ts`.
- Use the tuple helpers `to()` and `safe()` from `apps/api/src/utils/common.ts` to avoid repeated `try/catch` blocks around repository and parsing calls.
- For missing HTTP auth state, throw early with a specific message, as in `extractBearerToken()` inside `apps/api/src/auth/auth.guard.ts`.
- Backend also still mixes Nest exceptions and generic `Error` throws in `apps/api/src/quote/quote.service.ts`; when editing that service, preserve the externally visible message format and prefer existing `ORPCError` branches over introducing ad hoc return values.
- Frontend network helpers throw on non-OK responses in `apps/web-admin/src/lib/http.ts`, and callers convert unknown errors into toast text with `getErrorMessage()` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Frontend components/composables usually log the raw error and keep UI responsive rather than rethrowing, as in `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`.

## Logging

**Framework:** `nestjs-pino` on the backend, `console` on the frontend.

**Patterns:**

- Backend app bootstrap installs Pino through `LoggerModule.forRoot()` in `apps/api/src/app.module.ts` and `app.useLogger(app.get(Logger))` in `apps/api/src/main.ts`.
- Nest controllers may allocate `Logger` instances, as in `apps/api/src/quote/quote.controller.ts`, although current handlers mostly delegate without explicit log calls.
- Frontend uses `console.error(...)` for recoverable UI/network failures in `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`.
- Avoid adding new `console.log(...)` calls; one debug log still exists in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Comments

**When to Comment:**

- Keep comments sparse and practical.
- Use inline comments to explain non-obvious intent, such as cache behavior in `apps/web-admin/src/stores/auth.ts`, async placeholder notes in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, and fallback lookup behavior in `apps/api/src/user/user.service.ts`.
- Use grouping comments in large Vue `<script setup>` destructures to document UI sections, as seen in `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue`.

**JSDoc/TSDoc:**

- Use JSDoc selectively for shared helpers, not for most application code.
- Current examples are in `apps/api/src/utils/common.ts` and `apps/api/src/mail/mail.service.ts`.
- Do not expect consistent documentation coverage on services, controllers, or composables.

## Function Design

**Size:**

- Small Nest services like `apps/api/src/client/client.service.ts` keep one method per CRUD action.
- Frontend composables may be large and stateful; `apps/web-admin/src/views/quotes/composables/useQuotes.ts` centralizes normalization, queries, mutations, validation, and UI state in one module.

**Parameters:**

- Use typed DTO/classes on the backend (`CreateQuoteDto`, `UpdateClientDto`) and inferred contract types on the frontend (`CreateQuoteInput`, `UpdateQuoteInput`).
- Normalize loose UI input before sending it over the wire with helper functions like `toOptionalNumber()`, `toOptionalDateString()`, `normalizeClient()`, and `normalizeItems()` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Event handlers usually accept explicit object shapes instead of `any`, for example `onPageChange(event: { page: number })` in `apps/web-admin/src/views/quotes/components/QuotesTableView.vue` and `onCellEditComplete(event: { newValue: unknown; field: string; data: QuoteItem })` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

**Return Values:**

- Backend service methods usually return ORM results directly (`Quote`, `Client`, `UpdateResult`, `DeleteResult`) rather than wrapper objects; see `apps/api/src/client/client.service.ts` and `apps/api/src/quote/quote.service.ts`.
- Shared pagination helpers return structured objects with `data`, `total`, `page`, `limit`, and booleans from `apps/api/src/utils/common.ts`.
- Vue composables return a flat object of refs, computed state, and handlers for template consumption, as in the return blocks of `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## Module Design

**Exports:**

- Nest backend favors one class per file with named exports, such as `QuoteService`, `AuthGuard`, and `CreateQuoteDto` in `apps/api/src/**`.
- Frontend utilities/composables export named helpers or one default composable plus named secondary composables, as in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- Contract package exports constants and types from per-feature `index.ts` files, then re-exports them from `packages/contract/src/index.ts`.

**Barrel Files:**

- Use barrel files in `packages/contract/src/*/index.ts` and `apps/api/src/mail/index.ts`.
- App code outside those areas imports concrete files directly instead of creating broad barrels.

## Temporal Usage

- Use `Temporal` API exclusively for all date/time operations. Never use `Date` in new code.
- Use `performance.now()` for elapsed time / high-resolution measurements (not `Temporal`).
- `Temporal` requires the polyfill `@js-temporal/polyfill` — import from `@js-temporal/polyfill`.
- Replacement patterns:
  - `new Date()` → `Temporal.Now.plainDateISO()` or `Temporal.Now.zonedDateTimeISO()`
  - `new Date(input)` → `Temporal.PlainDate.from(input)` or `Temporal.ZonedDateTime.from(input)`
  - `.toISOString()` → `.toString()` (Temporal instants serialize directly)
  - `new Date().toISOString()` → `Temporal.Now.instant().toString()`
  - `addDaysToDate(date, days)` → `date.add({ days })` on Temporal types
  - `new Date(date).getTime()` → `date.epochMilliseconds`
  - `Date.now()` → `Temporal.Now.instant().epochMilliseconds` (prefer `performance.now()` for sub-ms accuracy)

## Repository-Specific Guidance

- Follow app-level formatting rules (no semicolons, single quotes) in `apps/api/src/**` and `apps/web-admin/src/**`.
- Preserve the current contract package style when editing `packages/contract/src/**`; those files currently use double quotes and semicolons in `packages/contract/src/index.ts` and `packages/contract/src/quote/routes/contracts.ts`.
- For cross-stack API changes, type the contract first in `packages/contract/src/**`, then update Nest handlers in `apps/api/src/**`, then update Vue consumers in `apps/web-admin/src/**`.
- Prefer alias imports over deep relative paths inside apps, and prefer contract-inferred types over duplicating request/response shapes in new frontend code.

---

_Convention analysis: 2026-04-08_
