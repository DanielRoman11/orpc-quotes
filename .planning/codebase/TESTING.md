# Testing Patterns

**Analysis Date:** 2026-04-08

## Test Framework

**Runner:**

- Jest 30 for backend unit and integration-style Nest tests in `apps/api/package.json`.
- Config: inline Jest config in `apps/api/package.json` for `*.spec.ts`, plus `apps/api/test/jest-e2e.json` for `*.e2e-spec.ts`.

**Assertion Library:**

- Jest `expect(...)` assertions in `apps/api/src/**/*.spec.ts` and `apps/api/test/app.e2e-spec.ts`.
- Supertest adds HTTP assertions for e2e in `apps/api/test/app.e2e-spec.ts`.

**Run Commands:**

```bash
bun --cwd apps/api run test         # Run backend unit/spec tests
bun --cwd apps/api run test:watch   # Watch mode for backend tests
bun --cwd apps/api run test:cov     # Coverage report for backend tests
```

## Test File Organization

**Location:**

- Backend unit/spec tests are co-located with source files in `apps/api/src/**`, for example `apps/api/src/quote/quote.service.spec.ts` and `apps/api/src/client/client.controller.spec.ts`.
- Backend e2e tests live in a dedicated test folder: `apps/api/test/app.e2e-spec.ts`.
- No committed frontend test files were detected under `apps/web-admin/src`; `apps/web-admin/tsconfig.app.json` excludes `src/**/__tests__/*`, but no matching test directory is present.

**Naming:**

- Use `*.spec.ts` for Nest unit/controller tests in `apps/api/src/**`.
- Use `*.e2e-spec.ts` for end-to-end tests in `apps/api/test/**`.

**Structure:**

```
apps/api/src/<feature>/<feature>.service.spec.ts
apps/api/src/<feature>/<feature>.controller.spec.ts
apps/api/test/*.e2e-spec.ts
```

## Test Structure

**Suite Organization:**

```typescript
describe("QuoteService", () => {
  let service: QuoteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QuoteService],
    }).compile();

    service = module.get<QuoteService>(QuoteService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
```

Source: `apps/api/src/quote/quote.service.spec.ts`

**Patterns:**

- Build a fresh Nest testing module in `beforeEach(...)` using `Test.createTestingModule(...)`; this is the consistent pattern across `apps/api/src/quote/quote.service.spec.ts`, `apps/api/src/product/product.controller.spec.ts`, and the other generated spec files.
- Retrieve the subject under test with `module.get<T>(ClassName)`.
- Keep one top-level `describe(...)` per class under test.
- Current unit/spec coverage is minimal: every committed `*.spec.ts` checks only `should be defined` for controllers and services.

## Mocking

**Framework:**

- Jest is available, but explicit mocking utilities are not currently used in committed tests.

**Patterns:**

```typescript
const module: TestingModule = await Test.createTestingModule({
  controllers: [QuoteController],
  providers: [QuoteService],
}).compile();

controller = module.get<QuoteController>(QuoteController);
```

Source: `apps/api/src/quote/quote.controller.spec.ts`

**What to Mock:**

- When adding real unit tests for `apps/api/src/**`, mock repositories, external HTTP calls, and third-party clients such as TypeORM repositories in `apps/api/src/client/client.service.ts`, Google/Brevo fetch logic in `apps/api/src/auth/auth.service.ts`, and mail transport logic in `apps/api/src/mail/mail.service.ts`.
- Mock frontend network layers through `apps/web-admin/src/lib/http.ts` and `apps/web-admin/src/lib/orpc.ts` instead of mocking individual UI components.

**What NOT to Mock:**

- Do not mock pure helpers in `apps/api/src/utils/common.ts` or `apps/web-admin/src/utils/common.ts`; test them directly if they gain dedicated tests.
- Do not mock the Nest testing module itself; current tests rely on `Test.createTestingModule(...)` for wiring.

## Fixtures and Factories

**Test Data:**

```typescript
it("/ (GET)", () => {
  return request(app.getHttpServer())
    .get("/")
    .expect(200)
    .expect("Hello World!");
});
```

Source: `apps/api/test/app.e2e-spec.ts`

- No reusable factories, builders, or fixture directories were detected.
- Current tests inline all setup and assertions directly inside each suite.

**Location:**

- Not applicable; no dedicated fixtures/factories directory exists in `apps/api` or `apps/web-admin`.

## Coverage

**Requirements:** None enforced.

- Jest collects coverage from `**/*.(t|j)s` and writes to `apps/api/coverage` via the inline config in `apps/api/package.json`.
- No `coverageThreshold` is defined in `apps/api/package.json`.
- No root workspace `test` task exists in `/home/daker/projects/orpc-quotes/package.json`.

**View Coverage:**

```bash
bun --cwd apps/api run test:cov
```

## Test Types

**Unit Tests:**

- Backend-only.
- Scope is currently smoke-level wiring checks for services and controllers in `apps/api/src/client/*.spec.ts`, `apps/api/src/order/*.spec.ts`, `apps/api/src/product/*.spec.ts`, and `apps/api/src/quote/*.spec.ts`.
- Current approach verifies that Nest can instantiate the class, but does not exercise business branches, validation rules, repository calls, ORPC handlers, or error paths.

**Integration Tests:**

- Not distinctly separated from unit tests.
- The e2e suite in `apps/api/test/app.e2e-spec.ts` boots a real `AppModule`, initializes a Nest application, and asserts against the HTTP server with Supertest.
- No database-backed feature integration tests were detected for quote, auth, client, product, or order flows.

**E2E Tests:**

- Framework: Jest + Supertest in `apps/api/test/app.e2e-spec.ts`.
- Current coverage is one root-route happy-path assertion only.
- No frontend E2E framework such as Playwright or Cypress was detected.

## Common Patterns

**Async Testing:**

```typescript
beforeEach(async () => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleFixture.createNestApplication();
  await app.init();
});
```

Source: `apps/api/test/app.e2e-spec.ts`

- Use `async/await` in `beforeEach(...)` for Nest module compilation and app bootstrap.
- E2E request assertions may return the Supertest chain directly instead of `await`, as in `apps/api/test/app.e2e-spec.ts`.

**Error Testing:**

```typescript
// Not detected in committed tests.
// No suite currently asserts ORPCError, Nest exceptions, or validation failures.
```

## Practical Guidance For New Tests

- Put new backend class tests next to the source file as `apps/api/src/<feature>/<name>.spec.ts`.
- Put backend route-level or app bootstrap tests in `apps/api/test/*.e2e-spec.ts` when they need a running Nest app and HTTP assertions.
- Add tests around real risk areas first: `apps/api/src/quote/quote.service.ts`, `apps/api/src/auth/auth.service.ts`, `apps/api/src/auth/auth.guard.ts`, and `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.
- If adding frontend tests, keep them under `apps/web-admin/src/**/__tests__/*` to match the existing TypeScript exclusion pattern in `apps/web-admin/tsconfig.app.json`, and add an explicit runner/config because none is committed now.
- Prefer behavior assertions over more `should be defined` smoke tests; current baseline coverage is too shallow to document any stronger repository-wide pattern.

---

_Testing analysis: 2026-04-08_
