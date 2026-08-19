# Phase 3: Quote Attachment Workflow UI - Context

**Gathered:** 2026-04-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Expose the staff-facing attachment workflow inside the quote dialog opened from the view button. This phase covers loading attachments with quote detail, presenting existing attachments, and providing a combined add-attachment flow for uploads and manual links using the backend contracts established in earlier phases.

</domain>

<decisions>
## Implementation Decisions

### UI location

- **D-12:** Attachment management lives inside the quote dialog accessed from the quote view button, not as a separate page.
- **D-13:** Existing attachments should be visible first when staff open the dialog.

### Add flow

- **D-14:** Use a single combined form that supports both file uploads and manual links rather than separate entry points.
- **D-15:** The guided flow should live behind an internal button inside the dialog instead of always showing the form.

### Stepper structure

- **D-16:** The stepper starts only after the user chooses to add an attachment.
- **D-17:** Step 1 is form entry.
- **D-18:** Step 2 is file upload and save.
- **D-19:** The main dialog still prioritizes viewing current attachments before entering the stepper flow.

### Category input

- **D-20:** Categories should use preset chips with quick options like `quote`, `invoice`, and `other`, while still allowing custom entry.
- **D-21:** Custom category input should remain available even when presets are shown.

### Attachment list presentation

- **D-22:** The attachment UI should be visually polished and stepper-oriented rather than a plain table/list.
- **D-23:** The attachment list should show the file name and URL clearly for saved records.

### Attachment actions

- **D-24:** Saved attachments only need the `open` action in this first UI phase.
- **D-25:** Copy-link and remove controls are deferred from the UI surface for now even though backend support may exist.

### Loading and feedback

- **D-26:** Attachments should load with quote detail rather than being requested later on demand.
- **D-27:** Upload state should appear both inline per attachment and in the stepper stage itself.

### the agent's Discretion

- Exact visual styling of the stepper, cards, spacing, and hierarchy can be chosen during implementation as long as the UI feels deliberate and polished.
- The exact trigger label for the internal add-attachment button can be decided in implementation.

</decisions>

<specifics>
## Specific Ideas

- The initial dialog state should emphasize reading existing attachments, then reveal the add flow through an internal button.
- The UI should show each saved attachment's name and URL in a readable way.
- The stepper should communicate progress both at the step level and at the item level when uploads are happening.

</specifics>

<canonical_refs>

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project and roadmap context

- `.planning/PROJECT.md` — project goals and internal-only attachment workflow constraints.
- `.planning/REQUIREMENTS.md` — Phase 3 requirement mappings, especially `ATTM-04`, `ATTM-05`, `LINK-01`, `ACTN-01`, `ACTN-02`, and `ACTN-04`.
- `.planning/ROADMAP.md` — Phase 3 goal and success criteria.

### Prior phase context

- `.planning/phases/01-attachment-contract-read/1-CONTEXT.md` — attachment shape and include-flag decisions the UI must consume.
- `.planning/phases/02-drive-upload-persistence/2-CONTEXT.md` — Drive/manual-link persistence behavior and metadata expectations.

</canonical_refs>

<code_context>

## Existing Code Insights

### Reusable Assets

- `apps/web-admin/src/views/quotes/components/CreateQuoteView.vue` — likely host for the quote dialog UI where attachments can be surfaced.
- `apps/web-admin/src/views/quotes/composables/useQuotes.ts` — likely place to thread `includeAttachments` and attachment mutations into the quote workflow.
- `packages/contract/src/quote/schemas/index.ts` — attachment and quote shapes already defined for the frontend to consume.

### Established Patterns

- Quote detail data is already centralized in the quotes composable, so attachment loading should follow that pattern instead of introducing a disconnected store.
- The frontend currently mixes direct HTTP and contract-driven access; implementation should reuse the app's current quote detail fetching pattern unless there is a strong reason to switch.

### Integration Points

- Quote detail fetches need to request attachments together with the quote detail payload.
- The dialog UI needs mutation handlers for upload and manual-link creation that map onto the new backend attachment endpoints.

</code_context>

<deferred>
## Deferred Ideas

- Copy-link UI controls are deferred even if backend support exists.
- Remove/detach UI is deferred to the hardening/removal phase.
- More advanced attachment management such as editing metadata, previews, or richer multi-action menus is out of scope for this phase.

</deferred>

---

_Phase: 03-quote-attachment-workflow-ui_
_Context gathered: 2026-04-09_
