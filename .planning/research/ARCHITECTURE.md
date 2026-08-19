# Architecture Patterns: Quote Attachments + Google Drive

**Domain:** Internal quote-linked attachment centralization  
**Researched:** 2026-04-08  
**Confidence:** HIGH for Drive folder/upload constraints and current repo integration points; MEDIUM for exact upload transport shape inside oRPC

## Recommended Architecture

Use a **dedicated attachment subdomain** that hangs off quotes but is not stored on the legacy quote entity itself.

- **Storage of record for file bytes:** Google Drive
- **Storage of record for business linkage/metadata:** Postgres
- **Integration style:** contract-first response shapes, Nest attachment module, quote reads composed with attachments
- **Upload model:** browser -> Nest API multipart endpoint -> Drive -> attachment row persisted -> quote read returns attachment records

This should be a **quote-linked subsystem**, not “extra fields on `Quote`”. The quote remains the aggregate root users work from; attachments become a child collection with their own lifecycle.

## Recommended Structure

```text
packages/contract/src/quote-attachment/
  schemas/index.ts
  routes/contracts.ts   # metadata/list/delete if contract-backed

apps/api/src/quote-attachment/
  quote-attachment.module.ts
  quote-attachment.controller.ts
  quote-attachment.service.ts
  quote-drive.service.ts
  entities/quote-attachment.entity.ts

apps/web-admin/src/views/quotes/
  composables/useQuoteAttachments.ts
  components/QuoteAttachmentPanel.vue
```

## Component Boundaries

| Component                           | Responsibility                                                                                                                | Communicates With                                  |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `@repo/contract` attachment schemas | Define attachment read models, create/delete inputs, quote response extension                                                 | API controllers, Vue client/types                  |
| `QuoteAttachmentController`         | Auth-guarded HTTP boundary for upload/list/delete                                                                             | Attachment service                                 |
| `QuoteAttachmentService`            | Business rules: quote existence, category validation, metadata normalization, DB persistence, compensation on partial failure | Quote repo/service, attachment repo, Drive service |
| `QuoteDriveService`                 | Google Drive-only operations: ensure folder, upload file, set permissions, build canonical link, optional delete              | Google Drive API                                   |
| `QuoteAttachment` entity            | Persist quote linkage and Drive metadata                                                                                      | Postgres/TypeORM                                   |
| `QuoteService` integration          | Include attachments in quote detail/read models without owning Drive logic                                                    | Attachment repo/service                            |
| Vue attachment composable/UI        | Select file, submit `FormData`, render existing attachments                                                                   | upload endpoint + quote reads                      |

## Persistence Model

Recommended `QuoteAttachment` table/entity:

| Field                     | Purpose                                                                     |
| ------------------------- | --------------------------------------------------------------------------- |
| `id`                      | Local DB id/uuid                                                            |
| `quoteId`                 | FK to `Quote.id`                                                            |
| `category`                | Free-form grouping like `invoice`, `quote`, `calculation`, `supporting-doc` |
| `kind`                    | `file` or `link`                                                            |
| `name`                    | Display name                                                                |
| `mimeType`                | Uploaded MIME type                                                          |
| `sizeBytes`               | File size for UI/audit                                                      |
| `driveFileId`             | Stable Drive identifier                                                     |
| `driveFolderId`           | Folder used for placement/debugging                                         |
| `driveWebViewLink`        | Staff-facing URL to open in Drive                                           |
| `metadata`                | JSON/JSONB for flexible descriptors                                         |
| `createdByUserId`         | Internal actor                                                              |
| `createdAt` / `updatedAt` | Audit                                                                       |

Recommended relation: **`Quote 1 -> many QuoteAttachment`**.

## Google Drive Layout

Use a **shared drive or shared-drive folder root**, not ad hoc files in a user My Drive.

- Official Google docs note service accounts **can’t own files** and should upload into **shared drives** or act on behalf of a human user.
- Create one configured root folder, then one child folder per quote, for example:

```text
Quotes Attachments Root/
  FT-CO-0231/
    invoice-2026-04.pdf
    calculation-v2.xlsx
```

Recommended env/config additions:

- `GOOGLE_DRIVE_ATTACHMENTS_ROOT_FOLDER_ID`
- service account credentials or equivalent server-side Google credential source

## Data Flow

### Upload -> persisted Drive link

1. Staff opens quote screen and selects a file plus `category` and optional metadata.
2. Frontend sends `multipart/form-data` to an auth-guarded attachment upload endpoint with `quoteId`.
3. `QuoteAttachmentController` authenticates through the existing global guard and passes request context to `QuoteAttachmentService`.
4. `QuoteAttachmentService` verifies the quote exists and resolves/creates the quote’s Drive folder through `QuoteDriveService`.
5. `QuoteDriveService` uploads the file to Drive using the quote folder as `parents`, then returns `{ driveFileId, driveFolderId, webViewLink, mimeType, sizeBytes }`.
6. `QuoteAttachmentService` persists a `QuoteAttachment` row linked to the quote.
7. API returns the normalized attachment record.
8. Frontend refreshes the quote detail/list and displays the stored attachment.

### Quote reads

1. Existing quote read endpoint fetches quote data.
2. Quote service/repository joins or separately loads `attachments`.
3. Response returns attachment records as part of quote detail output.
4. Frontend uses quote payload as source of truth for attachment rendering.

## Integration Points

### Shared contract changes

Add shared schemas for:

- `QuoteAttachmentSchema`
- `CreateQuoteAttachmentInputSchema` for non-file/link records
- `DeleteQuoteAttachmentInputSchema`
- Extend `QuoteSchema` with `attachments: z.array(QuoteAttachmentSchema).default([])`

Because binary upload is multipart, keep the **attachment response shape** in the contract even if the physical upload route remains a thin conventional Nest endpoint.

### Quote reads/writes

- **Quote reads:** extend `findOne` first; optionally keep list views lightweight unless attachment counts/previews are required.
- **Quote writes:** do **not** mix attachment upload into quote create/update payloads. Keep attachment mutations separate and quote-linked by `quoteId`.
- **Quote deletion:** define whether attachments are soft-retained in Drive or deleted; v1 can keep Drive files and remove DB links only if retention is desired.

### Frontend

- Add a focused `useQuoteAttachments()` composable instead of expanding the already-large `useQuotes.ts` further.
- Use a dedicated multipart helper for uploads; the current JSON helpers are not the right abstraction for file transport.
- Reuse quote fetch responses for rendering attachments after mutation.

## Patterns to Follow

### Pattern: Drive gateway behind service boundary

**What:** Only one backend service talks to Google Drive.  
**Why:** Keeps Drive concerns out of quote business logic and makes retries/cleanup testable.

### Pattern: Store both Drive ID and Drive link

**What:** Persist `driveFileId` and `driveWebViewLink`.  
**Why:** The link satisfies v1 UX; the id is required for future delete/move/reconciliation operations.

### Pattern: Per-quote folder resolution

**What:** Resolve folder lazily on first attachment upload.  
**Why:** Avoids creating empty Drive folders for quotes that never receive attachments.

### Pattern: Compensation on partial failure

**What:** If Drive upload succeeds but DB save fails, attempt Drive delete and log orphan cleanup failures.  
**Why:** There is no cross-system transaction between Drive and Postgres.

## Anti-Patterns to Avoid

### Anti-Pattern: Put Drive fields directly on `Quote`

This recreates the legacy coupling and blocks multiple attachments/categories.

### Anti-Pattern: Frontend uploads directly to Drive with app credentials

This leaks credential complexity into the client and breaks the current internal auth boundary.

### Anti-Pattern: Combine quote form save and file upload in one giant mutation

Quote updates and binary uploads fail differently and should be retried independently.

## Suggested Build Order

1. **Contract + data model**
   - Define `QuoteAttachmentSchema`
   - Extend quote output shape
   - Add `QuoteAttachment` entity/relation

2. **Backend Drive adapter**
   - Add Google credential loading
   - Add `QuoteDriveService`
   - Add root-folder + per-quote-folder resolution

3. **Attachment module + upload endpoint**
   - Multipart upload endpoint
   - Persist attachment rows after Drive success
   - Add compensation cleanup

4. **Quote read integration**
   - Return attachments on quote detail
   - Optionally add counts/previews to list response later

5. **Frontend attachment UI**
   - Dedicated composable + panel
   - Upload, list, delete actions

6. **Hardening**
   - E2E tests for upload + quote read
   - Operational logging for orphan cleanup and Drive failures

## Roadmap Implications

- **Build contract/entity first** because this repo is contract-first and quote serialization is already fragile.
- **Integrate into quote detail before quote list** to reduce payload churn and unblock staff workflows faster.
- **Keep upload transport isolated** so future migration from raw HTTP to a fully typed client does not force a rewrite of the attachment domain.

## Sources

- Google Drive upload guide: https://developers.google.com/workspace/drive/api/guides/manage-uploads
- Google Drive sharing/permissions guide: https://developers.google.com/workspace/drive/api/guides/manage-sharing
- Google Drive folder/file placement guide: https://developers.google.com/workspace/drive/api/guides/folder
- Repo context: `.planning/PROJECT.md`, `.planning/codebase/ARCHITECTURE.md`, `.planning/codebase/INTEGRATIONS.md`, current `quote` contract/service/entity files
