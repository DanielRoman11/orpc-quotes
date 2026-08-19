# UI Implementation Guidelines

This document provides instructions for AI agents to implement and evolve the user interface of the oRPC Quotes project, ensuring consistency with the Framer-inspired design system.

## 1. Sources of Truth

- **Visual Design**: Refer to `DESIGN.md` for the overall atmosphere, typography rules, and component specifications.
- **Design Tokens**: Refer to `apps/web-admin/src/assets/styles/main.css` for the CSS variable mappings (colors, spacing, radius).
- **Implementation Pattern**: Refer to `apps/web-admin/src/views/home/HomeView.vue` and `HomeView.css` as the gold standard for current UI architecture.

## 2. Architectural Pattern: Class-Based Styling

To maintain clean templates and reusable styles, we have moved away from direct Tailwind utility strings in `.vue` files.

### The Pattern:

1. **Dedicated CSS File**: Every view or complex component should have a corresponding `.css` file (e.g., `ComponentName.vue` $\rightarrow$ `ComponentName.css`).
2. **@apply Usage**: Use the `@apply` directive in the `.css` file to group Tailwind utilities into semantic classes.
3. **BEM-like Naming**: Use a Block-Element-Modifier naming convention:
   - **Block**: `.component-name` (e.g., `.home-hero`)
   - **Element**: `.component-name__element` (e.g., `.home-hero__title`)
   - **Modifier**: `.component-name__element--modifier` (e.g., `.home-hero__mock-dot--red`)

## 3. Key Design Utilities

Use these predefined utilities (defined in `main.css`) to achieve the "Framer" look:

- `compressed-title`: For display headings. Applies GT Walsheim-like compression, extreme negative letter-spacing, and tight line-height.
- `frosted-pill`: For translucent glass buttons. Applies `rgba(255, 255, 255, 0.1)` background and pill radius.
- `blue-ring`: For card borders and interactive highlights. Applies a subtle `rgba(0, 153, 255, 0.15)` ring shadow.
- `void-canvas`: For page backgrounds. Ensures pure black (`#000000`).

## 4. Design Constraints & Rules

- **The Void**: Page backgrounds MUST be pure black (`#000000`). No charcoals or dark grays.
- **The Accent**: Framer Blue (`#0099ff`) is the ONLY accent color. Use it exclusively for interactive elements, links, and focus states.
- **Pill Shapes**: All interactive elements (buttons, tags, inputs) MUST be pill-shaped (radius $\ge 40\text{px}$). Never use squared corners for buttons.
- **Typography**:
  - **Display**: Use `compressed-title` for hero and section headings.
  - **Body**: Use Inter with standard weight.
- **Depth**: Use `blue-ring` for containment and subtle white top-edge highlights for floating elements.
- **Minimal Borders**: Prefer borderless cards and containers - use background colors and subtle shadows instead of visible borders, similar to `CreateQuoteDetails.vue` pattern. Avoid blue ring borders on cards and containers.

## 5. Implementation Workflow for AI Agents

When asked to create or modify a UI component:

1. **Analyze**: Read `DESIGN.md` to understand the intended visual role of the component.
2. **Token Check**: Check `main.css` to see which variables (`--color-primary`, `--color-surface`, etc.) are available.
3. **Style Definition**: Create or update the `.css` file. Define semantic BEM classes using `@apply`.
4. **Template Integration**: Apply the semantic classes to the `.vue` file.
5. **Verification**: Ensure no direct Tailwind strings remain in the template unless they are simple layout utilities (like `flex`, `grid`, `gap-X`, `p-X`, `m-X`) that don't define "brand" styling.
