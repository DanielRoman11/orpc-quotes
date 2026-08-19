# Phase 1: Attachment Contract & Read Foundation - Context

**Gathered:** 2026-04-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Define the shared attachment/quote read surface for the new Attachment entity before wiring Google Drive persistence or UI interactions. This phase is limited to schema changes (contract, entities, DTOs) plus quote reads that can opt-in to the new relationship.

</domain>

<decisions>
## Implementation Decisions

### Attachment entity shape

- **D-01:** Use a dedicated `Attachment` entity (linked to `Quote` via one-to-many) instead of mutating the legacy `Quote` entity; future phases can build on this discrete subdomain.
  - **Rationale:** You asked to “prefer Attachment for future purposes”, so naming it generically keeps the door open for other quote-related docs or metadata.
  - **Outcome:** `Quote` owns a relation (not the other way around); this phase only establishes the schema and APIs.

### Metadata and Drive data

- **D-02:** Keep metadata flexible with JSON storage; do not lock in a fixed field list, but require storing canonical Drive data (`driveFileId`, `driveWebViewLink`, name, MIME, size, timestamps) when the attachment originates from an upload.
  - **Rationale:** You explicitly preferred “not fixed metadata” but the research recommendations still expect those Drive fields for integrity.
  - **Outcome:** schema allows arbitrary `metadata` while documentation highlights the expected Drive descriptors.

### Quote read behavior

- **D-03:** Quote detail reads expose attachments only when a caller passes an explicit `?include=attachments` (or equivalent flag); the default quote payload stays unchanged to avoid payload bloat.
  - **Rationale:** You wanted the new shape “behind a flag”.
  - **Outcome:** The contract needs an optional field (e.g., `includeAttachments?: boolean`) and quote controller invokes attachment service only when asked.

### Manual link support

- **D-04:** The Attachment model must represent either an uploaded Drive file or a manual link record; both share categories and metadata.
  - **Rationale:** You confirmed manual link attachments are required alongside uploads across phases.
  - **Outcome:** Contract/enums include a discriminator (e.g., `type: 'upload' | 'link'`).

### Categories

- **D-05:** Categories remain strings but the frontend will ship with “quote”, “invoice”, and “other” choices, the latter allowing free-form text for custom tags.
  - **Rationale:** You want enum-like UI hints while keeping backend agnostic to future categories.
  - **Outcome:** API validates allowed core values + accepts any string via an `otherCategory` field.

### Attachment visibility

- **D-06:** Soft-deleted attachments are excluded from the normal read set but remain stored for audits; actual deletion logic is deferred to future phases (Phase 4 handles detachment/cleanup).
  - **Rationale:** Soft deletes keep Drive files, aligning with future hardening goals.
  - **Outcome:** The phase definition documents a `deletedAt` flag or bool in the entity even though the initial read/filter work happens here.

### The agent's Discretion

- Soft delete implementation details (flag name, default query scope) can be tuned later.
- The exact contract parameter name for the include flag (`includeAttachments`, `withAttachments`, etc.) is decided while wiring the controller.

</decisions>

<specifics>
## Specific Ideas

- Keep the attachment response shape contract-first: add DTOs in `packages/contract/src/quote` so both Nest and Vue share the schema.
- The include flag should probably feel like `GET /quote/:id?include=attachments` rather than requiring a separate endpoint.
- Document the expected Drive metadata (file id, link, MIME, size, `createdBy`) near the schema so later UI/Drive phases know what fields to show.
  </specifics>

<canonical_refs>

## Canonical References

### Project context

- `./.planning/PROJECT.md` — project goals, access constraints, and attachment centralization story.
- `./.planning/REQUIREMENTS.md` — v1 requirements mapped to phases, especially the attachment/quote read rows used here.
- `./.planning/ROADMAP.md` — phase goals and success criteria for Phase 1 through Phase 4.
- `./.planning/research/SUMMARY.md` — research summary that shaped the phase ordering and risk awareness.

</canonical_refs>

<code_context>

## Existing Code Insights

### Reusable Assets

- `packages/contract/src/quote` — add the new attachment schema here so backend + frontend share the DTOs.
- `apps/api/src/quote/quote.service.ts` — the place to query attachments when the include flag is true.
- `apps/api/src/quote/quote.controller.ts` — this controller already returns quote DTOs, so extend it with the optional relation handling.

### Established Patterns

- Contract-first implementation (Nest controllers implement `@repo/contract`) remains the guiding pattern.
- Use TypeORM relations as the existing quote services already do (e.g., `quote.items`), so `quote.attachments` should follow the same style.

### Integration Points

- `Quote` entity is defined in `apps/api/src/quote/entities/quote.entity.ts`; the new `Attachment` entity should live beside it and be injected in the quote module.
- The frontend currently fetches quotes via `apps/web-admin/src/views/quotes/composables/useQuotes.ts`; adapt it to pass `include=attachments` when needed.

</code_context>

<deferred>
## Deferred Ideas

- Detailed Drive upload safety (guards, retries, service-account scope) remains Phase 2 and beyond.
- UI-specific attachment lifecycle details and removal UX belong to Phases 3 and 4; Phase 1 only defines the shape.
- Migration of historical quote documents is out of scope for this phase.

</deferred>

---

_Phase: 01-attachment-contract-read_
_Context gathered: 2026-04-08_
