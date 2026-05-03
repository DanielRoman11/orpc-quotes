# Design System Inspired by Framer (Updated — April 2026)

## 1. Visual Theme & Atmosphere

Framer remains a cinematic, dark canvas, but its identity has evolved: from "design tool" to **site building platform** trusted by leading startups and Fortune 500 companies. The background remains pure absolute black (`#000000`), but the overall tone has shifted toward something more **editorial and enterprise-mature** — less nightclub for designers, more platform of record.

The current hero headline is **"Build better sites, faster"** — more direct, more outcome-oriented, less poetic than previous iterations. The positioning is no longer exclusively for designers; it now includes teams, collaborators, and companies. The dual CTAs **"Start for free"** and **"Start with AI"** signal two distinct entry paths: the classic canvas and the new AI-generative flow.

The scrolling gallery of sites built in Framer remains the central visual argument — the product markets itself. Framer Blue (`#0099ff`) is still the sole accent color, but AI now holds a prominent role in the narrative with its own first-tier feature section.

**Key changes vs. previous version:**

- Positioning: "site builder" > "design tool" — more enterprise-oriented language
- Dual CTA: "Start for free" + "Start with AI" as two primary entry points
- AI as a first-tier feature (first tab in the "Create, collaborate, and go live" section)
- CMS, Collaborate, and Localization elevated to primary features
- Announcement bar with "State of Sites '26" — thought leadership content
- Hero is more functional and less typographically poetic

**Characteristics that remain unchanged:**

- Pure absolute black (`#000000`) canvas — no warm dark grays
- GT Walsheim with extreme negative letter-spacing on displays
- Framer Blue (`#0099ff`) as the sole chromatic accent
- Pill-shaped buttons (40px–100px radius)
- Product screenshots as hero art
- Frosted glass on dark surfaces via `rgba(255, 255, 255, 0.1)`
- Extensive OpenType feature usage across Inter for refined micro-typography

## 2. Color Palette & Roles

### Primary

- **Pure Black** (`#000000`): Primary background, the void canvas that defines Framer's dark-first identity
- **Pure White** (`#ffffff`): Primary text color on dark surfaces, button text on accent backgrounds
- **Framer Blue** (`#0099ff`): Primary accent color — links, borders, ring shadows, interactive highlights

### Secondary & Accent

- **Muted Silver** (`#a6a6a6`): Secondary text, subdued labels, dimmed descriptions on dark surfaces
- **Near Black** (`#090909`): Elevated dark surface, shadow ring color for subtle depth separation

### Surface & Background

- **Void Black** (`#000000`): Page background, primary canvas
- **Frosted White** (`rgba(255, 255, 255, 0.1)`): Translucent button backgrounds, glass-effect surfaces on dark
- **Subtle White** (`rgba(255, 255, 255, 0.5)`): Slightly more opaque frosted elements for hover states

### Neutrals & Text

- **Pure White** (`#ffffff`): Heading text, high-emphasis body text
- **Muted Silver** (`#a6a6a6`): Body text, descriptions, secondary information
- **Ghost White** (`rgba(255, 255, 255, 0.6)`): Tertiary text, placeholders on dark surfaces

### Semantic & Accent

- **Framer Blue** (`#0099ff`): Links, interactive borders, focus rings
- **Blue Glow** (`rgba(0, 153, 255, 0.15)`): Focus ring shadow, subtle blue halo around interactive elements
- **Default Link Blue** (`#0000ee`): Standard browser link color (used sparingly in content areas)

### Gradient System

- No prominent gradient usage — Framer relies on pure flat black surfaces with occasional blue-tinted glows for depth
- Subtle radial glow effects behind product screenshots using Framer Blue at very low opacity

## 3. Typography Rules

### Font Family

- **Display**: `GT Walsheim Framer Medium` / `GT Walsheim Medium` — custom geometric sans-serif, weight 500. Fallbacks: `GT Walsheim Framer Medium Placeholder`, system sans-serif
- **Body/UI**: `Inter Variable` / `Inter` — variable sans-serif with extensive OpenType features. Fallbacks: `Inter Placeholder`, `-apple-system`, `system-ui`
- **Accent**: `Mona Sans` — GitHub's open-source font, used for select elements at ultra-light weight (100)
- **Monospace**: `Azeret Mono` — companion mono for code and technical labels
- **Rounded**: `Open Runde` — small rounded companion font for micro-labels

### Hierarchy

| Role            | Font                      | Size   | Weight | Line Height | Letter Spacing | Notes                                        |
| --------------- | ------------------------- | ------ | ------ | ----------- | -------------- | -------------------------------------------- |
| Display Hero    | GT Walsheim Framer Medium | 110px  | 500    | 0.85        | -5.5px         | Extreme negative tracking, compressed impact |
| Section Display | GT Walsheim Medium        | 85px   | 500    | 0.95        | -4.25px        | OpenType: ss02, tnum                         |
| Section Heading | GT Walsheim Medium        | 62px   | 500    | 1.00        | -3.1px         | OpenType: ss02                               |
| Feature Heading | GT Walsheim Medium        | 32px   | 500    | 1.13        | -1px           | Tightest of the smaller headings             |
| Accent Display  | Mona Sans                 | 61.5px | 100    | 1.00        | -3.1px         | Ultra-light weight, ethereal                 |
| Card Title      | Inter Variable            | 24px   | 400    | 1.30        | -0.01px        | OpenType: cv01, cv05, cv09, cv11, ss03, ss07 |
| Feature Title   | Inter                     | 22px   | 700    | 1.20        | -0.8px         | OpenType: cv05                               |
| Sub-heading     | Inter                     | 20px   | 600    | 1.20        | -0.8px         | OpenType: cv01, cv09                         |
| Body Large      | Inter Variable            | 18px   | 400    | 1.30        | -0.01px        | OpenType: cv01, cv05, cv09, cv11, ss03, ss07 |
| Body            | Inter Variable            | 15px   | 400    | 1.30        | -0.01px        | OpenType: cv11                               |
| Nav/UI          | Inter Variable            | 15px   | 400    | 1.00        | -0.15px        | OpenType: cv06, cv11, dlig, ss03             |
| Body Readable   | Inter Framer Regular      | 14px   | 400    | 1.60        | normal         | Long-form body text                          |
| Caption         | Inter Variable            | 14px   | 400    | 1.40        | normal         | OpenType: cv01, cv06, cv09, cv11, ss03, ss07 |
| Label           | Inter                     | 13px   | 500    | 1.60        | normal         | OpenType: cv06, cv11, ss03                   |
| Small Caption   | Inter Variable            | 12px   | 400    | 1.40        | normal         | OpenType: cv01, cv06, cv09, cv11, ss03, ss07 |
| Micro Code      | Azeret Mono               | 10.4px | 400    | 1.60        | normal         | OpenType: cv06, cv11, ss03                   |
| Badge           | Open Runde                | 9px    | 600    | 1.11        | normal         | OpenType: cv01, cv09                         |
| Micro Uppercase | Inter Variable            | 7px    | 400    | 1.00        | 0.21px         | uppercase transform                          |

### Principles

- **Compression as personality**: GT Walsheim's extreme negative letter-spacing (-5.5px at 110px) is the defining typographic gesture — headlines feel spring-loaded, urgent, almost breathless
- **OpenType maximalism**: Inter is deployed with 6+ OpenType features simultaneously (`cv01`, `cv05`, `cv09`, `cv11`, `ss03`, `ss07`), creating a subtly custom feel even at body sizes
- **Weight restraint on display**: All GT Walsheim usage is weight 500 (medium) — never bold, never regular. This creates a confident-but-not-aggressive display tone
- **Ultra-tight line heights**: Display text at 0.85 line-height means letters nearly overlap vertically — intentional density that rewards reading at arm's length

## 4. Component Stylings

### Buttons

- **Frosted Pill**: `rgba(255, 255, 255, 0.1)` background, black text (`#000000`), pill shape (40px radius). The glass-effect button that lives on dark surfaces — translucent, ambient, subtle
- **Solid White Pill**: `rgb(255, 255, 255)` background, black text (`#000000`), full pill shape (100px radius), padding `10px 15px`. The primary CTA — clean, high-contrast on dark, unmissable
- **Ghost**: No visible background, white text, relies on text styling alone. Hover reveals subtle frosted background
- **Dual CTA pattern** _(new 2026)_: Two buttons side by side — "Start for free" (solid white) + "Start with AI" (frosted/ghost) — dual entry point pattern in the hero section
- **Transition**: Scale-based animations (matrix transform with 0.85 scale factor), opacity transitions for reveal effects

### Cards & Containers

- **Dark Surface Card**: Black or near-black (`#090909`) background, `rgba(0, 153, 255, 0.15) 0px 0px 0px 1px` blue ring shadow border, rounded corners (10px–15px radius)
- **Elevated Card**: Multi-layer shadow — `rgba(255, 255, 255, 0.1) 0px 0.5px 0px 0.5px` (subtle top highlight) + `rgba(0, 0, 0, 0.25) 0px 10px 30px` (deep ambient shadow)
- **Feature Tab Card** _(new 2026)_: Feature cards with tabbed navigation (AI / Design / CMS / Collaborate) — horizontal tabbed layout on black background with per-tab product screenshots
- **Product Screenshots**: Full-width or padded within dark containers, 8px–12px border-radius for software UI previews
- **Hover**: Subtle glow increase on Framer Blue ring shadow, or brightness shift on frosted surfaces

### Announcement Bar _(new 2026)_

- Sticky bar above the nav or within the hero with editorial text (e.g. "State of Sites '26 — Unlock the report now")
- Dark background, white text, Framer Blue for the bullet indicator (`•`)
- Pill shape or inline with no heavy borders
- Fully clickable as a link
- Used for thought leadership content, product launches, or major announcements

### Inputs & Forms

- Minimal form presence on the marketing site
- Input fields follow dark theme: dark background, subtle border, white text
- Focus state: Framer Blue (`#0099ff`) ring border, `1px solid #0099ff`
- Placeholder text in `rgba(255, 255, 255, 0.4)`

### Navigation

- **Dark floating nav bar**: Black background with frosted glass effect, white text links
- **Nav links**: Inter at 15px, weight 400, white text with subtle hover opacity change
- **CTA button**: Pill-shaped, white or frosted, positioned at right end of nav
- **Mobile**: Collapses to hamburger menu, maintains dark theme
- **Sticky behavior**: Nav remains fixed at top on scroll

### Screenshot Gallery (Hero Gallery)

- Masonry/scrolling grid of sites built in Framer
- Mix of aspect ratios: landscape, portrait, square — intentional visual variety
- Some with embedded video (mp4 on hover or autoplay)
- Rounded corners 8px–12px, subtle shadows on black
- No captions or overlaid text — the sites speak for themselves

### Image Treatment

- **Product screenshots as hero art**: Full-width embedded UI screenshots with rounded corners (8px–12px)
- **Dark-on-dark composition**: Screenshots placed on black backgrounds with subtle shadow for depth separation
- **16:9 and custom aspect ratios**: Product demos fill their containers
- **No decorative imagery**: All images are functional — showing the tool, the output, or the workflow

### Trust & Social Proof

- Customer logos and testimonials in muted gray on dark surfaces
- Minimal ornamentation — the product screenshots serve as the trust signal

## 5. Layout Principles

### Spacing System

- **Base unit**: 8px
- **Scale**: 1px, 2px, 3px, 4px, 5px, 6px, 8px, 10px, 12px, 15px, 20px, 30px, 35px
- **Section padding**: Large vertical spacing (80px–120px between sections)
- **Card padding**: 15px–30px internal padding
- **Component gaps**: 8px–20px between related elements

### Grid & Container

- **Max width**: ~1200px container, centered
- **Column patterns**: Full-width hero, 2-column feature sections, single-column product showcases
- **Asymmetric layouts**: Feature sections often pair text (40%) with screenshot (60%)

### Whitespace Philosophy

- **Breathe through darkness**: Generous vertical spacing between sections — the black background means whitespace manifests as void, creating dramatic pauses between content blocks
- **Dense within, spacious between**: Individual components are tightly composed (tight line-heights, compressed text) but float in generous surrounding space
- **Product-first density**: Screenshot areas are allowed to be dense and information-rich, contrasting with the sparse marketing text

### Border Radius Scale

- **1px**: Micro-elements, nearly squared precision edges
- **5px–7px**: Small UI elements, image thumbnails — subtly softened
- **8px**: Standard component radius — code blocks, buttons, interactive elements
- **10px–12px**: Cards, product screenshots — comfortably rounded
- **15px–20px**: Large containers, feature cards — generously rounded
- **30px–40px**: Navigation pills, pagination — noticeably rounded
- **100px**: Full pill shape — primary CTAs, tag elements

## 6. Depth & Elevation

| Level               | Treatment                                                                         | Use                                                                                       |
| ------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Level 0 (Flat)      | No shadow, pure black surface                                                     | Page background, empty areas                                                              |
| Level 1 (Ring)      | `rgba(0, 153, 255, 0.15) 0px 0px 0px 1px`                                         | Card borders, interactive element outlines — Framer Blue glow ring                        |
| Level 2 (Contained) | `rgb(9, 9, 9) 0px 0px 0px 2px`                                                    | Near-black ring for subtle containment on dark surfaces                                   |
| Level 3 (Floating)  | `rgba(255, 255, 255, 0.1) 0px 0.5px 0px 0.5px, rgba(0, 0, 0, 0.25) 0px 10px 30px` | Elevated cards, floating elements — subtle white top-edge highlight + deep ambient shadow |

### Shadow Philosophy

Framer's elevation system is inverted from traditional light-theme designs. Instead of darker shadows on light backgrounds, Framer uses:

- **Blue-tinted ring shadows** at very low opacity (0.15) for containment — a signature move that subtly brands every bordered element
- **White edge highlights** (0.5px) on the top edge of elevated elements — simulating light hitting the top surface
- **Deep ambient shadows** for true floating elements — `rgba(0, 0, 0, 0.25)` at large spread (30px)

### Decorative Depth

- **Blue glow auras**: Subtle Framer Blue (`#0099ff`) radial gradients behind key interactive areas
- **No background blur/glassmorphism**: Despite the frosted button effect, there's no heavy glass blur usage — the translucency is achieved through simple rgba opacity

## 7. Do's and Don'ts

### Do

- Use pure black (`#000000`) as the primary background — not dark gray, not charcoal
- Apply extreme negative letter-spacing on GT Walsheim display text (-3px to -5.5px)
- Keep all buttons pill-shaped (40px+ radius) — never use squared or slightly-rounded buttons
- Use Framer Blue (`#0099ff`) exclusively for interactive accents — links, borders, focus states
- Deploy `rgba(255, 255, 255, 0.1)` for frosted glass surfaces on dark backgrounds
- Maintain GT Walsheim at weight 500 only — the medium weight IS the brand
- Use extensive OpenType features on Inter text (cv01, cv05, cv09, cv11, ss03, ss07)
- Let product screenshots be the visual centerpiece — the tool markets itself
- Apply blue ring shadows (`rgba(0, 153, 255, 0.15) 0px 0px 0px 1px`) for card containment
- **Use the dual CTA pattern** in hero sections: one solid CTA + one AI/secondary CTA
- **Include an announcement bar** for editorial content, thought leadership, or product launches

### Don't

- Use warm dark backgrounds (no `#1a1a1a`, `#2d2d2d`, or brownish blacks)
- Apply bold (700+) weight to GT Walsheim display text — medium 500 only
- Introduce additional accent colors beyond Framer Blue — this is a one-accent-color system
- Use large border-radius on non-interactive elements (cards use 10px–15px, only buttons get 40px+)
- Add decorative imagery, illustrations, or icons — the product IS the illustration
- Use positive letter-spacing on headlines — everything is compressed, negative tracking
- Create heavy drop shadows — depth is communicated through subtle rings and minimal ambients
- Place light/white backgrounds behind content sections — the void is sacred
- Use serif or display-weight fonts — the system is geometric sans-serif only
- **Position Framer solely as a design tool** — current language frames it as a "site builder" oriented around outcomes

## 8. Responsive Behavior

### Breakpoints

| Name    | Width        | Key Changes                                                                               |
| ------- | ------------ | ----------------------------------------------------------------------------------------- |
| Mobile  | <809px       | Single column, stacked feature sections, reduced hero text (62px→40px), hamburger nav     |
| Tablet  | 809px–1199px | 2-column features begin, nav links partially visible, screenshots scale down              |
| Desktop | >1199px      | Full layout, expanded nav with all links + CTA, 110px display hero, side-by-side features |

### Touch Targets

- Pill buttons: minimum 40px height with 10px vertical padding — exceeds 44px WCAG minimum
- Nav links: 15px text with generous padding for touch accessibility
- Mobile CTA buttons: Full-width pills on mobile for easy thumb reach

### Collapsing Strategy

- **Navigation**: Full horizontal nav → hamburger menu at mobile breakpoint
- **Hero text**: 110px display → 85px → 62px → ~40px across breakpoints, maintaining extreme negative tracking proportionally
- **Feature sections**: Side-by-side (text + screenshot) → stacked vertically on mobile
- **Product screenshots**: Scale responsively within containers, maintaining aspect ratios
- **Section spacing**: Reduces proportionally — 120px desktop → 60px mobile

### Image Behavior

- Product screenshots are responsive, scaling within their container boundaries
- No art direction changes — same crops across breakpoints
- Dark background ensures screenshots maintain visual impact at any size
- Screenshots lazy-load as user scrolls into view

## 9. Product Narrative & Content _(Updated 2026)_

### Current Positioning

Framer no longer communicates primarily as a "design tool" but as **"the site builder trusted by leading startups and Fortune 500 companies."** The language is outcome-oriented: "Build better sites, faster" — not craft or expression.

### Primary Features (hierarchy on the home page)

1. **AI** — Generate layouts and advanced components in seconds; "skip the blank canvas and start designing with confidence"
2. **Design** — Craft responsive layouts, effects, interactions, and animations
3. **CMS** — Built-in CMS to manage and update content without touching code
4. **Collaborate** — Collaborative editing on canvas and directly on the page, handoff-free

### New Feature: AI (Wireframer)

- Dedicated section for AI-powered page generation
- Conversational chat UI with user prompt + generated pages as output
- Generated page screenshots displayed as selectable cards
- Language: "Generate site layouts and advanced components in seconds with AI, so you can skip the blank canvas"

### Thought Leadership

- **"State of Sites '26"** as a flagship editorial piece — positions Framer as an authority in the site building space
- Announcement bar at the top of the page amplifies it as a primary content entry point

## 11. Styling Conventions

### Use Classes, Not Inline Styles

Always use CSS classes with Tailwind's `@apply` directive instead of inline styles or importing `.css` files directly in Vue single-file components.

**Correct approach:**
```vue
<script setup lang="ts">
import './ComponentName.css'
</script>

<template>
  <div class="component-name">
    <!-- content -->
  </div>
</template>
```

```css
/* ComponentName.css */
@reference '../../../../assets/styles/main.css';

.component-name {
  @apply space-y-4 bg-black rounded-card p-6;
}

.component-name__title {
  @apply text-white text-lg font-medium;
}
```

**Why:**
- Classes provide a single source of truth for styling
- `@apply` enables Tailwind utilities while keeping styles in a separate, organized file
- Makes it easier to maintain and update styles without touching the template
- Follows the pattern used in `CreateQuoteDetails.vue` and `CreateQuoteDetails.css`

### Component CSS Structure

- One `.css` file per component, co-located with the `.vue` file
- Use BEM-like naming: `.{component-name}__{element}`
- Reference main.css at the top with `@reference` directive
- Keep styles minimal — prefer Tailwind utilities in the CSS file

### Quick Color Reference

- Primary Background: Void Black (`#000000`)
- Primary Text: Pure White (`#ffffff`)
- Accent/CTA: Framer Blue (`#0099ff`)
- Secondary Text: Muted Silver (`#a6a6a6`)
- Frosted Surface: Translucent White (`rgba(255, 255, 255, 0.1)`)
- Elevation Ring: Blue Glow (`rgba(0, 153, 255, 0.15)`)

### Example Component Prompts

- "Create a hero section on pure black background with an 85px GT Walsheim heading 'Build better sites, faster' in white, letter-spacing -4.25px, line-height 0.95, subtitle in Inter 18px muted silver, and two pill CTAs side by side: solid white ('Start for free') and frosted glass ('Start with AI')"
- "Design a feature card on black background with a 1px Framer Blue ring shadow border (rgba(0,153,255,0.15)), 12px border-radius, white heading in Inter at 22px weight 700, and muted silver (a6a6a6) body text"
- "Build a navigation bar with black background, white Inter text links at 15px, and a frosted pill button (rgba(255,255,255,0.1) background, 40px radius) as the CTA"
- "Create an announcement bar on black with text 'State of Sites '26 — Unlock the report now' in Inter 13px, a Framer Blue bullet indicator, full-width and fully clickable"
- "Design a feature tab section with 4 tabs (AI, Design, CMS, Collaborate) on black — active tab in white text, inactive in muted silver — with a product screenshot as the content for each tab"
- "Create a masonry screenshot gallery of sites built in Framer — mix of portrait and landscape, border-radius 10px, on pure black, no captions or overlaid text"
- "Design a pricing card using pure black surface, Framer Blue (#0099ff) accent for the selected plan border, white text hierarchy (24px Inter bold heading, 14px regular body), and a solid white pill CTA button"

### Iteration Guide

When refining existing screens generated with this design system:

1. Verify the dual CTA pattern ("Start for free" / "Start with AI") is present in primary hero sections
2. Always verify letter-spacing on GT Walsheim headings — the extreme negative tracking is non-negotiable
3. Check that Framer Blue appears ONLY on interactive elements — never as decorative background or text color for non-links
4. Ensure all buttons are pill-shaped — any squared corner immediately breaks the Framer aesthetic
5. Review that copy language is outcome-oriented ("build faster", "go live") — not just "design"
6. AI features should always be listed first in any feature hierarchy
7. Test frosted glass surfaces by checking they have exactly `rgba(255, 255, 255, 0.1)` — too opaque looks like a bug, too transparent disappears
