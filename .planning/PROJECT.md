# oRPC Quotes Attachment Centralization

## What This Is

This is an existing quotes management monorepo with a NestJS API, shared oRPC contract package, and Vue frontend for internal staff workflows. The current project focus is replacing the legacy quote entity-centric attachment approach with a quote-linked attachment model that centralizes invoices, quote artifacts, calculations, and related metadata, with Google Drive used as the backing file store.

## Core Value

Internal staff can attach, organize, and retrieve quote-related documents through one consistent quote-linked attachment flow without keeping file storage logic inside the legacy quote entity model.

## Requirements

### Validated

- ✓ Internal users can authenticate and access guarded backend/frontend flows — existing
- ✓ Staff can manage quotes in the current system — existing
- ✓ The monorepo already shares API types between backend and frontend through `@repo/contract` — existing
- ✓ The backend already persists business entities in Postgres with TypeORM — existing

### Active

- [ ] Internal staff can upload a file for a quote through the API and have the file stored in Google Drive
- [ ] The API stores the returned Google Drive link on a quote-linked attachment entity instead of using the retired quote entity structure for file-like data
- [ ] Quote-linked attachments support a string category so invoices, quotes, calculations, and other attachment groups can be centralized consistently
- [ ] Quote-linked attachments support flexible metadata for link-based records and future document descriptors
- [ ] Quote reads return stored Drive links for related attachments

### Out of Scope

- External client uploads — this flow is internal-only behind existing guards
- Serving file contents directly from the API — v1 only needs stored Drive links returned on quote fetches
- Rebuilding the entire quotes domain — current scope is attachment centralization and Drive integration

## Context

- The repo is a Bun workspace with `apps/api`, `apps/web-admin`, and `packages/contract`
- The backend uses NestJS, Fastify, TypeORM, and a global auth guard
- The frontend is a Vue 3 app used by the internal team
- The old quote entity approach is considered useless for the new document workflow, and the goal is to centralize invoices, quotes, calculations, and staff-managed attachment metadata into a dedicated quote-linked entity
- Google-related environment variables already exist in backend config validation, which suggests the codebase already has some Google integration surface to build on

## Constraints

- **Access control**: Only internal staff can use this flow — it must remain behind existing guards
- **Storage model**: Google Drive is the source of truth for uploaded files — the API stores returned links and metadata, not local file blobs
- **Architecture**: Cross-stack API shape changes should follow contract first, then backend, then frontend — this repo depends on `@repo/contract`
- **Platform**: Backend persistence remains in Postgres through TypeORM — new attachment data should fit the existing ORM-backed model

## Key Decisions

| Decision                                                                      | Rationale                                                                        | Outcome   |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------- |
| Use a dedicated quote-linked attachment entity for file/link/metadata records | The legacy quote entity structure no longer matches the real document workflow   | — Pending |
| Store Google Drive links after upload rather than serving files from the API  | v1 only needs link retrieval on quote fetches                                    | — Pending |
| Keep attachment access internal-only                                          | Only staff should manage quote-related documents                                 | — Pending |
| Organize attachment records with a string category and flexible metadata      | Invoices, quotes, calculations, and related artifacts need one centralized model | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):

1. Requirements invalidated? -> Move to Out of Scope with reason
2. Requirements validated? -> Move to Validated with phase reference
3. New requirements emerged? -> Add to Active
4. Decisions to log? -> Add to Key Decisions
5. "What This Is" still accurate? -> Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):

1. Full review of all sections
2. Core Value check -> still the right priority?
3. Audit Out of Scope -> reasons still valid?
4. Update Context with current state

---

_Last updated: 2026-04-08 after initialization_
