# Phase 2: Drive Upload & Attachment Persistence - Context

**Gathered:** 2026-04-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Wire guarded backend attachment mutations that upload files to Google Drive, capture the returned Drive metadata in the shared `Attachment` entity, and allow the same schema to store manual link records. This phase is responsible for Drive auth, upload validation, metadata persistence, and ensuring manual entries align with the shared body structure defined in Phase 1.

</domain>

<decisions>
## Implementation Decisions

### Drive credentials

- **D-07:** Use the existing env variables (`GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY`) to authenticate a service account when calling the Drive API, and operate within the pre-configured folder `https://drive.google.com/drive/u/0/folders/1u1BjptAZjeumfqJasYcStLwE5anydKYX`.
  - **Rationale:** The service account credentials are already available in `.env`, so reuse them instead of introducing new auth storage.
  - **Outcome:** The Drive helper service (e.g., `QuoteDriveService`) must build a JWT credential and call Drive API v3 with `supportsAllDrives=true`, targeting the provided folder id.

### Attachment persistence body

- **D-08:** Uploaded attachments and manual links share the same `Attachment.body` structure; manual-link records keep the Drive-specific props (`driveFileId`, `driveWebViewLink`, etc.) as `null` while a frontend fallback displays `file` as the name.
  - **Rationale:** Keeping one body shape simplifies later phases and ensures both upload types can live on the same schema.
  - **Outcome:** The backend persists `body` with optional fields, validates that manual attachments provide a fallback `name` when not derived from Drive, and records the rest of the metadata as `null`.

### Manual link metadata

- **D-09:** When the attachment is created manually (no Drive upload), the system stores `metadata` fields as `null` except for the provided `link` and `category`, and the frontend should show the word `file` whenever the Drive-derived name is missing.
  - **Rationale:** You specifically asked for manual entries to store the same body but default to `file` name when no Drive name exists.
  - **Outcome:** The inclusion of `type: 'link'` plus `body.name ?? 'file'` ensures clarity in the UI while keeping backend data consistent.

### File restrictions and retries

- **D-10:** We default to your judgment for upload restrictions; since no limits were provided, the initial implementation only enforces non-empty uploads and basic MIME validation (if needed) — more detailed policies can be added later under Phase 4.
  - **Rationale:** You deferred the specifics to me, so I keep it minimal to avoid blocking the flow.
  - **Outcome:** File validation stresses presence and optionally checks a small MIME whitelist but leaves advanced size/resumable behavior for future refinements.

### Operational safety

- **D-11:** After a Drive upload succeeds, persist the attachment record with the returned Drive metadata before sending the response; on Drive failure, propagate a meaningful error without storing partial records.
  - **Rationale:** Ensures Postgres is authoritative and avoids orphaned attachments.
  - **Outcome:** The service performs Drive upload first, then entity creation inside a transaction or sequenced workflow.

### the agent's Discretion

- A retry strategy (exponential backoff or simple requeue) can be added later once we understand real upload failure patterns.
- The exact folder selection can remain static (the provided folder id) unless future requirements demand dynamic mapping per quote.

</decisions>

<specifics>
## Specific Ideas

- Implement a `QuoteDriveService` that uses `googleapis`/`google-auth-library` to push files into the shared folder while using `GOOGLE_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_PRIVATE_KEY` from `.env`.
- Store the folder id as a config constant or env-derived value so it stays easy to change in production if needed.
- Use the frontend fallback `body.name ?? 'file'` when manual attachments lack a Drive-derived name, and ensure the API communicates when metadata fields will remain null.
  </specifics>

<canonical_refs>

## Canonical References

### Environment + Project context

- `.env` (existing) — contains `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` for Drive auth.
- `.planning/PROJECT.md` — outlines the core value and internal-only constraint for attachment flows.
- `.planning/ROADMAP.md` — maps Phase 2 to Drive upload persistence and highlights success criteria.
- `.planning/phases/01-attachment-contract-read/1-CONTEXT.md` — shows the attachment schema decisions Phase 2 must respect.
  </canonical_refs>

<code_context>

## Existing Code Insights

### Reusable Assets

- `apps/api/src/quote/quote.service.ts` — extend with Drive upload orchestration and conditional attachment addition.
- `apps/api/src/quote/entities/attachment.entity.ts` — already exists from Phase 1; add Drive fields (`driveFileId`, `driveWebViewLink`, etc.) if missing.
- `apps/api/src/quote/quote.module.ts` — register new `QuoteDriveService` and ensure the attachment repository is injected.

### Integration Points

- The Drive helper should integrate with Nest config using `ConfigService` to read the environment credentials, matching existing config patterns in `apps/api/src/app.module.ts`.
- Use TypeORM transactions or helper utilities to persist the `Attachment` row only after Drive upload success; leverage the new `Attachment` repository already part of the quote module.

### Patterns to follow

- Drive uploads should be Fastify-friendly (streaming) to avoid loading full files into memory, reusing the multipart setup established earlier.
- Manual link creation should reuse the same DTO as uploads but skip the Drive call.
  </code_context>

<deferred>
## Deferred Ideas

- Shift-level retry/backoff strategies and resumable uploads belong to Phase 4 or beyond.
- Additional MIME/size restrictions and specific quarantine policies can be refined once Phase 2 delivers telemetry on success/failure.
- Migration of legacy attachments remains separate from Drive upload implementation.
  </deferred>

---

_Phase: 02-drive-upload-persistence_
_Context gathered: 2026-04-08_
