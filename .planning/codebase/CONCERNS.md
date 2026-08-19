# Codebase Concerns

**Analysis Date:** 2026-04-08

## Tech Debt

**Oversized quote workflow on the frontend:**

- Issue: Quote listing, inline editing, quote creation, client autocomplete, product lookup, totals, validation, and submit logic are concentrated in one large composable instead of smaller focused modules.
- Files: `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue`, `apps/web-admin/src/views/dashboard/components/QuotesOverviewWidget.vue`
- Impact: Changes to quote behavior are high-risk because form logic, query logic, and UI state are tightly coupled. The file already mixes multiple fetch layers, mutable state, and view-specific assumptions.
- Fix approach: Split `useQuotes.ts` into focused composables for list queries, quote form state, client suggestions, product suggestions, and author image caching. Keep `CreateQuoteView.vue` thin and move validation into pure helpers.

**Duplicate and drifting quote UIs:**

- Issue: The repo contains two separate quote list implementations, but routing uses only the newer table component.
- Files: `apps/web-admin/src/router/index.ts`, `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`, `apps/web-admin/src/views/quotes/QuotesView.vue`
- Impact: Unused code still carries business logic, HTTP calls, filters, and delete behavior. Future changes can easily update one screen and miss the other.
- Fix approach: Remove `apps/web-admin/src/views/quotes/QuotesView.vue` if it is dead, or route it explicitly and keep one source of truth for quote listing behavior.

**Mixed client transport layers:**

- Issue: The frontend uses raw `fetch`, an Axios instance, and oRPC-generated clients in parallel for the same API surface.
- Files: `apps/web-admin/src/lib/http.ts`, `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`
- Impact: Auth headers, error handling, retries, and response shapes are inconsistent. Shared contracts are easier to bypass accidentally.
- Fix approach: Standardize on one transport for authenticated JSON calls. If oRPC is the target, move quote, auth-session, client, and product lookups behind the contract client.

**Database schema management relies on `synchronize`:**

- Issue: TypeORM schema changes are applied automatically outside production, and no migration files are present.
- Files: `apps/api/src/app.module.ts`, `apps/api/src/quote/entities/quote.entity.ts`, `apps/api/src/order/entities/order.entity.ts`, `apps/api/src/client/entities/client.entity.ts`, `apps/api/src/product/entities/product.entity.ts`, `apps/api/src/user/entities/user.entity.ts`
- Impact: Local and test databases can drift silently from production expectations. Schema bugs surface late because there is no explicit migration history.
- Fix approach: Add TypeORM migrations, disable `synchronize` in all environments, and make schema changes reviewable.

## Known Bugs

**OAuth `state` is forwarded but never verified:**

- Symptoms: The login flow accepts any callback `state` value that starts with `/` and uses it as the post-login redirect without matching it to a server-issued nonce.
- Files: `apps/api/src/auth/auth.service.ts`, `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/views/auth/GoogleCallbackView.vue`, `packages/contract/src/auth/schemas/index.ts`
- Trigger: Start login, then hit `/auth/google/callback` with a valid `code` and an arbitrary in-app `state` path.
- Workaround: None in code. The flow currently trusts the callback query string.

**Stats endpoint returns incorrect month slices across years and around January:**

- Symptoms: The SQL query filters by month number only, so “Current Month” and “Last Month” can aggregate records from different years. `current_timestamp - 1 month` rollover is not handled; January comparisons are especially fragile.
- Files: `apps/api/src/app.service.ts`
- Trigger: Query `/stats` when the database contains records from multiple years or when the current month is January.
- Workaround: The frontend dashboard does not rely on `/stats`; `apps/web-admin/src/views/dashboard/composables/useStats.ts` computes its own snapshot instead.

**Quote service loses structured API errors:**

- Symptoms: Several quote mutations convert domain or oRPC errors into plain `Error`, stripping the original status code and typed error shape.
- Files: `apps/api/src/quote/quote.service.ts`
- Trigger: Fail quote creation, quote update, item price update, or missing-item lookup inside the surrounding `try/catch` blocks.
- Workaround: Frontend code falls back to generic error messages via `getErrorMessage` in `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, but specific status handling is lost.

**Contract shape for quote author is inconsistent with runtime handling:**

- Symptoms: Shared quote schema declares `author` as `z.string()`, but the API loads the `author` relation and multiple frontend components defensively handle either a string or an object.
- Files: `packages/contract/src/quote/schemas/index.ts`, `apps/api/src/quote/quote.service.ts`, `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`
- Trigger: Consume quote responses through a client that trusts the contract shape strictly.
- Workaround: `apps/web-admin/src/views/quotes/components/QuotesTableView.vue` normalizes author payloads at runtime, but the shared contract still misleads callers.

## Security Considerations

**Session token stored in `localStorage`:**

- Risk: Any XSS in the Vue app can read and exfiltrate the access token because the token is persisted in browser storage.
- Files: `apps/web-admin/src/lib/auth-session.ts`, `apps/web-admin/src/lib/http.ts`, `apps/web-admin/src/lib/orpc.ts`
- Current mitigation: The app clears invalid JSON and attaches the token only when present.
- Recommendations: Prefer an `httpOnly` cookie session or keep the token in memory with a refresh flow. If storage must remain, harden CSP and audit all HTML injection paths.

**Custom JWT-like implementation without issuer/audience/revocation controls:**

- Risk: `AuthService` signs and verifies tokens manually with HMAC but does not provide token versioning, revocation, key rotation metadata, or standardized claims validation beyond `exp`.
- Files: `apps/api/src/auth/auth.service.ts`
- Current mitigation: Signature verification uses `timingSafeEqual`, domain checks are enforced, and token lifetime is limited to eight hours.
- Recommendations: Replace the handcrafted token format with a maintained JWT/session library and add revocation support for compromised sessions.

**Frontend-only auth bypass flag remains in the store:**

- Risk: `hasLocalAccess` allows the router to treat the user as authenticated without a server-issued session. API calls still fail, but the shell becomes accessible and hides real auth state.
- Files: `apps/web-admin/src/stores/auth.ts`
- Current mitigation: None beyond the fact that protected API calls still require a bearer token.
- Recommendations: Remove `grantAppAccess` and `APP_ACCESS_KEY` unless a real offline/demo mode is intentionally supported.

## Performance Bottlenecks

**Quote distribution by author performs N+1 queries:**

- Problem: The distributed list first queries distinct authors, then runs one quote query per author, then performs a separate count query.
- Files: `apps/api/src/quote/quote.service.ts`
- Cause: `findAllDistributedByAuthor()` loops over authors and calls `this.quoteRepo.find(...)` for each one.
- Improvement path: Replace the loop with one query using window functions or grouped ranking in SQL, then hydrate only the selected quote IDs.

**Sequential author image fetching on quote list load:**

- Problem: The list fetch path starts one request per unseen author after loading quotes.
- Files: `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/api/src/user/user.controller.ts`, `apps/api/src/user/user.service.ts`
- Cause: `getQuotes()` loops through returned quotes and calls `getAuthorImage()` separately, while image lookup is keyed by author name rather than user id.
- Improvement path: Include `author.picture` directly in quote responses or batch image lookup by user ids.

**Quote ID generation scans more rows than necessary:**

- Problem: Quote creation asks TypeORM for a descending list of quote ids and then takes the first item.
- Files: `apps/api/src/quote/quote.service.ts`
- Cause: `generateConsecutive()` uses `quoteRepo.find({ select: ['id'], order: { id: 'DESC' } })` instead of a single-row query.
- Improvement path: Use `findOne`/query builder with `limit 1`, or move consecutive generation into the database.

**Dashboard stats are capped to the first 100 quotes:**

- Problem: The dashboard computes metrics client-side from one paginated quote request with `limit=100`.
- Files: `apps/web-admin/src/views/dashboard/composables/useStats.ts`
- Cause: `fetchStats()` pulls `/quote?page=1&limit=100` and aggregates locally.
- Improvement path: Move statistics to a dedicated backend endpoint that returns aggregates, not raw quotes.

## Fragile Areas

**Locale-dependent date utilities:**

- Files: `apps/api/src/utils/common.ts`, `apps/api/src/quote/quote.service.ts`, `apps/api/src/order/order.service.ts`
- Why fragile: `formatDateString()` depends on `toLocaleString('es-Co')`, slices a formatted string, and manually rebuilds the date. Output depends on runtime locale formatting details.
- Safe modification: Replace this helper with deterministic ISO date utilities before changing quote expiration or order status date logic.
- Test coverage: No unit tests target `formatDateString()` or `addDaysToDate()`.

**Quote contract and serialization boundary:**

- Files: `packages/contract/src/quote/schemas/index.ts`, `apps/api/src/quote/quote.controller.ts`, `apps/api/src/quote/entities/quote.entity.ts`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`
- Why fragile: The shared contract, ORM entity graph, and frontend assumptions are not aligned on nested relation shapes such as `author` and `client`.
- Safe modification: Update the contract first, then normalize controller outputs explicitly, then update Vue consumers.
- Test coverage: No integration tests assert contract response shapes.

**Dashboard widgets appear orphaned from routing:**

- Files: `apps/web-admin/src/views/dashboard/components/StatsWidget.vue`, `apps/web-admin/src/views/dashboard/components/QuotesOverviewWidget.vue`, `apps/web-admin/src/views/home/HomeView.vue`, `apps/web-admin/src/router/index.ts`
- Why fragile: Dashboard components carry substantial logic, but current routes point to `HomeView`, `QuotesTableView`, and `CreateQuoteView` only. Unrouted feature code tends to rot silently.
- Safe modification: Either route and exercise these widgets intentionally or remove them.
- Test coverage: No frontend tests verify dashboard rendering or interactions.

## Scaling Limits

**Quote analytics on the client:**

- Current capacity: Reliable only while the dashboard can summarize the first 100 quotes returned by `apps/web-admin/src/views/dashboard/composables/useStats.ts`.
- Limit: Metrics become incomplete as soon as the quote table grows beyond that page size.
- Scaling path: Move aggregation to `apps/api` and return pre-computed totals, time buckets, and currency breakdowns.

**Per-request quote hydration:**

- Current capacity: Acceptable for small datasets where loading `order`, `client`, `items`, and `author` for every quote is cheap.
- Limit: `apps/api/src/quote/quote.service.ts` will grow expensive as quote volume and item counts increase.
- Scaling path: Add lightweight list projections, pagination defaults tuned per screen, and explicit DTOs for summary vs detail views.

## Dependencies at Risk

**Not detected:**

- Risk: No single third-party package stands out as an immediate migration blocker from the current source inspection.
- Impact: Current concerns are dominated by integration drift and custom code paths rather than one failing dependency.
- Migration plan: Continue auditing after transport, auth, and contract boundaries are simplified.

## Missing Critical Features

**Database migration workflow:**

- Problem: The backend has entities but no migration files and depends on `synchronize` in `apps/api/src/app.module.ts`.
- Blocks: Safe schema evolution, reproducible staging environments, and reviewable database changes.

**End-to-end auth and quote workflow coverage:**

- Problem: The repo lacks automated coverage for Google login, protected quote access, quote creation, and quote editing.
- Blocks: Safe refactors across `packages/contract`, `apps/api`, and `apps/web-admin`.

## Test Coverage Gaps

**Backend service tests are mostly scaffolds:**

- What's not tested: Real service behavior for quotes, clients, products, and orders.
- Files: `apps/api/src/quote/quote.service.spec.ts`, `apps/api/src/quote/quote.controller.spec.ts`, `apps/api/src/client/client.service.spec.ts`, `apps/api/src/client/client.controller.spec.ts`, `apps/api/src/product/product.service.spec.ts`, `apps/api/src/product/product.controller.spec.ts`, `apps/api/src/order/order.service.spec.ts`, `apps/api/src/order/order.controller.spec.ts`
- Risk: Business rules can regress without detection because the current specs only check that providers/controllers are defined.
- Priority: High

**Existing e2e test is stale and does not cover real routes:**

- What's not tested: Auth, oRPC endpoints, quote CRUD, and authorization behavior.
- Files: `apps/api/test/app.e2e-spec.ts`, `apps/api/src/app.controller.ts`
- Risk: The e2e suite can pass while the actual application contract is broken.
- Priority: High

**Frontend has no automated tests:**

- What's not tested: Login redirect flow, session restore, quote listing, quote creation, client/product autocomplete, and dashboard calculations.
- Files: `apps/web-admin/src/stores/auth.ts`, `apps/web-admin/src/views/quotes/composables/useQuotes.ts`, `apps/web-admin/src/views/quotes/components/QuotesTableView.vue`, `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue`, `apps/web-admin/src/views/dashboard/composables/useStats.ts`
- Risk: UI regressions and contract mismatches reach runtime only.
- Priority: High

---

_Concerns audit: 2026-04-08_
