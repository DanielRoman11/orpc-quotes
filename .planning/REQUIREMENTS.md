# Requirements: oRPC Quotes Attachment Centralization

**Defined:** 2026-04-08
**Core Value:** Internal staff can attach, organize, and retrieve quote-related documents through one consistent quote-linked attachment flow without keeping file storage logic inside the legacy quote entity model.

## v1 Requirements

### Access

- [ ] **ACCESS-01**: Internal authenticated staff can access quote attachment flows behind existing guards

### Attachment Model

- [ ] **ATTM-01**: A quote can have multiple linked attachment records through a one-to-many relation
- [ ] **ATTM-02**: An attachment record can represent either an uploaded file or a manual link attachment
- [ ] **ATTM-03**: An attachment record stores a category string
- [ ] **ATTM-04**: The frontend provides category options for `quote`, `invoice`, and `other`
- [ ] **ATTM-05**: When `other` is selected, staff can enter a custom category string
- [ ] **ATTM-06**: An attachment record stores flexible metadata as JSON
- [ ] **ATTM-07**: For uploaded files, attachment metadata stores Google Drive descriptor data rather than file bytes
- [ ] **ATTM-08**: Soft-deleted attachments are excluded from normal quote attachment reads but remain stored for recovery/audit purposes

### Upload and Drive Storage

- [ ] **UPLD-01**: Staff can upload a file to the API for a specific quote
- [ ] **UPLD-02**: The API uploads the received file to Google Drive before creating the persisted attachment record
- [ ] **UPLD-03**: After a successful upload, the API stores the Drive link and Drive file descriptors in the attachment metadata
- [ ] **UPLD-04**: The API validates file presence and basic upload rules before attempting the Drive upload
- [ ] **UPLD-05**: Removing an uploaded attachment does not delete the file from Google Drive

### Manual Links

- [ ] **LINK-01**: Staff can create a manual link attachment for a quote without uploading a file
- [ ] **LINK-02**: A manual link attachment stores the provided link plus any relevant metadata in the attachment record

### Quote Reads

- [ ] **READ-01**: Quote reads return related attachment records through the quote relation
- [ ] **READ-02**: Quote attachment reads return stored links only and do not proxy file contents through the API

### Staff Actions

- [ ] **ACTN-01**: Staff can open an attachment using its stored link
- [ ] **ACTN-02**: Staff can copy an attachment link from the quote workflow
- [ ] **ACTN-03**: Staff can soft-delete or detach an attachment from a quote without hard-deleting the underlying Drive file
- [ ] **ACTN-04**: The workflow exposes upload lifecycle states for uploading, saved, and failed attachments

## v2 Requirements

### Attachment Enhancements

- **ENHN-01**: Staff can attach an existing Google Drive file without re-uploading it through the API
- **ENHN-02**: The system detects duplicate attachments by normalized link or Drive file id
- **ENHN-03**: The system provides category-specific metadata templates or validation rules
- **ENHN-04**: The system highlights the latest attachment by category
- **ENHN-05**: The system provides attachment audit history or timeline details

## Out of Scope

| Feature                                     | Reason                                                                 |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| External/client attachment uploads          | This workflow is internal-only behind existing guards                  |
| Serving file bytes from the API             | v1 only needs stored links returned on quote reads                     |
| Hard delete of uploaded Drive files         | Business rule is to preserve uploaded files once stored in Drive       |
| Full Drive permission management in the app | Adds unnecessary complexity beyond the staff attachment workflow       |
| Full document management workflows          | The current scope is quote-linked attachments and Drive-backed storage |

## Traceability

| Requirement | Phase    | Status  |
| ----------- | -------- | ------- |
| ACCESS-01   | Unmapped | Pending |
| ATTM-01     | Unmapped | Pending |
| ATTM-02     | Unmapped | Pending |
| ATTM-03     | Unmapped | Pending |
| ATTM-04     | Unmapped | Pending |
| ATTM-05     | Unmapped | Pending |
| ATTM-06     | Unmapped | Pending |
| ATTM-07     | Unmapped | Pending |
| ATTM-08     | Unmapped | Pending |
| UPLD-01     | Unmapped | Pending |
| UPLD-02     | Unmapped | Pending |
| UPLD-03     | Unmapped | Pending |
| UPLD-04     | Unmapped | Pending |
| UPLD-05     | Unmapped | Pending |
| LINK-01     | Unmapped | Pending |
| LINK-02     | Unmapped | Pending |
| READ-01     | Unmapped | Pending |
| READ-02     | Unmapped | Pending |
| ACTN-01     | Unmapped | Pending |
| ACTN-02     | Unmapped | Pending |
| ACTN-03     | Unmapped | Pending |
| ACTN-04     | Unmapped | Pending |

**Coverage:**

- v1 requirements: 22 total
- Mapped to phases: 0
- Unmapped: 22 ⚠️

---

_Requirements defined: 2026-04-08_
_Last updated: 2026-04-08 after initial definition_
