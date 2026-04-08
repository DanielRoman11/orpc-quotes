# Domain Pitfalls

**Domain:** Internal quote-linked Google Drive attachments for an existing NestJS quotes app
**Researched:** 2026-04-08
**Overall confidence:** HIGH

## Suggested phase labels for roadmap mapping

- **Phase 1 — Attachment model + contract**
- **Phase 2 — Drive auth/storage integration**
- **Phase 3 — Upload UX, migration, and ops hardening**

## Critical Pitfalls

### 1) Split-brain between Postgres and Drive

**What goes wrong:** The Drive upload succeeds but the attachment row fails to save, or the DB row saves but the Drive operation fails later.
**Why it happens:** Uploading to Drive and persisting attachment metadata are separate systems with no shared transaction.
**Consequences:** Orphaned Drive files, broken links on quotes, duplicate retries, manual cleanup work.
**Warning signs:** Attachments with missing `driveFileId`/URL, Drive files with no quote row, repeated staff re-uploads of the same document.
**Prevention:** Store Drive `fileId` as the durable identifier, not only a URL; make create flow idempotent; treat DB save as the final commit step; log and queue cleanup for failed post-upload saves; add an admin reconciliation script/report.
**Phase should address it:** **Phase 2**, with cleanup/reporting finished in **Phase 3**.

### 2) Choosing the wrong Drive ownership model

**What goes wrong:** Files end up in a human user's My Drive or depend on that user's OAuth grants instead of app-controlled storage.
**Why it happens:** Teams reuse existing Google OAuth login and assume it should also own uploaded documents.
**Consequences:** Files disappear when staff leave, permissions drift by uploader, storage quota problems, hard-to-debug 403s.
**Warning signs:** Different staff can upload but not open each other's files; files are owned by personal accounts; access breaks when uploader permissions change.
**Prevention:** Decide storage authority before coding. For an internal business workflow, prefer app-managed storage in a shared drive/fixed folder strategy, and separate sign-in auth from Drive storage auth. Document who owns files, who can read them, and how access survives staff turnover.
**Phase should address it:** **Phase 2**.

### 3) Drive permissions that look valid but fail in practice

**What goes wrong:** Staff can upload a file but other staff cannot open it, or sharing updates fail with `invalidSharingRequest` / permission errors.
**Why it happens:** Drive ACL inheritance, domain restrictions, shared-drive rules, and link-sharing behavior are more complex than “save URL and done.”
**Consequences:** Quote pages show links that some internal users cannot open; support load spikes; staff bypass the system by pasting ad hoc links.
**Warning signs:** 403/404 when opening stored links, “ACL change not allowed,” permissions differ by uploader or folder.
**Prevention:** Define one internal access policy up front: same domain only, shared-drive membership vs per-file sharing, no ad hoc external sharing in v1. Validate access with a real non-uploader staff account before rollout. Store both `fileId` and enough metadata to inspect/fix permissions later.
**Phase should address it:** **Phase 2**.

### 4) Forgetting shared-drive-specific behavior

**What goes wrong:** Files work in My Drive tests but fail in production shared-drive usage.
**Why it happens:** Drive requires `supportsAllDrives=true` for many file and permission operations, and shared drives have different ownership and move rules.
**Consequences:** “File not found” false negatives, permission operations failing, inconsistent behavior between environments.
**Warning signs:** 404 on known file IDs, failures only on shared-drive items, code assuming My Drive semantics.
**Prevention:** Treat shared drive support as a first-class requirement if central storage is shared. Include `supportsAllDrives=true` where required, test create/read/share flows against the real target drive, and avoid assumptions based on My Drive prototypes.
**Phase should address it:** **Phase 2**.

### 5) Under-modeling the attachment entity

**What goes wrong:** The new attachment table becomes another legacy dump of vague strings and opaque JSON.
**Why it happens:** “Flexible metadata” is implemented without minimal structure, validation, or versioning.
**Consequences:** Hard migrations, brittle UI branching, impossible reporting, unsafe assumptions about which fields exist for invoices vs quote artifacts vs external links.
**Warning signs:** Frontend checks like `if ('x' in metadata)` everywhere; category spelling drift; no distinction between uploaded file, Drive link, and future non-file records.
**Prevention:** Model attachments explicitly: `quoteId`, `category`, `sourceType`, `driveFileId`, `url`, `mimeType`, `sizeBytes`, `originalFilename`, `createdBy`, and `metadata` with a schema version. Keep category constrained in the contract even if persisted as string.
**Phase should address it:** **Phase 1**.

### 6) Contract drift across contract, Nest, and Vue layers

**What goes wrong:** Backend returns one attachment shape, the contract says another, and the frontend compensates with defensive runtime logic.
**Why it happens:** This repo already has a fragile contract/serialization boundary and mixed transport layers.
**Consequences:** Type-safe changes stop being safe; quote reads break silently; new attachment fields appear in one layer only.
**Warning signs:** Attachment DTOs duplicated outside `@repo/contract`, frontend normalizers multiplying, API docs disagreeing with runtime.
**Prevention:** Follow the repo rule strictly: contract first, then Nest implementation, then Vue consumer. Add at least one integration test for quote reads including attachments. Do not introduce a second attachment response shape for axios-only endpoints.
**Phase should address it:** **Phase 1**.

### 7) Treating internal uploads as “trusted” and skipping validation

**What goes wrong:** Oversized, malicious, mislabeled, or irrelevant files get stored and linked to quotes.
**Why it happens:** Internal-only apps often skip size checks, MIME validation, filename sanitization, and category rules.
**Consequences:** Bad UX, storage waste, security exposure, staff confusion, accidental upload of the wrong document type.
**Warning signs:** Browser MIME type is trusted directly, no size limit in API, every category accepts every file, raw filenames appear in UI/logs.
**Prevention:** Enforce backend-side max file size, allowed MIME/extensions per category, sanitized display names, and explicit rejection messages. Keep the API from proxying arbitrary remote links into metadata without validation.
**Phase should address it:** **Phase 2**.

### 8) Upload retry logic creating duplicates

**What goes wrong:** Staff double-click upload, refresh, or retry after timeout and create multiple attachment rows or multiple Drive files.
**Why it happens:** Uploads are long-running and not idempotent by default.
**Consequences:** Duplicate invoices/calculations on the same quote, staff uncertainty over the “real” attachment, extra storage.
**Warning signs:** Same filename/category uploaded within seconds, duplicate rows after network hiccups, manual dedupe by staff.
**Prevention:** Add request idempotency for create flows, disable repeated submits in UI, and dedupe on `(quoteId, category, filename, size/hash, recent window)` where practical. Prefer resumable uploads for files that might exceed small-file assumptions.
**Phase should address it:** **Phase 3**.

### 9) Returning only a Drive URL and not the real file identity

**What goes wrong:** The app stores a link string but cannot reliably reconcile, re-check permissions, rename, or recover the file later.
**Why it happens:** v1 scope says “store links,” which teams misread as “store links only.”
**Consequences:** Weak recoverability, poor observability, no safe back-office tooling, hard migrations if link format changes.
**Warning signs:** Schema has `url` but no `driveFileId`; admin/support cannot answer “which Drive file is this?”
**Prevention:** Store Drive `fileId` as required data and URL as a derived convenience field. Request only the Drive fields you need (`id`, `webViewLink`, `mimeType`, `name`, etc.) and persist them intentionally.
**Phase should address it:** **Phase 1**.

### 10) No migration/backfill plan from the retired quote attachment shape

**What goes wrong:** Old and new attachment paths coexist too long, or historical quote documents are invisible in the new UI.
**Why it happens:** Teams focus on new upload flow and postpone legacy data decisions.
**Consequences:** Split-brain reads, confusing staff behavior, roadmap stalls because every quote screen needs legacy exceptions.
**Warning signs:** UI reads both old quote fields and new attachment rows; “temporary” fallback code stays in place; staff ask why older quotes have no documents.
**Prevention:** Decide early whether legacy data will be migrated, bridged read-only, or ignored. Add explicit read strategy for historical quotes and a cutoff date/cleanup plan.
**Phase should address it:** **Phase 3**.

## Moderate Pitfalls

### 11) Missing operational visibility

**What goes wrong:** Upload failures surface only as generic frontend errors.
**Prevention:** Log quote ID, uploader, Drive file ID, Drive error reason, and attachment row ID; expose an admin report for failed/orphaned uploads.
**Warning signs:** Support cannot tell whether a failure happened before upload, during Drive, or during DB save.
**Phase should address it:** **Phase 3**.

### 12) Over-fetching or under-fetching Drive metadata

**What goes wrong:** The app either requests huge Drive payloads or forgets fields needed by the UI/support flow.
**Prevention:** Use the Drive `fields` parameter deliberately and define a minimal attachment projection for quote reads.
**Warning signs:** Large/unexplained response payloads, missing `webViewLink` or `mimeType` in saved records.
**Phase should address it:** **Phase 2**.

## Phase-Specific Warnings

| Phase Topic                  | Likely Pitfall                            | Mitigation                                                                       |
| ---------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------- |
| Attachment schema + contract | Flexible metadata becomes untyped junk    | Add `sourceType`, `driveFileId`, schema version, constrained category values     |
| Drive auth/storage setup     | Reusing login OAuth for storage ownership | Separate app login from storage auth; define shared-drive/folder ownership early |
| Upload endpoint              | DB/Drive split-brain                      | Idempotent create flow, cleanup path, store `fileId` first-class                 |
| Quote read API               | Returning only URLs                       | Return attachment identity + display metadata, not just a link                   |
| UI rollout                   | Duplicate uploads and poor retry behavior | Disable repeat submit, show progress, add dedupe/idempotency                     |
| Legacy replacement           | Old and new attachment models both active | Set explicit migration or read-bridge strategy                                   |

## Sources

- Repo context: `.planning/PROJECT.md`, `.planning/codebase/ARCHITECTURE.md`, `.planning/codebase/CONCERNS.md`, `apps/api/src/app.module.ts`, `apps/api/src/auth/auth.service.ts` — **HIGH**
- Google Drive API: Upload file data — https://developers.google.com/workspace/drive/api/guides/manage-uploads — **HIGH**
- Google Drive API: Share files, folders, and drives — https://developers.google.com/workspace/drive/api/guides/manage-sharing — **HIGH**
- Google Drive API: Choose Google Drive API scopes — https://developers.google.com/workspace/drive/api/guides/api-specific-auth — **HIGH**
- Google Drive API: Implement shared drive support — https://developers.google.com/workspace/drive/api/guides/enable-shareddrives — **HIGH**
- Google Drive API: Resolve errors — https://developers.google.com/workspace/drive/api/guides/handle-errors — **HIGH**
- Google Drive API: Return specific fields — https://developers.google.com/workspace/drive/api/guides/fields-parameter — **HIGH**
