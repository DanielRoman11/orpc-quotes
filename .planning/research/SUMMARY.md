# Project Research Summary

**Project:** oRPC Quotes Attachment Centralization
**Domain:** Internal staff-only quote attachment management with Google Drive-backed storage
**Researched:** 2026-04-08
**Confidence:** HIGH

## Executive Summary

This project is not a general document management system. It is a focused internal attachment subsystem for quotes: staff upload files, the backend stores the bytes in Google Drive, Postgres stores the quote linkage and business metadata, and quote reads return normalized attachment records. The research consistently points to a contract-first, backend-mediated design rather than direct-to-Drive frontend uploads or legacy quote-entity fields.

The recommended v1 is intentionally narrow: add a dedicated `QuoteAttachment` model, use a Nest + Fastify multipart upload endpoint, authenticate to Google Drive with a service account targeting a Shared Drive, and extend quote detail reads to include attachment metadata and Drive links. Keep the UX centered on upload, list, open-in-Drive, copy link, remove/detach, and clear upload states. Defer picker flows, previews, audit timelines, and category-specific workflows until the core path is reliable.

The main risks are cross-system consistency, Drive ownership/permissions mistakes, and contract drift between `@repo/contract`, Nest, and Vue. Mitigate those early by storing both `driveFileId` and `webViewLink`, treating Postgres as the metadata source of truth, isolating all Drive logic behind one backend service, validating shared-drive behavior in a real environment, and implementing the change in the repo’s required order: contract first, backend second, frontend last.

## Key Findings

### Recommended Stack

The stack recommendation is conservative: keep the existing monorepo foundation and add only the pieces needed for Google Drive-backed uploads. The strongest recommendation is to preserve the current NestJS/Fastify + TypeORM + `@repo/contract` architecture and introduce Drive support as a backend concern, not a client concern.

**Core technologies:**

- **NestJS 11 + Fastify**: upload endpoint and attachment orchestration — matches the current backend and supports Fastify-native multipart handling.
- **TypeORM 0.3 + Postgres 15**: attachment persistence — best fit for a new quote-linked attachment table plus flexible `jsonb` metadata.
- **`@repo/contract` + Zod**: shared DTOs and quote response shapes — prevents cross-stack drift on attachment metadata.
- **Google Drive API v3**: file creation and metadata retrieval — standard integration surface for Drive-backed storage.
- **`googleapis@171.x` + `google-auth-library@10.6.x`**: official Drive client/auth — supports service-account or ADC-based backend auth cleanly.
- **`@fastify/multipart@10.x`**: multipart parsing — correct choice for Fastify; avoids Express/Multer mismatch.
- **`file-type@22.x` + Node streaming APIs**: upload validation and streaming — enables server-side MIME sniffing without buffering large files.

**Critical version/implementation requirements:**

- Use Fastify multipart, not Multer-based Nest examples.
- Prefer service account + Shared Drive for v1; use domain-wide delegation only if a real-user ownership requirement emerges.
- Use `supportsAllDrives=true` for shared-drive operations.

See: `.planning/research/STACK.md`

### Expected Features

V1 should behave like a quote-scoped attachment register. The must-haves are about trust and retrieval, not rich document workflows.

**Must have (table stakes):**

- Quote-scoped attachment list on quote reads.
- Upload file to Google Drive and persist a quote-linked attachment record.
- String category field plus minimal metadata (`driveFileId`, link, name, MIME, size, creator, timestamps, optional note).
- Open-in-Drive and copy-link actions.
- Upload lifecycle states (`uploading`, `saved`, `failed`) with retry.
- Basic validation and staff-only guarded access.
- Remove/detach attachment record.
- Canonical Drive link normalization.

**Should have (later differentiators):**

- Attach existing Drive file without re-upload.
- Duplicate detection and “latest by category” helpers.
- Category-specific metadata templates.
- Audit timeline, thumbnails/previews, and supersede workflows.

**Defer (v2+):**

- Full document-management behaviors.
- Direct file serving/proxying from the API.
- External URL attachments, permission editors, and bidirectional Drive sync.

See: `.planning/research/FEATURES.md`

### Architecture Approach

The architecture should introduce a dedicated attachment subdomain under quotes. Google Drive is the system of record for file bytes; Postgres is the system of record for quote linkage and business metadata. The upload path should be `browser -> Nest multipart endpoint -> Drive -> QuoteAttachment row persisted -> quote read returns attachments`, while quote mutations stay separate from attachment mutations.

**Major components:**

1. **`@repo/contract` attachment schemas** — define attachment DTOs and extend quote response shapes.
2. **`QuoteAttachmentController` / upload endpoint** — auth-guarded boundary for upload, list, and delete operations.
3. **`QuoteAttachmentService`** — business rules, validation, persistence, and compensation on partial failure.
4. **`QuoteDriveService`** — the only layer that talks to Google Drive, including folder resolution and upload behavior.
5. **`QuoteAttachment` entity** — quote-linked attachment persistence with Drive identifiers and metadata.
6. **Quote read integration + Vue attachment panel/composable** — surface attachments in quote detail and handle multipart UX.

**Key patterns:**

- Drive gateway behind a single backend service boundary.
- Store both `driveFileId` and staff-facing Drive link.
- Resolve per-quote folders lazily.
- Keep quote save flows and file upload flows separate.
- Add compensation cleanup for Drive-success / DB-fail scenarios.

See: `.planning/research/ARCHITECTURE.md`

### Critical Pitfalls

1. **Split-brain between Postgres and Drive** — prevent with idempotent create flow, DB save as final commit step, compensation delete, and reconciliation/reporting.
2. **Wrong Drive ownership model** — avoid My Drive/user-owned uploads; use app-managed Shared Drive storage.
3. **Permissions that work for uploader but fail for staff** — define one internal access policy up front and validate with non-uploader accounts.
4. **Contract drift across contract, Nest, and Vue** — implement contract first and add integration coverage on quote reads with attachments.
5. **Under-modeled attachment entity / URL-only persistence** — persist `driveFileId`, structured core fields, and schema-friendly metadata instead of dumping vague JSON.

See: `.planning/research/PITFALLS.md`

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Attachment Model and Contract Foundation

**Rationale:** This repo is contract-first, and the biggest early risk is creating another fragile attachment shape that diverges across layers.
**Delivers:** `QuoteAttachment` entity/schema, constrained category model, attachment DTOs in `@repo/contract`, and quote detail response extended with `attachments`.
**Addresses:** quote-scoped attachment list, category field, minimal metadata shape, canonical attachment identity.
**Avoids:** under-modeled attachment data, URL-only persistence, and contract drift.

### Phase 2: Drive Integration and Upload Path

**Rationale:** Once the model is stable, wire the real storage path with the fewest moving parts: backend-mediated upload into app-controlled Drive storage.
**Delivers:** service-account/ADC auth, Shared Drive root configuration, `QuoteDriveService`, Fastify multipart endpoint, validation limits, per-quote folder resolution, attachment persistence after upload, and basic detach/delete policy.
**Uses:** Google Drive API v3, `googleapis`, `google-auth-library`, `@fastify/multipart`, `file-type`.
**Implements:** the attachment controller/service/gateway boundary.
**Avoids:** wrong ownership model, broken shared-drive behavior, permission surprises, and unsafe validation shortcuts.

### Phase 3: Quote UI Integration and Core Staff Workflow

**Rationale:** Ship visible user value only after the backend path is trustworthy; frontend work should bind to the finalized response shape.
**Delivers:** attachment panel/composable in the quote screen, upload lifecycle states, open-in-Drive, copy-link, remove/detach, and quote-detail refresh after mutation.
**Addresses:** upload flow, attachment rendering, lifecycle feedback, and staff-only usability.
**Avoids:** giant quote+upload mutations, repeated-submit duplicates, and frontend-specific attachment shape hacks.

### Phase 4: Hardening, Migration Strategy, and Operations

**Rationale:** Reliability and rollout risks are substantial enough to deserve an explicit hardening phase instead of being treated as cleanup.
**Delivers:** integration/e2e coverage, orphan cleanup/reconciliation reporting, operational logging, duplicate mitigation/idempotency improvements, and explicit legacy attachment migration or read-bridge decision.
**Addresses:** safe rollout and supportability.
**Avoids:** split-brain accumulation, invisible failures, duplicate uploads, and indefinite old/new model coexistence.

### Phase Ordering Rationale

- The data contract must come first because quote serialization is already fragile and shared across backend and frontend.
- Drive integration belongs before UI polish because permissions, ownership, and shared-drive semantics are the highest implementation risk.
- UI work should target quote detail first, not quote list views, to reduce payload churn and land the core staff workflow faster.
- Hardening needs its own phase because cross-system consistency, rollout validation, and legacy decisions are not optional cleanup.

### Research Flags

Phases likely needing deeper research during planning:

- **Phase 2:** validate the exact Drive auth mode in the target environment (ADC vs JSON key fallback), Shared Drive membership model, folder policy, and whether resumable uploads are needed for expected file sizes.
- **Phase 4:** legacy migration/read-bridge strategy and reconciliation tooling need project-specific decisions, not just standard implementation.

Phases with standard patterns (skip research-phase):

- **Phase 1:** standard contract/entity design with clear repo conventions and strong guidance already captured.
- **Phase 3:** standard quote-detail UI work once the API and attachment model are stable.

## Confidence Assessment

| Area         | Confidence | Notes                                                                                                                                                 |
| ------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack        | HIGH       | Official Google docs strongly support the Drive/auth recommendations; only the exact multipart/oRPC split remains somewhat implementation-specific.   |
| Features     | MEDIUM     | V1 prioritization is opinionated but well aligned with project scope and internal workflow needs.                                                     |
| Architecture | HIGH       | Strong fit with both repo conventions and official Drive constraints; only the exact upload transport inside the mixed client stack is somewhat open. |
| Pitfalls     | HIGH       | The major failure modes are well documented by both the repo’s current shape and official Drive behavior.                                             |

**Overall confidence:** HIGH

### Gaps to Address

- **Drive auth deployment model:** confirm whether production will use ADC/workload identity or stored service-account credentials before implementation begins.
- **Shared Drive access policy:** confirm who must be able to open attachments and whether folder-level membership alone satisfies that requirement.
- **Legacy attachment handling:** decide early whether historical quote documents are migrated, bridged read-only, or intentionally excluded.
- **Upload size profile:** validate expected file sizes to decide whether simple multipart is enough or resumable upload support should be planned earlier.
- **Detach vs delete semantics:** define whether v1 removes only the app record or also deletes the Drive file under specific business rules.

## Sources

### Primary (HIGH confidence)

- Google Drive uploads guide — upload modes, multipart/resumable behavior: https://developers.google.com/workspace/drive/api/guides/manage-uploads
- Google Drive auth scopes guide — server-to-server auth and scope selection: https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- Google Drive shared drive support guide — shared-drive requirements and semantics: https://developers.google.com/workspace/drive/api/guides/enable-shareddrives
- Google Drive sharing/permissions guide — ACL behavior and policy considerations: https://developers.google.com/workspace/drive/api/guides/manage-sharing
- Google Drive properties and metadata guides — metadata limits and file fields: https://developers.google.com/workspace/drive/api/guides/properties
- Repo context — `.planning/PROJECT.md`, `.planning/codebase/STACK.md`, `.planning/codebase/ARCHITECTURE.md`, `.planning/codebase/CONCERNS.md`, `.planning/codebase/INTEGRATIONS.md`

### Secondary (MEDIUM confidence)

- `googleapis` Node client README — typed client usage and package fit: https://github.com/googleapis/google-api-nodejs-client
- `@fastify/multipart` README — Fastify-native upload handling and limits: https://github.com/fastify/fastify-multipart
- Research synthesis inputs — `.planning/research/STACK.md`, `.planning/research/FEATURES.md`, `.planning/research/ARCHITECTURE.md`, `.planning/research/PITFALLS.md`

### Tertiary (LOW confidence)

- None identified; the remaining uncertainty is mostly project-specific decision-making, not weak sourcing.

---

_Research completed: 2026-04-08_
_Ready for roadmap: yes_
