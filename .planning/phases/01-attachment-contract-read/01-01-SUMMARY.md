---
phase: 01-attachment-contract-read
plan: 01
subsystem: api
tags: [typeorm, zod, contract]
requires: []
provides:
  - "Attachment DTOs with metadata definitions and the includeAttachments knob"
  - "Quote module wiring that registers the Attachment entity"
affects:
  - "phase 01-attachment-contract-read plan 02 (service/controller wiring)"
  - "frontend attachments UI that will consume the new schema"
tech-stack:
  added: []
  patterns:
    - "Zod metadata schema captures canonical Drive descriptors plus a catch-all for future keys"
    - "Quote entity maintains attachments with soft-delete tracking but only exposes them when requested"
key-files:
  created:
    - apps/api/src/quote/entities/attachment.entity.ts
  modified:
    - packages/contract/src/quote/routes/contracts.ts
    - packages/contract/src/quote/schemas/index.ts
    - apps/api/src/quote/entities/quote.entity.ts
    - apps/api/src/quote/quote.module.ts
key-decisions:
  - "Metadata keeps canonical Drive fields in a jsonb column while allowing extra keys so future uploads stay flexible"
  - "Attachment data surfaces only when includeAttachments is true so default quote responses stay lean"
patterns-established:
  - "Contract-first attachments schema is exported once and consumed by backend and (eventually) frontend"
  - "Soft delete tracking via deletedAt keeps attachments in Postgres while the API filters them out"
requirements-completed: [ATTM-01, ATTM-02, ATTM-03, ATTM-06]
duration: 60min
completed: 2026-04-08
---

# Phase 01-attachment-contract-read Summary

**Attachment schema, metadata, and entity wiring now exist so quotes can optionally expose attachments without leaking soft-deleted rows.**

## Performance

- **Duration:** 60 min
- **Started:** 2026-04-08T11:45:00Z
- **Completed:** 2026-04-08T12:45:00Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- Expanded the quote contract with `FindQuoteInputSchema`, `AttachmentSchema`, and metadata DTOs so clients can opt-in to attachments via `includeAttachments`.
- Added the `Attachment` entity and hooked it into the quote module so TypeORM knows the new relation and can store link/metadata data.
- Extended the `Quote` entity with an attachments relation that keeps soft delete tracking and allows future Drive-backed ingestion without touching the legacy quote model.

## Task Commits

Work not committed yet; preparing a branch-level commit once the changes pass review.

## Files Created/Modified

- `apps/api/src/quote/entities/attachment.entity.ts` - Attachment persistence storing type, category, link, metadata, timestamps, and soft delete info.
- `packages/contract/src/quote/routes/contracts.ts` - Route input now uses the includeAttachments-aware schema to keep the default payload lean.
- `packages/contract/src/quote/schemas/index.ts` - Attachment and metadata schemas, plus the new FindQuote input, live here so both apps share the definitions.
- `apps/api/src/quote/entities/quote.entity.ts` - Quotes now own a one-to-many attachments relation.
- `apps/api/src/quote/quote.module.ts` - TypeOrmModule now registers the Attachment entity for repository injection.

## Decisions Made

- Maintaining canonical Drive descriptors inside a jsonb metadata column while allowing arbitrary extras keeps future Drive fields flexible.
- Surfacing attachments only when `includeAttachments` is true safeguards the default quote response from extra payload.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Contract and entity foundations ready for the Plan 02 service/controller work.
- Attachments metadata and include flag now exist so downstream service code can honor selective loading.

---

_Phase: 01-attachment-contract-read_
_Completed: 2026-04-08_
