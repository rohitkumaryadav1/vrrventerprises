# VRRV Enterprises — Design System

## Design direction

**A royal atelier: elegant, sculptural, and quietly confident.**

Treat the mannequins as the centrepiece of a premium showroom. Use warm ivory, deep aubergine, aged gold, editorial typography, and carefully lit product imagery. The shopping experience should remain clear and efficient, even when the presentation feels luxurious.

This document defines the intended visual language for the storefront, enquiry journey, admin dashboard, and 3D showroom. It accompanies [UI/UX Flow](UI-UX-FLOW.md) and [Technology Stack](techstack.md).

## Design principles

1. **Let the product lead.** Give silhouettes, materials, and finishes generous visual space.
2. **Express luxury through restraint.** Use strong proportions, considered typography, and a limited palette.
3. **Make actions unmistakable.** Browsing, selecting options, and requesting a quotation must be easy to understand.
4. **Keep one visual identity.** Share the same colour, type, spacing, and interaction rules across every page.
5. **Make elegance accessible.** Maintain readable contrast, visible focus, comfortable controls, and reduced-motion alternatives.

## Colour harmony

Use a restrained analogous family of plum and aubergine, supported by warm ivory neutrals and a muted gold accent. The purple family conveys the royal character; gold provides a warm complementary counterpoint. Gold should highlight selected details rather than dominate the interface.

Suggested distribution across a typical page: approximately **70% warm neutrals, 25% aubergine and ink, and 5% gold accents**. These are composition guidelines, not strict area measurements.

### Core palette

| Token | Colour | Hex | Role |
| --- | --- | --- | --- |
| `canvas` | Porcelain ivory | `#F7F3EC` | Main page background |
| `surface` | Warm white | `#FFFDFA` | Cards, menus, forms, and dialogs |
| `surface-muted` | Soft limestone | `#EDE6DC` | Alternate sections and product-image backgrounds |
| `royal` | Deep aubergine | `#321B35` | Primary actions, navigation emphasis, and dark sections |
| `royal-hover` | Plum | `#49284D` | Hover state for primary actions |
| `royal-soft` | Pale mauve | `#EFE6EF` | Selected filter backgrounds and subtle brand emphasis |
| `gold` | Aged gold | `#B6975A` | Decorative lines, small accents, and showroom materials |
| `gold-ink` | Antique bronze | `#735422` | Gold-toned text on light backgrounds |
| `ink` | Obsidian | `#241F24` | Main text |
| `ink-muted` | Warm slate | `#665E65` | Supporting text |
| `border` | Warm stone | `#D8CFC5` | Decorative dividers and low-emphasis boundaries |
| `control-border` | Stone grey | `#867A85` | Visible input and control boundaries |

### Semantic palette

| State | Foreground | Background | Use |
| --- | --- | --- | --- |
| Success | `#245A43` | `#EAF3EC` | Item added or admin save succeeded |
| Warning | `#78520E` | `#FFF3D6` | Availability requires attention |
| Error | `#A12E36` | `#FBEDEF` | Validation or failed actions |
| Information | `#355774` | `#EDF2F7` | Helpful guidance and status information |

Pair semantic colours with an icon and text. Never communicate availability, errors, or selections through colour alone.

### Approved colour pairings

- Body copy: `ink` on `canvas` or `surface`.
- Supporting copy: `ink-muted` on light surfaces.
- Primary button: `surface` text on `royal`; hover changes the background to `royal-hover`.
- Dark editorial section: `canvas` text on `royal`.
- Bronze label: `gold-ink` on `canvas` or `surface`.
- Selected chip: `royal` text on `royal-soft`, with a visible selected indicator.
- Focus on light surfaces: a `royal` outline separated from the control by a light gap.
- Focus on dark surfaces: an ivory outline with a dark gap.

Reserve `gold` for decoration unless contrast is checked for its exact use. Do not use white text on the gold background or light gold for small text on ivory. Low-emphasis borders are not sufficient as the only boundary for interactive inputs.

Verify implemented combinations against WCAG AA: at least 4.5:1 for normal text, 3:1 for large text, and 3:1 for essential control boundaries and indicators against adjacent colours.

## Typography

### Font pairing

- **Display:** Cormorant Garamond, medium or semibold, for editorial headings and selected section titles.
- **Interface and reading:** Manrope, regular through bold, for body text, product information, navigation, buttons, and forms.
- **Fallbacks:** Georgia for display; system sans-serif for interface text.

Self-host licensed WOFF2 files, retain the required licence files, use `font-display: swap`, and load only the weights and character sets used. Preload only critical font files.

### Type scale

| Role | Desktop | Mobile | Notes |
| --- | --- | --- | --- |
| Hero heading | 64–80 px | 40–48 px | Display face; line height around 1.05–1.15 |
| Page heading | 44–56 px | 32–40 px | Display face; short, clear wording |
| Section heading | 32–40 px | 28–32 px | Display face |
| Product title | 24–32 px | 24–28 px | Interface face for clarity |
| Card title | 16–18 px | 16–18 px | Interface semibold |
| Body | 16–18 px | 16 px | Line height 1.5–1.7 |
| Label and metadata | 13–14 px | 13–14 px | Use sufficient contrast |

Use fluid sizes between breakpoints. Keep body text around 60–70 characters per line. Use uppercase and modest tracking only for short eyebrow labels. Avoid thin serif text for specifications, prices, and controls.

## Layout structure

### Shared page shell

```text
Optional factual business announcement
Main header: logo / search / enquiry list
Navigation: products / categories / showroom / about / contact
Breadcrumbs where applicable
Main page content
Relevant contact or quotation section
Footer
```

An announcement bar is optional. Use it for useful verified information, not invented urgency or repeated advertising.

### Grid and spacing

- Maximum content width: 1280 px; selected editorial sections may extend to 1440 px.
- Page gutters: 20 px on phones, 32 px on tablets, 48–64 px on large screens.
- Use a 12-column desktop grid and a simple 4-column mobile grid.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 80, 96 px.
- Section spacing: 64–96 px on desktop, 40–56 px on mobile.
- Catalogue grid: two columns on ordinary phones, three on medium screens, four on wide screens with enough card width. Fall back to one column on very narrow screens.
- Product details: approximately 58% gallery / 42% information on desktop; stacked on mobile.
- Breakpoint starting points: 640, 768, 1024, and 1280 px. Adjust according to content rather than device labels.

### Shape and depth

- Buttons and fields: 8 px radius.
- Product cards and panels: 12 px radius.
- Large media panels and dialogs: 16 px radius.
- Pills: reserve for compact filters, category labels, and statuses.
- Use fine borders and generous spacing as the main structure.
- Use soft shadows for floating menus and dialogs; keep catalogue cards mostly flat.
- Avoid excessive rounded containers, glossy gold gradients, and ornamental frames around every element.

## Component language

### Header and navigation

Use an ivory surface with a thin warm-stone divider. The wordmark is aubergine. Search is a visible, comfortably sized field. The enquiry icon has a text label on desktop and an accessible label on mobile, with a count badge when populated.

Use a thin bronze underline or aubergine text treatment for the active navigation item. Menus use warm-white surfaces, clear grouping, and modest shadows. Keep the header compact so products remain visible.

### Buttons

| Variant | Appearance | Use |
| --- | --- | --- |
| Primary | Aubergine fill, warm-white text | Browse products, Add to enquiry, Continue to WhatsApp |
| Secondary | Transparent or warm-white fill, aubergine outline and text | View in 3D, View enquiry, Reset view |
| Text | Underlined or clearly styled aubergine text | Continue browsing, supporting navigation |
| Destructive | Error-coloured treatment with explicit wording | Remove or archive where appropriate |

Minimum standard button height: 44 px; main mobile actions: 48–52 px. Use consistent padding and icon placement. Provide hover, pressed, disabled, loading, and focus states. Loading must preserve the button's width and readable status.

Do not make every action gold. Keep the main WhatsApp action consistent with the primary brand button; a WhatsApp icon and label communicate the destination.

### Product cards

- Soft limestone image stage with a consistent 4:5 aspect ratio.
- Full mannequin visible with consistent framing and margins.
- Warm-white information area, product name, model code, and one or two useful attributes.
- Small outlined 3D badge only when a model is available.
- Approved price or Request quote label, according to actual product data.
- Subtle border change on hover; avoid large zooms or dramatic movement.
- One clear link to product details; any additional buttons must be separate accessible controls.

### Filters and forms

Use warm-white fields, visible stone-grey borders, persistent labels, and aubergine focus treatment. Selected filters use pale mauve and a checkmark. Keep Reset and Apply easy to locate in the mobile filter sheet.

Show help text and errors beside the relevant input. Preserve entered values after errors. Use text labels for finishes alongside colour swatches, including a visible outline for white finishes.

### Enquiry list

Use a clean item list with thumbnails, selected options, quantity controls, and clear removal actions. On desktop, place the enquiry summary alongside the list; on mobile, place it below the products with an accessible primary action.

Present the message preview in a readable panel with line breaks. Show item and quantity counts. Do not display a payable total unless the business later implements confirmed pricing and ordering.

### Dialogs, sheets, and feedback

- Warm-white backgrounds, aubergine headings, and gentle backdrop dimming.
- Desktop dialogs are centred; mobile filters and secondary controls may use bottom sheets.
- Keep close controls visible, trap focus appropriately, and return focus to the opener.
- Success feedback is brief and specific: “Added to enquiry” with a View enquiry action.
- Errors explain the next action without blaming the customer.

## Page art direction

| Page | Visual structure |
| --- | --- |
| Home | Spacious editorial hero, strong mannequin imagery, category tiles, featured products, restrained dark showroom preview, and business information |
| Catalogue | Light background, compact heading, visible search/filter tools, consistent cards, and minimal decoration |
| Category | Short editorial introduction followed quickly by the product grid |
| Product | Large neutral gallery, clear product information, grouped options, and a strong enquiry action |
| Enquiry | Quiet light surfaces, precise item rows, readable message preview, and one clear handoff action |
| Showroom | Immersive dark scene with restrained controls and a clear route back to ordinary browsing |
| About | Editorial typography, real business photography, and generous reading space |
| Contact | Clear contact details, simple hierarchy, and verified channels |
| Admin | Compact sans-serif interface, consistent tokens, clear tables and forms, and minimal decorative styling |

### Home composition

Use a split hero on desktop: concise headline and actions on one side, a large sculptural product image on the other. Stack text and image on mobile. Use one primary action, Browse products, and an optional secondary Explore showroom action when the showroom exists.

Alternate light sections through subtle surface changes rather than enclosing every section in a card. Use a deep-aubergine section sparingly to introduce the showroom or an important business story.

## Photography and 3D art direction

### Product photography

- Use approved, high-resolution photographs with accurate material colours.
- Keep mannequin scale, camera height, background, and crop consistent across catalogue images.
- Prefer warm-neutral backgrounds and soft directional lighting.
- Preserve complete product silhouettes in catalogue thumbnails.
- Include useful front, side, back, and detail views when available.
- Keep text and promotional graphics outside product images.

### 3D showroom

- Environment: warm ivory walls, charcoal floor, and restrained brushed-brass details.
- Plinths: simple circular or softly geometric forms with ample separation.
- Lighting: soft key light, gentle fill, and a controlled rim light to reveal contours.
- Materials: believable matte, gloss, and metallic responses according to the actual product.
- Camera: a composed starting view that shows the full mannequin; rotation and zoom remain customer-controlled.
- UI: place names, codes, and actions in readable HTML panels rather than small text inside the scene.
- Keep colour-changing options faithful to supported model materials; do not imply an unavailable finish.

Use aubergine in the surrounding interface, selected accents, or background composition. Avoid strong purple light on the mannequin because it can misrepresent its finish. Avoid expensive bloom, reflections, or real-time shadows unless they improve the experience within the performance budget.

### Photo-to-3D continuity

Use a matching preview image and model camera angle to make the transition feel intentional. Reserve the viewer's dimensions before loading. Keep product specifications and enquiry controls usable while the model loads or fails.

## Motion

- Standard hover and colour transitions: approximately 120–180 ms.
- Menus, sheets, and small state changes: approximately 180–240 ms.
- User-triggered showroom camera transitions: approximately 400–650 ms, tuned on real devices.
- Prefer opacity and transform animations; avoid layout shifts.
- No scroll hijacking, compulsory intro animation, automatic camera tours, or decorative motion that blocks shopping.
- Honour `prefers-reduced-motion` with instant or subdued transitions and a static showroom alternative.
- Pause 3D rendering when hidden and use on-demand rendering where practical.

## Initial CSS tokens

These tokens are a starting specification for implementation, not application code already installed in the project.

```css
:root {
  color-scheme: light;

  --color-canvas: #f7f3ec;
  --color-surface: #fffdfa;
  --color-surface-muted: #ede6dc;
  --color-royal: #321b35;
  --color-royal-hover: #49284d;
  --color-royal-soft: #efe6ef;
  --color-gold: #b6975a;
  --color-gold-ink: #735422;
  --color-ink: #241f24;
  --color-ink-muted: #665e65;
  --color-border: #d8cfc5;
  --color-control-border: #867a85;

  --font-display: "Cormorant Garamond", Georgia, serif;
  --font-body: "Manrope", system-ui, sans-serif;

  --radius-control: 0.5rem;
  --radius-card: 0.75rem;
  --radius-panel: 1rem;
  --content-width: 80rem;

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;
  --space-24: 6rem;

  --shadow-floating: 0 12px 36px rgb(36 31 36 / 10%);
}
```

Map these roles into Tailwind and shadcn/ui theme variables during implementation. Use semantic names such as background, foreground, primary, muted, border, and ring so components inherit the same palette.

## Design handoff structure

When creating screen designs, organise the design source into:

1. **Foundations:** palette, typography, spacing, grid, icons, and motion.
2. **Components:** navigation, buttons, fields, filters, cards, selectors, feedback, dialogs, and enquiry rows.
3. **Storefront screens:** desktop and mobile variants of each customer page.
4. **3D experience:** preview, loading, active viewer, full screen, and fallback states.
5. **Admin screens:** sign-in, products, editor, categories, and settings.
6. **Interaction states:** focus, hover, selected, disabled, loading, empty, success, and error.

## Review checklist

- The page feels consistent with the ivory, aubergine, and aged-gold identity.
- Gold remains a restrained accent and does not reduce text readability.
- Primary actions are visually obvious and use consistent styling.
- Product photography and 3D materials represent the actual products accurately.
- Layouts work at narrow mobile widths and with enlarged text.
- Keyboard focus, control boundaries, and text contrast meet the intended accessibility standard.
- Fonts, images, and 3D loading do not cause distracting layout shifts.
- Customers can complete an enquiry without entering the 3D showroom.
- Admin screens prioritise clear editing and reliable feedback while retaining the brand palette.
