# Feature Landscape

**Domain:** Internal staff-only quote attachments with Google Drive-backed storage
**Project:** oRPC Quotes Attachment Centralization
**Researched:** 2026-04-08
**Overall confidence:** MEDIUM

## Recommendation Summary

For this project, **table stakes are not fancy document management features**. They are: reliably uploading a file to Drive, attaching it to a quote, categorizing it, returning it on quote reads, and keeping the whole flow behind existing staff auth.

Because v1 only needs stored Drive links returned on quote fetches, the product should behave like a **quote-scoped attachment register**, not a full Drive management layer. Build the smallest workflow that gives staff confidence that an uploaded file is attached to the right quote, labeled correctly, and easy to open later.

## Table Stakes

Features users will expect in an internal quote attachment workflow. Missing these makes the workflow feel unsafe or incomplete.

| Feature                                                                      | Why Expected                                        | Complexity | Dependencies                                           | v1? | Notes                                                                                                         |
| ---------------------------------------------------------------------------- | --------------------------------------------------- | ---------: | ------------------------------------------------------ | --- | ------------------------------------------------------------------------------------------------------------- |
| Quote-scoped attachment list on quote read                                   | Staff need one place to see all quote documents     |        Med | attachment entity, quote response shape                | Yes | Return attachments with category, link, filename/title, timestamps, and uploader if available                 |
| Upload file to Google Drive from quote flow                                  | Core project requirement                            |        Med | API upload endpoint, Drive auth/client, storage config | Yes | Treat upload success as “Drive file created + attachment record persisted”                                    |
| Attachment category field (`invoice`, `quote`, `calculation`, `other`, etc.) | Staff need fast mental grouping                     |        Low | attachment schema                                      | Yes | Keep it as a string now; avoid hard-coded workflow logic per category in v1                                   |
| Minimal metadata capture                                                     | Users need enough context to trust the record later |    Low-Med | attachment schema, Drive response fields               | Yes | Minimum: display name, Drive file id if available, MIME type, size, createdAt, createdBy, optional note       |
| Open-in-Drive action                                                         | Stored links are the source of truth in v1          |        Low | normalized Drive link                                  | Yes | Primary UI action should open the Drive item, not proxy/download from API                                     |
| Copy-link action                                                             | Common staff handoff behavior                       |        Low | stored canonical URL                                   | Yes | Useful for email/chat/internal follow-up                                                                      |
| Upload lifecycle states                                                      | Internal users still expect reliability cues        |        Med | frontend state, backend error handling                 | Yes | Show `uploading`, `saved`, `failed`; allow retry on failure                                                   |
| Basic validation and guardrails                                              | Prevent bad records and confusing failures          |        Med | contract validation, backend validation                | Yes | Validate file presence, max size policy, allowed MIME types if business wants constraints, required quote id  |
| Staff-only guarded access                                                    | Explicit project constraint                         |        Low | existing auth guard + route guard                      | Yes | No public/client-facing path                                                                                  |
| Remove/detach attachment record                                              | Internal workflows need cleanup for mistakes        |        Med | delete endpoint, optional Drive delete policy          | Yes | In v1, prefer deleting the app attachment record first; only delete Drive file if business rules are explicit |
| Canonical link normalization                                                 | Prevent duplicate-looking records and broken pastes |        Med | backend normalization helper                           | Yes | Store canonical Drive URL plus Drive file id/resource key when available                                      |

## Differentiators

Useful upgrades after the core flow is stable. Valuable, but not required for the first milestone.

| Feature                                               | Value Proposition                                          | Complexity | Dependencies                                                         | Phase | Notes                                                      |
| ----------------------------------------------------- | ---------------------------------------------------------- | ---------: | -------------------------------------------------------------------- | ----- | ---------------------------------------------------------- |
| Attach existing Drive file without re-upload          | Saves time when documents already exist in Drive           |       High | Drive Picker or validated manual attach flow, additional auth/scopes | Later | Strong fit after upload flow is stable                     |
| Category-specific metadata templates                  | Makes invoices/calculations more structured and searchable |        Med | per-category UI + schema conventions                                 | Later | Example: invoice number, effective date, revision label    |
| Duplicate detection by Drive file id / normalized URL | Prevents clutter and attachment confusion                  |        Med | normalization + uniqueness checks                                    | Later | Good once manual link/attach-existing flows exist          |
| “Latest by category” helpers                          | Faster staff workflows                                     |        Med | ordering rules, UI conventions                                       | Later | Example: pin or highlight latest invoice/latest quote PDF  |
| Attachment timeline / audit trail                     | Better accountability in internal ops                      |        Med | createdBy/updatedBy/history events                                   | Later | Especially useful when multiple staff touch the same quote |
| Thumbnail/preview metadata                            | Faster scanning of attachments                             |        Med | Drive thumbnail metadata, frontend preview UI                        | Later | Nice for PDFs/images; not needed to ship value             |
| Soft replace / supersede workflow                     | Reduces ambiguity between old vs current docs              |   Med-High | attachment relationships or status fields                            | Later | Better than hard delete for invoices/revisions             |
| Search/filter within quote attachments                | Helps on long-lived quotes                                 |    Low-Med | frontend filtering                                                   | Later | Only matters once attachment count grows                   |

## Anti-Features

Things to explicitly avoid for this milestone.

| Anti-Feature                                              | Why Avoid                                                          | What to Do Instead                                        |
| --------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------- |
| Serving file bytes through the API                        | Out of scope; adds proxying, permissions, and bandwidth complexity | Return Drive links and open in Drive                      |
| Client/public upload flows                                | Conflicts with staff-only scope                                    | Keep flows behind existing guards only                    |
| Full document management system behavior                  | Too broad for a quote attachment milestone                         | Keep the model quote-linked and category-based            |
| In-app Drive permission editor                            | Drive ACLs are powerful and easy to misuse                         | Keep Drive sharing strategy server-owned and simple       |
| Arbitrary external URL attachments in v1                  | Weakens consistency and makes metadata/link validation messy       | Support Google Drive-backed records first                 |
| Heavy per-category business rules at launch               | Prematurely hardens the schema                                     | Start with string category + flexible metadata            |
| Automatic bidirectional sync with Drive folder structures | High operational complexity and edge cases                         | Store attachment records from app-originated actions only |

## Feature Dependencies

```text
Quote exists + staff auth
  → upload to Drive
  → persist attachment record
  → return attachment list on quote read
  → open/copy/remove actions

Canonical link normalization
  → duplicate detection
  → attach-existing-Drive-file flow

CreatedBy / timestamps metadata
  → audit trail
  → “latest by category” helpers

Category field
  → category filters
  → category-specific metadata templates
  → supersede/latest workflows
```

## v1 Recommendation For This Project

Prioritize:

1. **Upload new file to Drive and create a quote-linked attachment record**
2. **Return and render quote-scoped attachments on quote reads**
3. **Category + minimal metadata + open/copy/remove actions**
4. **Upload lifecycle states and validation**
5. **Keep everything staff-only and contract-first**

### Minimum v1 metadata shape

- `quoteId`
- `category`
- `driveFileId` (preferred if obtainable)
- `driveUrl` / canonical web link
- `name`
- `mimeType`
- `sizeBytes`
- `metadata` (flexible JSON/object for future descriptors)
- `createdAt`
- `createdBy`
- optional `note`

### Defer to later phases

- Drive Picker / attach-existing-file UX
- previews/thumbnails
- duplicate warnings
- revision/supersede workflows
- audit/event timeline
- category-specific required fields

## Sources

- Project requirements and scope: `/home/daker/projects/orpc-quotes/.planning/PROJECT.md` — **HIGH**
- Codebase constraints and integration state: `/home/daker/projects/orpc-quotes/.planning/codebase/{STACK,ARCHITECTURE,CONCERNS,INTEGRATIONS}.md` — **HIGH**
- Google Drive API — upload modes and resumable uploads: https://developers.google.com/workspace/drive/api/guides/manage-uploads — **HIGH**
- Google Drive API — sharing model, permissions, capabilities, expiring access: https://developers.google.com/workspace/drive/api/guides/manage-sharing — **HIGH**
- Google Drive API — metadata fields, `thumbnailLink`, `contentHints.indexableText`: https://developers.google.com/workspace/drive/api/guides/file-metadata — **HIGH**
- Google Drive API — custom metadata via `properties` and `appProperties`: https://developers.google.com/workspace/drive/api/guides/properties — **HIGH**

## Confidence Notes

- **HIGH confidence** on Drive capability boundaries: upload lifecycle, metadata fields, sharing/permissions, and custom properties are documented by Google.
- **MEDIUM confidence** on table-stakes vs differentiator classification: this is an opinionated product recommendation synthesized from project scope and common internal workflow expectations, not a single official standard.
