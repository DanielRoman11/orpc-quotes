# Phase 04: Quotes List View Refactor

This phase focuses on replacing the legacy `QuotesView.vue` (and `QuotesTableView.vue`) with a modern, high-fidelity implementation using Shadcn UI and the Framer-inspired design system.

## Goals

- Replace PrimeVue components with Shadcn UI components.
- Implement the visual identity defined in `DESIGN.md` (pure black canvas, Framer Blue accents, compressed typography).
- Follow the class-based styling pattern defined in `.planning/codebase/UI-GUIDELINES.md`.
- Maintain all existing functionality (fetching, pagination, search, and attachment workflow).

## Implementation Plan

### Phase 1: Setup and Initial Component Structure

- [ ] Create `QuotesListView.vue` and `QuotesListView.css`.
- [ ] Define base layout using `void-canvas`.
- [ ] Implement the header, stats grid, and basic table structure using Shadcn UI components.
- [ ] Set up basic BEM classes in CSS using `@apply`.

### Phase 2: Data Fetching and State Management Refinement

- [ ] Migrate state (`ref`s) and computed properties from the old view.
- [ ] Implement data fetching logic using the existing `api` helper.
- [ ] Integrate the `useQuoteAttachments` composable for the details dialog.
- [ ] Implement pagination and search logic.

### Phase 3: Refinement and Finalization

- [ ] Implement the quote details dialog with a high-fidelity layout.
- [ ] Integrate `QuoteAttachmentsPanel` and `QuoteAttachmentStepper`.
- [ ] Polish interactions, accessibility, and responsiveness.
- [ ] Update router configuration and remove legacy files.

## Success Criteria

- The `/quotes` route renders the new `QuotesListView.vue`.
- All quote data is correctly displayed and searchable.
- The UI matches the Framer design specification.
- No regressions in the attachment workflow.
