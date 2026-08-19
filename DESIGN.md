---
name: Quoter
description: Industrial-grade quote management platform
colors:
  primary: "#0099ff"
  neutral-bg: "#000000"
  neutral-surface: "#090909"
  neutral-text: "#ffffff"
  neutral-muted: "#a6a6a6"
  frosted: "rgba(255,255,255,0.1)"
  blue-glow: "rgba(0,153,255,0.15)"
  destructive: "#ff4444"
typography:
  display:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontWeight: 700
  headline:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontWeight: 600
  body:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif"
    fontWeight: 500
  mono:
    fontFamily: "Azeret Mono, monospace"
rounded:
  pill: "100px"
  card: "12px"
  interactive: "8px"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "#ffffff"
    textColor: "#000000"
    rounded: "{rounded.pill}"
    padding: "{spacing.xs} {spacing.md}"
  button-secondary:
    backgroundColor: "{colors.frosted}"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.pill}"
    padding: "{spacing.xs} {spacing.md}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.pill}"
  card-default:
    backgroundColor: "{colors.neutral-surface}"
    rounded: "{rounded.card}"
  input-default:
    backgroundColor: "transparent"
    rounded: "{rounded.pill}"
---

# Design System: Quoter

## 1. Overview

**Creative North Star: "The Quote Studio"**

Quoter is a dark-canvas quote management tool for professional staff who need to build, edit, and deliver quotes fast. The visual system is refined and restrained — a pure black foundation with Framer Blue as the sole accent, pill-shaped interactive elements, and minimal ornament. Every visual choice serves speed and clarity: the UI gets out of the way so the quote does the talking.

This system explicitly rejects the generic SaaS dashboard aesthetic — no gradient cards, no glassmorphism, no crowded sidebars, no heavy shadow stacks. Depth is communicated through subtle ring shadows and flat surface separation, not through elevation layers. The dark theme serves focus, not atmosphere: body text maintains 4.5:1 contrast, secondary text stays legible, and the blue accent appears only where the user interacts.

**Key Characteristics:**

- **Pure black canvas** (`#000000`) — not charcoal, not dark gray. The void frames content without competing.
- **One accent, used deliberately** — Framer Blue (`#0099ff`) is reserved for interactive elements: links, focus states, active selections. It never appears as decoration.
- **Pill-shaped interactivity** — all buttons, inputs, and interactive elements use full pill radius (100px). This is the one consistent gestural motif.
- **Restrained depth** — flat surfaces at rest; subtle `rgba(0, 153, 255, 0.15)` ring shadows for containment. No drop shadows, no glassmorphism, no layered elevation.
- **Information density with clarity** — the interface can be dense (quote items, fields, tables) but never confusing. Typography weight and spacing guide the eye, not borders or cards.

## 2. Colors

A one-accent system built on extreme contrast. The palette is cold-dark by default with no warm tones.

### Primary

- **Framer Blue** (`#0099ff`): The sole chromatic accent. Used for focus rings, link text, active selection borders, and interactive highlights. Never as decorative background or non-interactive flourish.

### Neutral

- **Void Black** (`#000000`): Primary page background. The canvas that frames all content.
- **Near Black** (`#090909`): Surface background for cards, elevated containers, and data-heavy regions. Sits one step off the void.
- **Pure White** (`#ffffff`): High-emphasis text — headings, primary button labels, critical data.
- **Muted Silver** (`#a6a6a6`): Secondary text — labels, descriptions, placeholder values, table body text.

### Semantic

- **Frosted White** (`rgba(255, 255, 255, 0.1)`): Translucent surface for secondary/ghost buttons on dark backgrounds.
- **Blue Glow** (`rgba(0, 153, 255, 0.15)`): Ring shadow used for card containment and interactive focus.
- **Destructive Red** (`#ff4444`): Error states, destructive action buttons, validation failures.

### Named Rules

**The One Voice Rule.** Framer Blue is the only chromatic accent on the canvas. It occupies no more than ~5% of any given screen. Its rarity is the point — when blue appears, the user knows to interact.

**The Void Rule.** The background is always pure black (`#000000`). No warm dark grays, no charcoal, no tinted surfaces. The void is non-negotiable.

## 3. Typography

**Display Font:** Nunito (system-ui, sans-serif)
**Body Font:** Inter Variable (Inter, system-ui, sans-serif)
**Mono Font:** Azeret Mono (monospace)

**Character:** A restrained dual-typeface system. Nunito provides warmth and compression for display headings; Inter delivers crisp, highly legible body text. The pairing is complementary, not competing — Nunito is geometric-humanist, Inter is neo-grotesk. Neither shouts.

### Hierarchy

- **Display** (Nunito 700, `clamp(2rem, 5vw, 4rem)`, 0.95): Landing page hero and major section titles only. Letter-spacing at -0.02em — compression, not distortion. Used sparingly.
- **Headline** (Nunito 600, `clamp(1.25rem, 3vw, 2rem)`, 1.1): Section headings within the app shell (feature titles, quote view headers).
- **Title** (Inter 600, `1.125rem` (18px), 1.2): Card titles, dialog headings, emphasis subtitles.
- **Body** (Inter 400, `0.9375rem` (15px), 1.5): Primary reading text throughout the app. Max line length 70ch.
- **Body Small** (Inter 400, `0.8125rem` (13px), 1.4): Secondary text, table cells, descriptions, metadata.
- **Label** (Inter 500, `0.75rem` (12px), 1.2, +0.01em letter-spacing): Form labels, badge text, caption-level information.
- **Mono** (Azeret Mono 400, `0.75rem` (12px), 1.4): Code snippets, technical identifiers, monospaced data.

### Named Rules

**The Compression Ceiling Rule.** Display letter-spacing has a hard floor of -0.02em. Nunito at -0.05em or tighter makes letters collide — the old Framer extreme compression is dialed back for a more professional, readable presence.

**The Inter Default Rule.** Body text always uses Inter at weight 400. No light weights (below 400) in body copy. Emphasis is achieved through weight (600) or color, not through size reduction or opacity.

## 4. Elevation

Quoter uses a flat-by-default approach. The dark canvas means depth is conveyed through surface color separation and subtle ring shadows, not through drop shadows or blur layers.

### Shadow Vocabulary

- **Containment Ring** (`0 0 0 1px rgba(0, 153, 255, 0.15)`): The only shadow in the system. Applied to cards, containers, and interactive elements as a subtle blue-tinted border. Equivalent to a 1px border but with a soft glow character.
- **Surface separation** is achieved through color: `#090909` (near black) on `#000000` (void). No shadow needed at rest.

### Named Rules

**The Flat-by-Default Rule.** Surfaces are flat at rest. No default drop shadows, no background blur, no glassmorphism. Elevation is inferred from the ring shadow alone. This keeps the interface crisp and fast-rendering.

## 5. Components

Every interactive component is pill-shaped. Every container is borderless at rest. The system is minimal and functional — there are exactly as many components as the workflow needs.

### Buttons

- **Shape:** Full pill (100px border-radius). All buttons, regardless of variant.
- **Typography:** Inter 500 at 14px with no letter-spacing override. Default size h-9.
- **Primary** (`default` variant): White background (`#ffffff`), black text (`#000000`), pill shape. The highest-affordance action.
- **Secondary** (`secondary` variant): Frosted white background (`rgba(255, 255, 255, 0.1)`), white text. For alternate actions and dismissible controls.
- **Outline** (`outline` variant): Transparent background, subtle border (`var(--color-input)`), white text on hover with blue accent fill.
- **Ghost** (`ghost` variant): No background at rest; blue accent fill on hover.
- **Link** (`link` variant): Blue text (`#0099ff`), no background, underline on hover.
- **Destructive** (`destructive` variant): Red background (`#ff4444`), white text. For delete/remove actions.
- **Focus:** Blue ring at 3px (`0 0 0 3px color-mix(in srgb, #0099ff, transparent 50%)`).
- **Disabled:** Opacity 50%, no pointer events.

### Cards

- **Shape:** 12px border-radius (`--radius-card`).
- **Background:** Near black (`#090909`). Borderless at rest.
- **Ring:** Containment ring at 1px blue glow on hover or when featuring.
- **Padding:** 24px internal (varies by context, 16–24px range).
- **No drop shadow.** Separation from the void comes from the ring shadow and the 1-step color lift.

### Inputs

- **Shape:** Full pill (100px). Yes, even text inputs — the pill is the interactive motif.
- **Background:** Transparent at rest (`bg-transparent`), slight dark fill in dark mode (`color-mix(in srgb, var(--color-input), transparent 70%)`).
- **Border:** Subtle stroke via `var(--color-input)` — near-invisible at rest, visible on focus.
- **Focus:** Blue border shift + 3px blue ring glow.
- **Placeholder:** White at 40% opacity (`rgba(255, 255, 255, 0.4)`).
- **Error:** Red border + red-tinted focus ring.

### Navigation (App Shell)

- Not yet defined as a shared component. Page-level navigation exists as a layout pattern: the main app uses a simple top-level nav with the `background` context and standard pill-shaped CTAs. Implementation should follow the same dark-canvas + blue-accent + pill motif.

### Table / Data Grid

- **Headers:** Inter 600 at 13px, muted silver (`#a6a6a6`).
- **Rows:** Inter 400 at 13px, white text. Alternating row fills via subtle surface shift, not stripes.
- **Selection:** Blue accent ring on the row.
- **Border:** No visible column borders. Horizontal hairline dividers only (1px at `rgba(255, 255, 255, 0.06)`).

## 6. Do's and Don'ts

### Do

- **Do** use pure black (`#000000`) as the primary background — not dark gray, not warm charcoal.
- **Do** apply Framer Blue (`#0099ff`) only to interactive elements — links, focus states, active selections.
- **Do** use pill shape (100px radius) on all buttons and input fields.
- **Do** use Inter at weight 400 for body text. Emphasize via weight 600, not via lighter weights or smaller sizes.
- **Do** keep cards borderless at rest; use the blue containment ring (`0 0 0 1px rgba(0, 153, 255, 0.15)`) only on hover or when the card is featured.
- **Do** maintain 4.5:1 minimum contrast for body text against the void background. Muted silver (`#a6a6a6`) is the floor for secondary text.
- **Do** use `text-wrap: balance` on headings and `text-wrap: pretty` on body paragraphs to avoid orphans.
- **Do** respect reduced motion — all transitions must have a `@media (prefers-reduced-motion: reduce)` fallback.

### Don't

- **Don't** add a second accent color. Framer Blue is the only chromatic accent.
- **Don't** use decorative gradients, glassmorphism, or background blur on surfaces.
- **Don't** create heavy drop shadows — depth is communicated through the containment ring and surface color separation.
- **Don't** use side-stripe borders (`border-left` or `border-right` > 1px) for decoration. Use full borders, background tints, or nothing.
- **Don't** use gradient text (`background-clip: text` + gradient). Emphasis is via weight or size.
- **Don't** apply extreme negative letter-spacing (-0.05em or tighter) to Nunito display text. The ceiling is -0.02em.
- **Don't** place light/white backgrounds behind content sections — the void is the default.
- **Don't** use serif or display-weight fonts — the system is sans-serif only.
- **Don't** replicate the Generic SaaS Dashboard anti-pattern: no gradient cards, no glassmorphism, no crowded sidebars, no heavy shadow stacks.
- **Don't** add decorative imagery, illustrations, or icons as ornament. If an icon doesn't carry semantic meaning, omit it.
