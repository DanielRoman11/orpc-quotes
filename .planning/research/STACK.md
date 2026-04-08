# Technology Stack

**Project:** oRPC Quotes Attachment Centralization
**Researched:** 2026-04-08
**Overall confidence:** HIGH for Google Drive API/auth choices, MEDIUM for upload transport fit inside current oRPC layer

## Recommended stack

### Keep existing foundation

| Technology             |                            Version | Purpose                                    | Why it fits this repo                                                                     |
| ---------------------- | ---------------------------------: | ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| NestJS + Fastify       |                   existing Nest 11 | upload endpoint + Drive orchestration      | Already the backend runtime; keep attachment uploads server-side behind existing guards.  |
| TypeORM + Postgres     | existing TypeORM 0.3 + Postgres 15 | attachment persistence                     | Best fit for a new quote-linked attachment table and metadata JSON storage.               |
| `@repo/contract` + Zod |                           existing | shared attachment DTOs / quote read shapes | Contract-first still matters for returned metadata even if upload transport stays hybrid. |

### Add for Google Drive upload support

| Library / API                                         |  Version | Purpose                                                 | Recommendation                                                                                               |
| ----------------------------------------------------- | -------: | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Google Drive API v3 (`files`, optional `permissions`) |  current | create files, read links/metadata, optional ACL changes | Use Drive API v3 only. It is the standard integration surface.                                               |
| `googleapis`                                          |  `171.x` | official Node client for Drive API                      | Use for `drive.files.create/get/update` and typed request/response handling.                                 |
| `google-auth-library`                                 | `10.6.x` | service account / ADC auth                              | Use for backend-only Google auth. Prefer ADC in deployed envs; JSON credentials only for local/dev fallback. |
| `@fastify/multipart`                                  |   `10.x` | multipart parsing on Fastify                            | Use instead of Multer because this API runs on Fastify, not Express. Stream files through the backend.       |
| `file-type`                                           |   `22.x` | MIME sniffing / upload validation                       | Validate real file type server-side; do not trust browser-provided MIME alone.                               |
| Node `stream/promises`                                | built-in | streaming upload pipeline                               | Keep uploads streaming; avoid buffering large files in memory.                                               |

## Recommended integration approach

### 1) Auth model: **service account + shared drive** (default)

Use a dedicated Google service account as the app identity, and store quote attachments in a dedicated **Shared Drive** or controlled shared-drive folder tree.

Why:

- Best match for **internal staff uploads**.
- Avoids storing per-user Google refresh tokens.
- Keeps file ownership and retention under the company, not an employee's My Drive.
- Simplifies backend-only upload flow: Vue -> Nest -> Drive.

Required setup:

- Create a service account.
- Add it as a member of the target Shared Drive/folder with enough rights to create files.
- Use Drive requests with `supportsAllDrives=true`.

### 2) Auth model: **domain-wide delegation** (optional, not default)

Only use delegated auth if a later requirement says files must be created **as a real Workspace user** for audit/ownership/policy reasons.

Use when:

- Drive ACLs must reflect a human uploader.
- Admin policy requires actions on behalf of a specific Workspace user.

Do **not** use it for v1 just because the app already has Google login. It adds admin setup, impersonation risk, and harder failure modes.

## Persistence model

### New backend entity

Create a dedicated `QuoteAttachment` entity/table linked to `Quote`.

Recommended columns:

| Column                    | Type             | Notes                                                                      |
| ------------------------- | ---------------- | -------------------------------------------------------------------------- |
| `id`                      | uuid             | Attachment record id                                                       |
| `quoteId`                 | FK               | Required; central link point                                               |
| `provider`                | varchar          | Start with `google_drive`                                                  |
| `kind`                    | varchar          | `file` / `link` for future flexibility                                     |
| `category`                | varchar(64)      | Keep as string, not DB enum, so categories can evolve without schema churn |
| `driveFileId`             | varchar          | Canonical remote file id                                                   |
| `driveFolderId`           | varchar nullable | Helpful if using quote folders                                             |
| `webViewLink`             | text             | Main link returned to staff                                                |
| `webContentLink`          | text nullable    | Optional if needed later                                                   |
| `originalFilename`        | varchar          | User-facing name                                                           |
| `mimeType`                | varchar          | Store sniffed MIME                                                         |
| `sizeBytes`               | bigint           | File size                                                                  |
| `uploadedByUserId`        | FK/string        | App user who initiated upload                                              |
| `metadata`                | jsonb            | Flexible per-attachment metadata                                           |
| `createdAt` / `updatedAt` | timestamp        | Standard audit fields                                                      |

### Metadata strategy

- **Canonical business metadata lives in Postgres**, not Drive.
- Use `metadata jsonb` for flexible descriptors.
- Use small Drive `appProperties` only as a mirror for lightweight lookup/debug values such as `quoteId`, `attachmentId`, `category`.
- Do **not** rely on Drive properties as the source of truth; they are too limited for evolving business data.

## Folder and link strategy

Recommended structure:

- Shared Drive root
  - `quotes/`
    - `quote-{quoteId}/`
      - uploaded files

Recommended returned link:

- Persist `webViewLink` for staff use.
- Keep links internal to Workspace/shared-drive permissions.
- Do **not** create public "anyone with the link" permissions for v1.

## API/contract shape

### Recommended split

| Concern          | Recommendation                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------- |
| Upload transport | Use a thin Nest Fastify multipart endpoint                                                    |
| Shared types     | Put attachment DTOs, category schema, and quote response attachment shape in `@repo/contract` |
| Quote reads      | Extend contract-backed quote responses to include attachments                                 |
| Upload response  | Return a contract-shaped attachment DTO from the upload route                                 |

Why this split:

- This repo already has a hybrid API shape.
- Multipart handling is operationally different from normal JSON contract endpoints.
- The important shared contract is the **metadata/result shape**, not forcing multipart through the same transport abstraction at all costs.

## Security and validation defaults

- Enforce existing backend auth guard; upload stays internal-only.
- Validate extension + sniffed MIME.
- Set explicit multipart limits (`files`, `parts`, `fileSize`).
- Sanitize filenames before sending to Drive.
- Log Drive file id and quote id, never raw credential material.
- Prefer ADC / workload identity in hosted environments over long-lived key files when available.

## What not to use

| Avoid                                                              | Why not                                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------- |
| Multer-centric Nest upload examples                                | They target Express patterns; this repo runs Fastify.           |
| Per-staff Google refresh tokens for v1 uploads                     | Unnecessary complexity for an internal central storage flow.    |
| User My Drive as storage backend                                   | Bad ownership/offboarding story; centralization goal is missed. |
| Storing file blobs/base64 in Postgres                              | Conflicts with Drive-as-source-of-truth requirement.            |
| Using Drive `properties`/`appProperties` as primary metadata store | Hard limits; poor fit for evolving quote attachment metadata.   |
| Public link sharing by default                                     | Over-broad access for internal quote documents.                 |

## Suggested install

```bash
bun add googleapis google-auth-library @fastify/multipart file-type
```

## Sources

- Google Drive upload guide — resumable vs multipart, upload behavior: https://developers.google.com/workspace/drive/api/guides/manage-uploads **(HIGH, updated 2026-04-01)**
- Google Drive scopes guide — `drive.file` vs restricted scopes: https://developers.google.com/workspace/drive/api/guides/api-specific-auth **(HIGH, updated 2026-04-01)**
- Google Drive shared drive support: https://developers.google.com/workspace/drive/api/guides/enable-shareddrives **(HIGH, updated 2026-04-01)**
- Google Drive sharing/permissions guide: https://developers.google.com/workspace/drive/api/guides/manage-sharing **(HIGH, updated 2026-04-01)**
- Google Drive custom file properties guide: https://developers.google.com/workspace/drive/api/guides/properties **(HIGH, updated 2026-04-01)**
- Google server-to-server OAuth / domain-wide delegation: https://developers.google.com/identity/protocols/oauth2/service-account **(HIGH, updated 2026-03-23)**
- Google APIs Node client README (`googleapis`): https://github.com/googleapis/google-api-nodejs-client **(MEDIUM)**
- Google Auth Library Node reference: https://cloud.google.com/nodejs/docs/reference/google-auth-library/latest **(HIGH)**
- Fastify multipart package README: https://github.com/fastify/fastify-multipart **(MEDIUM; release shows v10.0.0 on 2026-04-07)**
