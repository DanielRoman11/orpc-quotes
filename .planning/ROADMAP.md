# Roadmap: oRPC Quotes Attachment Centralization

## Overview

This roadmap delivers quote-linked attachments in the repo's required order: first stabilize the shared attachment model and quote read shape, then add guarded Google Drive-backed mutations, then ship the quote-screen workflow for staff, and finally harden removal behavior and rollout safety around the new attachment path.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Attachment Contract & Read Foundation** - Define the quote-linked attachment model and expose attachments on quote reads.
- [ ] **Phase 2: Drive Upload & Attachment Persistence** - Add guarded backend attachment mutations that upload to Google Drive and persist normalized metadata.
- [ ] **Phase 3: Quote Attachment Workflow UI** - Expose the staff-facing quote screen workflow for adding, viewing, and using attachments.
- [ ] **Phase 4: Detach Safety & Rollout Hardening** - Make attachment removal safe, soft-deleted, and ready for dependable rollout.

## Phase Details

### Phase 1: Attachment Contract & Read Foundation

**Goal**: Quote details return a stable, centralized attachment collection backed by a dedicated quote-linked model instead of legacy quote file fields.
**Depends on**: Nothing (first phase)
**Requirements**: ATTM-01, ATTM-02, ATTM-03, ATTM-06, READ-01, READ-02
**Success Criteria** (what must be TRUE):

1. Quote detail reads include a related attachment list for each quote.
2. Each returned attachment record has one centralized shape that can represent either an uploaded file or a manual link.
3. Each returned attachment exposes a category string and flexible metadata without returning file bytes through the API.

### Phase 2: Drive Upload & Attachment Persistence

**Goal**: Internal staff can use guarded backend attachment endpoints that validate uploads, store files in Google Drive, and persist Drive-backed attachment records.
**Depends on**: Phase 1
**Requirements**: ACCESS-01, UPLD-01, UPLD-02, UPLD-03, UPLD-04, ATTM-07, LINK-02
**Success Criteria** (what must be TRUE):

1. An authenticated staff request can upload a file for a specific quote through a guarded API path.
2. The API rejects missing files or invalid upload attempts before sending anything to Google Drive.
3. After a successful upload, the saved attachment record keeps the Drive link and Drive descriptor metadata instead of file bytes.
4. The API can also persist a manual link attachment record with the provided link and metadata for a quote.

**Plans**: 2 plans

Plans:

- [ ] 02-01-PLAN.md — Define the attachment contract surface and Drive credential config so the upload flow has typed inputs and secrets (Phase 2 plan 1).
- [ ] 02-02-PLAN.md — Implement the Drive upload helper plus QuoteService/QuoteController wiring to persist attachment metadata (Phase 2 plan 2).

### Phase 3: Quote Attachment Workflow UI

**Goal**: Staff can manage quote attachments from the quote interface with category selection, upload feedback, and link-based actions.
**Depends on**: Phase 2
**Requirements**: ATTM-04, ATTM-05, LINK-01, ACTN-01, ACTN-02, ACTN-04
**Success Criteria** (what must be TRUE):

1. Staff can add either an uploaded file or a manual link attachment from the quote screen.
2. Staff can choose attachment categories from quote, invoice, and other, and can enter a custom category when other is selected.
3. The quote interface shows upload lifecycle states for uploading, saved, and failed attachments.
4. Staff can open an attachment from the quote workflow and copy its stored link without leaving the workflow confused about the current state.

**Plans**: 3 plans
**UI hint**: yes

Plans:

- [ ] 03-01-PLAN.md — Define the attachment workflow contracts and composable so the dialog can load quote detail plus submit upload/manual-link states without frontend-only models.
- [ ] 03-02-PLAN.md — Build the polished attachment cards and hidden stepper UI for saved records, category presets, custom categories, and lifecycle feedback.
- [ ] 03-03-PLAN.md — Wire the new attachment components into the existing quote view dialog and finish with a human visual verification checkpoint.

### Phase 4: Detach Safety & Rollout Hardening

**Goal**: Attachment removal behaves safely so staff can detach records from quotes without losing the underlying Google Drive file or polluting normal reads.
**Depends on**: Phase 3
**Requirements**: ATTM-08, UPLD-05, ACTN-03
**Success Criteria** (what must be TRUE):

1. Staff can soft-delete or detach an attachment from a quote workflow.
2. Removed attachments stop appearing in normal quote attachment reads.
3. Removing an uploaded attachment does not delete the underlying file from Google Drive.
4. Removed attachment records remain stored for recovery or audit purposes.

**Plans**: TBD

## Requirement Coverage

| Requirement | Phase   |
| ----------- | ------- |
| ACCESS-01   | Phase 2 |
| ATTM-01     | Phase 1 |
| ATTM-02     | Phase 1 |
| ATTM-03     | Phase 1 |
| ATTM-04     | Phase 3 |
| ATTM-05     | Phase 3 |
| ATTM-06     | Phase 1 |
| ATTM-07     | Phase 2 |
| ATTM-08     | Phase 4 |
| UPLD-01     | Phase 2 |
| UPLD-02     | Phase 2 |
| UPLD-03     | Phase 2 |
| UPLD-04     | Phase 2 |
| UPLD-05     | Phase 4 |
| LINK-01     | Phase 3 |
| LINK-02     | Phase 2 |
| READ-01     | Phase 1 |
| READ-02     | Phase 1 |
| ACTN-01     | Phase 3 |
| ACTN-02     | Phase 3 |
| ACTN-03     | Phase 4 |
| ACTN-04     | Phase 3 |

**Coverage:** 22/22 v1 requirements mapped.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase                                    | Plans Complete | Status      | Completed |
| ---------------------------------------- | -------------- | ----------- | --------- |
| 1. Attachment Contract & Read Foundation | 0/TBD          | Not started | -         |
| 2. Drive Upload & Attachment Persistence | 0/TBD          | Not started | -         |
| 3. Quote Attachment Workflow UI          | 0/TBD          | Not started | -         |
| 4. Detach Safety & Rollout Hardening     | 0/TBD          | Not started | -         |
