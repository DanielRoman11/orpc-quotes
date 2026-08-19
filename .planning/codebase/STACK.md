# Technology Stack

**Analysis Date:** 2026-04-08

## Languages

**Primary:**

- TypeScript - primary language across the monorepo root in `package.json`, the Nest backend in `apps/api/package.json`, the Vue frontend in `apps/web-admin/package.json`, and the shared contract package in `packages/contract/package.json`.

**Secondary:**

- Vue Single-File Components - UI layer in `apps/web-admin/src/**/*.vue`, compiled through Vite and `vue-tsc` from `apps/web-admin/package.json`.
- CSS - frontend styling entrypoint in `apps/web-admin/src/assets/styles/main.css`, with Tailwind integration configured in `apps/web-admin/vite.config.ts`.
- JSON config - workspace and tool configuration in `package.json`, `turbo.json`, `apps/api/nest-cli.json`, `apps/api/tsconfig.json`, `apps/web-admin/tsconfig.app.json`, and `packages/contract/tsconfig.json`.

## Runtime

**Environment:**

- Bun 1.3.9 is the workspace package manager from `package.json`.
- Node.js >=18 is required at the root per `package.json`.
- `apps/web-admin/package.json` raises the frontend engine requirement to `^20.19.0 || >=22.12.0`.
- The backend runs on Node with NestJS and Fastify in `apps/api/src/main.ts`.

**Package Manager:**

- Bun 1.3.9 - workspace package manager declared in `package.json`.
- Lockfile: present as `bun.lock`.

## Frameworks

**Core:**

- NestJS 11 - backend application framework in `apps/api/package.json`, bootstrapped from `apps/api/src/main.ts` and wired in `apps/api/src/app.module.ts`.
- Fastify adapter for NestJS - HTTP server runtime in `apps/api/src/main.ts` via `@nestjs/platform-fastify`.
- Vue 3.5 - frontend application framework in `apps/web-admin/package.json`, mounted in `apps/web-admin/src/main.ts`.
- Vue Router 5 - SPA routing in `apps/web-admin/src/router/index.ts`.
- Pinia 3 - client-side state store installed in `apps/web-admin/src/main.ts` and used in `apps/web-admin/src/stores/auth.ts`.
- oRPC 1.13 - shared contract/API layer across `packages/contract/src/index.ts`, `apps/api/src/auth/auth.controller.ts`, and `apps/web-admin/src/lib/orpc.ts`.

**Testing:**

- Jest 30 - backend unit and e2e test runner configured in `apps/api/package.json`.
- Supertest 7 - backend HTTP testing dependency in `apps/api/package.json`.
- No frontend test framework is detected in `apps/web-admin/package.json`.

**Build/Dev:**

- Turborepo 2.9 - workspace task runner in `package.json` and `turbo.json`.
- Vite 8 - frontend dev server and bundler in `apps/web-admin/package.json` and `apps/web-admin/vite.config.ts`.
- Vue TSC 3.2 - frontend type-checking in `apps/web-admin/package.json`.
- Nest CLI with SWC builder - backend build pipeline in `apps/api/nest-cli.json`.
- TypeORM 0.3 - backend ORM configured in `apps/api/src/app.module.ts`.
- Prettier 3 - formatting from `package.json`, `apps/api/package.json`, `apps/web-admin/package.json`, and shared config in `packages/prettier-config/index.json`.
- ESLint 9 - linting shared through `packages/eslint-config/package.json` and consumed by `apps/api/package.json` and `apps/web-admin/package.json`.

## Key Dependencies

**Critical:**

- `@repo/contract` - shared API contract package exported directly from `packages/contract/src/index.ts`, consumed by both `apps/api` and `apps/web-admin`.
- `@orpc/nest`, `@orpc/openapi`, `@orpc/server`, `@orpc/zod` - backend contract implementation and OpenAPI generation in `apps/api/package.json`, used in `apps/api/src/app.module.ts` and `apps/api/src/main.ts`.
- `@orpc/client`, `@orpc/openapi-client`, `@orpc/vue-query`, `@tanstack/vue-query` - frontend typed API client stack in `apps/web-admin/package.json`, instantiated in `apps/web-admin/src/lib/orpc.ts` and installed in `apps/web-admin/src/main.ts`.
- `typeorm` and `pg` - PostgreSQL persistence layer in `apps/api/package.json`, configured in `apps/api/src/app.module.ts` and used by modules such as `apps/api/src/quote/quote.module.ts` and `apps/api/src/client/client.module.ts`.

**Infrastructure:**

- `@nestjs/config` + `joi` - environment loading and validation in `apps/api/src/app.module.ts`.
- `nestjs-pino` + `pino-pretty` - backend structured logging in `apps/api/src/app.module.ts` and `apps/api/src/main.ts`.
- `@getbrevo/brevo` - transactional email integration in `apps/api/src/mail/mail.service.ts`.
- `axios` - still used for frontend HTTP access alongside fetch/oRPC in `apps/web-admin/src/lib/http.ts`.
- `primevue`, `primeicons`, `@primeuix/themes` - UI component system in `apps/web-admin/package.json`, configured in `apps/web-admin/src/plugins/primevue.ts` and installed from `apps/web-admin/src/main.ts`.
- `tailwindcss`, `@tailwindcss/vite`, `tailwindcss-primeui` - frontend styling pipeline in `apps/web-admin/package.json` and `apps/web-admin/vite.config.ts`.
- `bignumber.js` - numeric calculations in both backend and frontend from `apps/api/package.json` and `apps/web-admin/package.json`.

## Configuration

**Environment:**

- Backend environment variables are loaded by `ConfigModule.forRoot` in `apps/api/src/app.module.ts` using the file order `.env.development.local`, `.env.development`, `.env`, `.env.test`.
- Backend variables validated in `apps/api/src/app.module.ts`: `NODE_ENV`, `PORT`, `DATABASE_URL`, `BREVO_KEY`, `BREVO_SENDER_NAME`, `BREVO_SENDER_EMAIL`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`, `AUTH_TOKEN_SECRET`, and `AUTH_ALLOWED_DOMAIN`.
- Frontend runtime API base URL is `VITE_API_URL`, used in `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/lib/http.ts`, and `apps/web-admin/src/stores/auth.ts`.
- Environment files exist at `apps/api/.env` and `apps/web-admin/.env`.

**Build:**

- Workspace task orchestration lives in `turbo.json`.
- Backend compile settings live in `apps/api/tsconfig.json` and `apps/api/nest-cli.json`.
- Frontend compile and alias settings live in `apps/web-admin/tsconfig.app.json`, `apps/web-admin/tsconfig.json`, and `apps/web-admin/vite.config.ts`.
- Shared contract compile settings live in `packages/contract/tsconfig.json`.
- Shared formatting rules live in `packages/prettier-config/index.json`.

## Platform Requirements

**Development:**

- Bun workspaces are required by `package.json` and the workspace layout in `package.json`.
- Node.js must satisfy the root and app engine ranges in `package.json` and `apps/web-admin/package.json`.
- A PostgreSQL database connection is required through `DATABASE_URL` in `apps/api/src/app.module.ts`.
- Local database development is expected through `docker-compose.yml` plus the backend `DATABASE_URL` setting referenced by `apps/api/src/app.module.ts`.
- The frontend expects the backend to be reachable at `VITE_API_URL` and the backend CORS allowlist currently includes `http://localhost:5173` in `apps/api/src/main.ts`.

**Production:**

- The backend production path is `node dist/main` from `apps/api/package.json`.
- TypeORM `synchronize` and SQL logging are disabled in production mode inside `apps/api/src/app.module.ts`.
- Deployment target is not explicitly configured in repository files; no Dockerfile, infrastructure-as-code, or CI deployment config is detected.

---

_Stack analysis: 2026-04-08_
