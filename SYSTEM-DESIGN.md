# VRRV Enterprises website · System design

## What we’re building

A buyer can walk through a virtual showroom, find a mannequin or dress form by model, and ask VRRV for a quotation on WhatsApp. The buyer chooses one product, selects any available options and enters a quantity. VRRV confirms pricing, availability and delivery in the conversation. The site needs no checkout, payment gateway, account, cart or order database.

Use the supplied line on the homepage and in the page description.

> Mannequins, dress forms and display solutions that give your collection the presence it deserves.

## Pages and navigation

| Route | What the visitor sees | Main action |
| --- | --- | --- |
| `/` | VRRV wordmark, short introduction, featured showroom and links to collections | Explore showroom or browse all products |
| `/products/` | Search by model, name or keyword such as “dummy”, with category and finish filters | Open a product |
| `/collections/[slug]/` | A shareable collection with a short introduction and product grid | Compare models |
| `/products/[slug]/` | Photos, model code, dimensions, material, finish, pose, base and available options | Enquire on WhatsApp |
| `/about/` | Client-approved company story, capabilities and workshop photos | Browse products |
| `/contact/` | Verified WhatsApp, phone, email, address and directions | Contact VRRV |

Header links lead to Showroom, Products, About and Contact. Keep a visible search shortcut and a Showroom / Grid switch on the homepage. On mobile, put the product enquiry button within thumb reach and keep it visible while scrolling through photos.

## Showroom experience

Use the curved perspective and pools of light from the [reference gallery](https://shutabug.com/) and supplied screenshot. Give VRRV its own identity with warm ivory walls, a charcoal floor, brushed brass labels and freestanding mannequins on low circular plinths. Each label shows the model name and code. A focused product gets a clear **View details** button.

Start with six featured models. Build the room with CSS perspective, gradients and positioned transparent product photos. Arrange the plinths along an arc and animate their positions when the visitor moves between models. This works with a photo catalogue and keeps the first release small.

Support arrows, keyboard navigation and swipe. Keep movement visitor-controlled. Use a simple horizontal product strip on small screens and for reduced motion. Render the grid as ordinary HTML links so browsing still works without JavaScript. Load the first product immediately and defer distant images.

If the client later supplies accurate 3D models, test a rotatable viewer on one product page before extending it to the showroom.

## Architecture

```mermaid
flowchart LR
    A[Client photos and specifications] --> B[GitHub catalogue and images]
    B --> C[GitHub Actions validation and Astro build]
    C --> D[Static hosting and CDN]
    D --> E[Showroom and searchable catalogue]
    E --> F[Product page and quantity]
    F --> G[WhatsApp draft]
    G --> H[Buyer sends message to VRRV]
```

| Layer | Choice | Reason |
| --- | --- | --- |
| Pages | Astro, TypeScript and CSS | Generate fast, indexable pages from one catalogue |
| Interactive controls | Small TypeScript modules | Handle showroom movement, filters and enquiry options in the browser |
| Content | Astro content collections with schema validation | Both developers can review product changes in GitHub |
| Images | Astro image pipeline | Produce responsive WebP sizes and retain transparency for showroom cutouts |
| Hosting | Cloudflare Pages connected to GitHub | Preview pull requests and publish the main branch after checks |
| Enquiries | WhatsApp click-to-chat | Open the buyer’s app or WhatsApp Web with a prepared message |

Use a static build with `npm run build` and publish `dist/`. Keep the existing domain pointed at its current site until the client approves the preview. Confirm domain access and preserve email DNS records during the switch.

## Catalogue contract

Use one file per model in `src/content/products/`. Use its filename as the stable URL slug. Store optimised photos in `src/assets/products/<slug>/` and company details in `src/config/business.ts`. Keep category labels and display order in a shared collection file.

Example fixture for development only. Replace it with approved data before launch.

```yaml
sku: DEMO-01
name: Standing female mannequin
category: female-mannequins
finishes: [Matte white, Gloss black]
heightCm: 175
images:
  - file: front.webp
    alt: Full-length standing mannequin viewed from the front
showroomImage: cutout.webp
featuredOrder: 1
published: false
```

Require a unique SKU, name, valid category and at least one labelled photo. Keep dimensions, material, base, pose and finish optional. Hide missing specifications. Use the same published records for showroom, grid, search and product pages. Exclude drafts from generated pages and search data. Use a stable SKU for buyer enquiries even if the product name changes.

Start with Female, Male and Kids Mannequins, Dress Forms, Torsos & Busts, and Display Solutions. Add sports, photography, sizing or jewellery displays where the client’s catalogue supports them. An older VRRV page mentions these ranges. [Historical product reference](https://vimalvrrventerprises.wordpress.com/)

## WhatsApp handoff

1. Default quantity to one and accept positive whole numbers. Show finish or size selectors only when the product has options.
2. Build the message from the selected model, options, quantity and canonical product URL. Offer an optional delivery city.
3. Open the link on a direct tap. The buyer reviews and sends the draft. Show a copy-message option and the verified contact number for browsers where WhatsApp fails to open.

```ts
const link = 'https://wa.me/' + whatsappDigits + '?text=' + encodeURIComponent(message)
```

Store the approved WhatsApp number once with country code and digits only. Block production builds with a missing number or demo products. Use this sample message for testing.

> Hi VRRV Enterprises, please share the price, availability and delivery time for the Standing female mannequin (DEMO-01), matte white, quantity 4, for Delhi.
> https://vrrventerprises.in/products/standing-female-mannequin/

Keep selections in the browser. If tracking is added, record only the product code and enquiry click. A click cannot confirm a sent message.

## Two-person GitHub plan

Use one repository, a protected `main` branch and short feature branches. Open a pull request for each task and have the other developer review the preview. Commit the lockfile and use the same Node version. Run `npm ci`, `npm run check` and `npm run build` in GitHub Actions.

| Milestone | Developer A | Developer B | Shared acceptance check |
| --- | --- | --- | --- |
| 1. First working path | Header, grid and product layout | Catalogue schema, sample records and WhatsApp link | Select a sample model and inspect the correct draft on a phone |
| 2. Browsing | Showroom, responsive layout and keyboard controls | Search, filters and collection routes | Both views open the same model and preserve the buyer’s place on return |
| 3. Client content | Prepare photos, cutouts and company pages | Import approved records, add metadata, sitemap and deployment checks | Client reviews every product and contact detail on the preview |
| 4. Release | Test mobile layout, image loading and accessibility | Test WhatsApp on Android, iPhone and desktop, including special characters and quantity changes | Confirm the recipient with VRRV, publish and retest a live product link |

## Content needed before launch

Use the client’s email and [main website](https://vrrventerprises.in/) as primary sources. Cross-check [Justdial](https://www.justdial.com/Delhi/Vrrv-Enterprises-Bhogal/011PXX11-XX11-131031103708-B6U5_BZDET) and [IndiaMART](https://www.indiamart.com/company/5858741/) for discrepancies. These three pages were inaccessible during planning and the email catalogue was unavailable. Confirm the exact business name, address, WhatsApp recipient, product codes, specifications, image rights and featured models with the client before publishing.
