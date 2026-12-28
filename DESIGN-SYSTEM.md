# VRRV Enterprises — Design System

## Active direction

Bold, monochrome fashion retail, informed by the supplied reference screenshot. This replaces the earlier ivory, aubergine, gold, and serif direction.

Use oversized condensed uppercase headings, large rectangular image areas, confident black typography, and open white space. Retain the mannequin catalogue, 3D viewing, and quotation journey described in [UI/UX Flow](UI-UX-FLOW.md).

## Colour palette

| Role | Value | Usage |
| --- | --- | --- |
| Background | `#FFFFFF` | Main page and product information |
| Primary | `#080808` | Headings, buttons, and navigation |
| Secondary text | `#606060` | Descriptions and supporting information |
| Image stage | `#F0F0F0` | Product photos and static skeleton cards |
| Divider | `#DEDEDE` | Low-emphasis separators |
| Dark surface | `#191919` | 3D showroom preview |

No gold accents, ornamental borders, or purple surfaces. Use semantic success/error colours only for functional feedback, alongside explicit text. Verify contrast for final text, controls, and focus indicators.

## Soft grey theme

Provide a header toggle between the default white theme and an optional soft charcoal-grey theme. Remember the choice locally; default to light until the customer chooses otherwise.

| Role | Grey theme |
| --- | --- |
| Page background | `#343638` |
| Surface | `#3E4042` |
| Media placeholder | `#484B4D` |
| Main text | `#F4F4F1` |
| Supporting text | `#C4C5C6` |
| Borders | `#737678` |
| Primary action | Pale grey with charcoal text |

Keep this theme visibly grey rather than near-black. Apply it to cards, forms, dialogs, footer, and enquiry feedback. The toggle is icon-only: a moon offers soft grey mode and a sun offers light mode. Keep a 44 × 44 px target, an accessible action label, a tooltip, pressed state, and visible keyboard focus.

## Typography

- Display: Anton, with Impact or a condensed sans-serif fallback.
- Body and interface: Manrope, with a system sans-serif fallback.
- Headings: uppercase, tightly composed, strong scale, regular display weight.
- Product names: uppercase, bold interface type, approximately 12–16 px.
- Body: readable sans-serif, approximately 14–16 px in the final application.
- Hero: approximately 60–88 px; section headings: approximately 34–50 px, responsive to available space.
- Self-host licensed font files in production and retain licences. The HTML concept currently uses Google Fonts with local fallbacks.

## Layout

- Wide content container, up to 1600 px.
- Desktop page gutters approximately 44 px; mobile gutters approximately 18 px.
- Product grids: four columns on desktop, two on ordinary mobile widths, one where necessary for readability.
- Product media uses a consistent tall rectangular crop, approximately 4:5.2.
- Keep generous vertical spacing between sections.
- Use square corners for product cards, image placeholders, fields, and primary controls.
- A pill button may be used sparingly for a large editorial call to action.

## Product cards

1. Large uninterrupted light-grey media area.
2. Bold uppercase model name below the image.
3. Small finish or model description.
4. Request quote label on the left, ADD + action on the right.

Do not invent prices. ADD + adds to the enquiry list. Product photos should share framing and backgrounds; no live 3D canvases in catalogue cards. Use plain grey skeleton cards while assets are missing. These are static design placeholders, not indefinite loading animations.

## Navigation and buttons

- Compact wordmark, prominent search, and enquiry count.
- Uppercase navigation with clear spacing.
- Black primary buttons with white uppercase labels.
- White or transparent secondary buttons with black borders.
- Visible keyboard focus and a minimum 44 px target for ordinary controls.
- Minimal decoration; use contrast and spacing to establish hierarchy.

## Homepage structure

1. Narrow black announcement strip with short factual or brand copy.
2. Header with search and enquiry list.
3. Main navigation.
4. Bold campaign hero and large rectangular visual placeholder.
5. Brief service information strip.
6. SHOP BY CATEGORY tiles.
7. JUST FOR YOUR DISPLAY product grid and filters.
8. Dark 3D showroom preview.
9. Brief explanation of the quotation journey.
10. Functional footer and contact information.

## 3D experience

Use a dark neutral stage and simple monochrome controls. Load models only when requested. Let the mannequin materials retain accurate colours rather than applying stylised coloured lighting. Keep an ordinary photo alternative, reset controls, clear loading/error states, and a route back to the product catalogue.

## Interaction and accessibility

- Fast, subtle hover feedback; no compulsory intros or scroll hijacking.
- Respect reduced motion and preserve layout while assets load.
- Label every control, show focus, and preserve entered information after errors.
- Announce enquiry additions without taking focus away from browsing.
- Opening WhatsApp must not imply a message was sent.
- Keep contact details, photography, and product specifications factual and approved.

## Preview

Open [preview/index.html](preview/index.html) directly in a browser. Search, category filters, enquiry additions/removals, and quotation-message preview are interactive. Skeleton assets are intentional. The concept does not send enquiries or provide live 3D rendering.

## Contrast verification

The preview uses a neutral greyscale palette across both themes. Checked specified colour pairs with the WCAG relative-luminance calculation; these are token-level checks, not a complete browser accessibility audit.

| Pair | Contrast |
| --- | --- |
| Light main text / white | 20.03:1 |
| Light supporting text / white | 6.29:1 |
| Light placeholder label / media surface | 4.89:1 |
| Grey main text / page | 11.01:1 |
| Grey supporting text / media surface | 5.09:1 |
| Grey placeholder label / media surface | 5.79:1 |
| Grey supporting text / dialog | 6.02:1 |
| Showroom heading / dark stage | 18.17:1 |
| Light control border / search surface | 4.13:1 |
| Grey control border / search surface | 3.86:1 |

Normal text targets at least 4.5:1. Essential control boundaries target at least 3:1. Decorative skeleton shapes and dividers may remain subtle. Light controls use `#767676` borders; grey controls use `#A0A3A5`. Placeholder text uses `#686868` in light mode and `#D0D2D3` in grey mode. Showroom headings use an explicit light foreground in both themes.
