# AGENTS.md

## Source Of Truth

- Ignore the root `README.md` for repo structure; it is still the default Turborepo starter text. Trust `package.json`, `turbo.json`, and package-local configs instead.

## Workspace Shape

- Real workspaces are `apps/api`, `apps/webVue`, and `packages/{contract,eslint-config,prettier-config,typescript-config,ui}`.
- Cross-app API types live in `packages/contract/src`. That package exports `src/index.ts` directly, not `dist`, so contract edits affect both API and web immediately.

## Package Manager

- Use `bun`, not `npm`. This repo uses Bun workspaces (`packageManager: bun@1.3.9`), `workspace:*` dependencies, and a local path dependency for `@repo/contract`; `npm install` will fail.

## Commands

- Root tasks: `bun run dev`, `bun run build`, `bun run lint`, `bun run check-types`.
- `turbo.json` only wires `build`, `lint`, `check-types`, and `dev`. There is no root `test` task.
- Focused web commands: `bun --cwd apps/webVue run dev`, `bun --cwd apps/webVue run type-check`, `bun --cwd apps/webVue run lint`, `bun --cwd apps/webVue run build`.
- Focused API commands: `bun --cwd apps/api run dev`, `bun --cwd apps/api run lint`, `bun --cwd apps/api run build`, `bun --cwd apps/api run test`, `bun --cwd apps/api run test:e2e`.
- Focused contract check: `bun --cwd packages/contract run check-types`.

## Formatting Gotcha

- Root `bun run format` only formats `**/*.{ts,tsx,md}`. It will not format `.vue` files.
- For frontend edits that touch `.vue`, use `bun --cwd apps/webVue run format`.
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

- The Vue app is in `apps/webVue` and uses Vue 3 + Vite + PrimeVue + Pinia.
- The router currently uses `createMemoryHistory()` in `apps/webVue/src/router/index.ts`. Do not assume browser history behavior.
- The `@/*` alias is defined only for the web app in `apps/webVue/tsconfig.app.json`.

## Current Integration State

- Do not assume the frontend is fully migrated to oRPC/TanStack Query. The web package has `@orpc/*` and `@tanstack/vue-query` installed, but `apps/webVue/src/main.ts` currently installs only Pinia, PrimeVue, and the router.
- There is still direct `axios` usage in the web app for API calls. When changing API shapes, inspect both `packages/contract` and the current frontend call sites before assuming one client layer.

## Change Order For API Work

- For any endpoint shape change that should be shared across backend and frontend, update `packages/contract/src` first, then the Nest implementation in `apps/api`, then the Vue consumer in `apps/webVue`.
- Verify cross-stack changes with `bun run check-types` at the repo root; add package-local checks if you touched only one side.
