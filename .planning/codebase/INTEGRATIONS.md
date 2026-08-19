# External Integrations

**Analysis Date:** 2026-04-08

## APIs & External Services

**Email:**

- Brevo transactional email - outbound email delivery from `apps/api/src/mail/mail.service.ts`.
  - SDK/Client: `@getbrevo/brevo` from `apps/api/package.json`
  - Auth: `BREVO_KEY` with sender metadata from `BREVO_SENDER_NAME` and `BREVO_SENDER_EMAIL`, validated in `apps/api/src/app.module.ts`

**Identity:**

- Google OAuth + OpenID userinfo - sign-in flow initiated and completed by `apps/api/src/auth/auth.service.ts`.
  - SDK/Client: native `fetch` in `apps/api/src/auth/auth.service.ts`
  - Auth: `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and `GOOGLE_OAUTH_REDIRECT_URI`, validated in `apps/api/src/app.module.ts`

**Internal typed API contract:**

- oRPC/OpenAPI contract sharing between backend and frontend - routes defined in `packages/contract/src/index.ts` and consumed by `apps/api/src/auth/auth.controller.ts` and `apps/web-admin/src/lib/orpc.ts`.
  - SDK/Client: `@orpc/*` packages from `apps/api/package.json`, `apps/web-admin/package.json`, and `packages/contract/package.json`
  - Auth: frontend sends `Authorization: Bearer <token>` from `apps/web-admin/src/lib/orpc.ts` and `apps/web-admin/src/lib/http.ts`

**API documentation:**

- Scalar API reference generated from the shared contract - exposed by `apps/api/src/main.ts` at `/reference`.
  - SDK/Client: `@scalar/nestjs-api-reference` and `@orpc/openapi`
  - Auth: none detected

## Data Storage

**Databases:**

- PostgreSQL via TypeORM - configured in `apps/api/src/app.module.ts` with entity modules such as `apps/api/src/client/client.module.ts`, `apps/api/src/quote/quote.module.ts`, and `apps/api/src/user/user.module.ts`.
  - Connection: `DATABASE_URL`
  - Client: `typeorm` + `pg`

**File Storage:**

- No repository-managed file storage client is detected.
- Static remote assets are referenced directly in UI templates such as `apps/web-admin/src/views/home/HomeView.vue` and `apps/web-admin/src/layouts/PrincipalAside.vue`, but there is no storage SDK or upload flow in code.

**Caching:**

- None detected. No Redis, Memcached, or application cache service integration is present in `apps/api/package.json` or `apps/web-admin/package.json`.

## Authentication & Identity

**Auth Provider:**

- Google OAuth for user identity, implemented in `apps/api/src/auth/auth.service.ts` and exposed through the auth contract in `packages/contract/src/auth/routes/contracts.ts`.
  - Implementation: frontend starts login from `apps/web-admin/src/stores/auth.ts`, Google redirects to `/auth/google/callback` handled by `apps/web-admin/src/router/index.ts`, then the frontend exchanges the code with the backend endpoint from `packages/contract/src/auth/routes/contracts.ts`.

**Session Model:**

- Custom HMAC-signed bearer token generated and verified in `apps/api/src/auth/auth.service.ts` using `AUTH_TOKEN_SECRET`.
- Backend auth enforcement is registered globally through `APP_GUARD` in `apps/api/src/app.module.ts` and implemented by `apps/api/src/auth/auth.guard.ts`.
- Frontend persists the returned session in browser storage via `apps/web-admin/src/lib/auth-session.ts` and injects the bearer token from `apps/web-admin/src/lib/orpc.ts` and `apps/web-admin/src/lib/http.ts`.

## Monitoring & Observability

**Error Tracking:**

- None detected. No Sentry, Bugsnag, Rollbar, or equivalent dependency appears in `apps/api/package.json` or `apps/web-admin/package.json`.

**Logs:**

- Backend uses Pino through `nestjs-pino` in `apps/api/src/app.module.ts`, attached in `apps/api/src/main.ts`.
- `pino-pretty` is enabled for transport formatting in `apps/api/src/app.module.ts`.
- Frontend error reporting is local `console.error` usage, for example in `apps/web-admin/src/stores/auth.ts` and `apps/web-admin/src/views/quotes/composables/useQuotes.ts`.

## CI/CD & Deployment

**Hosting:**

- Not detected. No deployment platform config, Dockerfile, or IaC definitions are present.

**CI Pipeline:**

- None detected. No `.github/workflows/*` files or other CI config files are present in the repository.

## Environment Configuration

**Required env vars:**

- Backend required by validation in `apps/api/src/app.module.ts`: `DATABASE_URL`, `BREVO_KEY`, `BREVO_SENDER_EMAIL`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`, `AUTH_TOKEN_SECRET`.
- Backend optional/defaulted in `apps/api/src/app.module.ts`: `NODE_ENV`, `PORT`, `BREVO_SENDER_NAME`, `AUTH_ALLOWED_DOMAIN`.
- Frontend required by usage: `VITE_API_URL` in `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/lib/http.ts`, and `apps/web-admin/src/stores/auth.ts`.

**Secrets location:**

- Backend env files are loaded from application-local files referenced in `apps/api/src/app.module.ts`; an `apps/api/.env` file is present.
- Frontend environment values are supplied through Vite env usage; an `apps/web-admin/.env` file is present.
- Secrets are not committed in these docs; only file locations and variable names are documented.

## Webhooks & Callbacks

**Incoming:**

- OAuth browser callback route `/auth/google/callback` is registered in `apps/web-admin/src/router/index.ts`.
- Backend receives the post-callback code exchange at `/auth/google/exchange`, defined in `packages/contract/src/auth/routes/contracts.ts` and implemented in `apps/api/src/auth/auth.controller.ts`.
- No webhook receiver endpoints are detected beyond the OAuth callback/exchange flow.

**Outgoing:**

- Backend calls Google OAuth endpoints `https://oauth2.googleapis.com/token` and `https://openidconnect.googleapis.com/v1/userinfo` from `apps/api/src/auth/auth.service.ts`.
- Backend sends transactional email requests to Brevo from `apps/api/src/mail/mail.service.ts`.
- Frontend calls the backend base URL from `VITE_API_URL` through `apps/web-admin/src/lib/orpc.ts`, `apps/web-admin/src/lib/http.ts`, and `apps/web-admin/src/stores/auth.ts`.

---

_Integration audit: 2026-04-08_
