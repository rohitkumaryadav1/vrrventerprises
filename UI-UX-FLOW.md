# VRRV Enterprises — UI/UX Flow

## Product direction

Build a premium mannequin catalogue with familiar online-store navigation: categories, search, filters, product details, and a shared enquiry list. Customers request pricing and availability through WhatsApp. The initial release has no online payment or customer account requirement.

Assume VRRV is the only seller. Showroom browsing and standard product browsing use the same products and lead to the same product pages.

## Customer journey

```mermaid
flowchart TD
    Home[Home] --> Catalogue[Browse products]
    Home --> Showroom[3D showroom]
    Home --> Category[Category page]
    Search[Search] --> Catalogue
    Category --> Product[Product details]
    Catalogue --> Product
    Showroom --> Product
    Product --> Viewer[View mannequin in 3D]
    Viewer --> Product
    Product --> Options[Choose options and quantity]
    Options --> List[Enquiry list]
    List --> Review[Review quotation message]
    Review --> WhatsApp[Open WhatsApp]
    WhatsApp --> Send[Customer reviews and sends message]
```

Do not display an order confirmation after opening WhatsApp. Opening a link does not confirm that a message was sent.

## Navigation

### Desktop

- Header: logo linking home, prominent search field, and enquiry list with item count.
- Main navigation: Products, Categories, 3D Showroom, About, Contact.
- Category menu: Female Mannequins, Male Mannequins, Kids Mannequins, Dress Forms, Torsos & Busts, Display Solutions. Publish only categories with real products.
- Footer: business contact details, category links, delivery and quotation information, privacy policy, and terms.
- Breadcrumbs on category and product pages.

### Mobile

- Compact header with logo, menu, and enquiry list count.
- Easily accessible search field near the top of browsing pages.
- Filters open in a sheet with Apply and Clear actions; show the resulting product count.
- Sticky product action bar: quantity summary and Add to enquiry.
- Keep navigation and sticky controls clear of device safe areas and the keyboard.
- Preserve filters and scroll position when returning from a product page.

## Customer pages

| Page | Route | Main purpose | Primary action | Priority |
| --- | --- | --- | --- | --- |
| Home | `/` | Introduce the business and offer clear ways to browse | Browse products | First release |
| Product catalogue and search | `/products` | Search, filter, and compare products visually | Open product | First release |
| Category | `/categories/:slug` | Browse a focused range | Open product | First release |
| Product details | `/products/:slug` | Understand a model and select requirements | Add to enquiry | First release |
| Enquiry list | `/enquiry` | Review several products and prepare a quotation request | Continue to WhatsApp | First release |
| About | `/about` | Establish business credibility | Browse products | First release |
| Contact | `/contact` | Offer verified contact channels | Contact on WhatsApp | First release |
| Delivery and quotations | `/delivery-and-quotations` | Explain how quotations, availability, and delivery are confirmed | Start browsing | First release |
| Privacy | `/privacy` | Explain actual data collection and handling | Read policy | Before public launch |
| Terms | `/terms` | Explain catalogue and quotation conditions | Read terms | Before public launch |
| Not found | Unmatched routes | Help visitors recover from a missing page | Browse products | First release |
| 3D showroom | `/showroom` | Explore multiple mannequins in a curated scene | View product details | After core enquiry flow |

Launch with 3D viewing on selected product pages. Add the complete showroom after ordinary browsing and enquiries work well on phones.

## Page layouts and interactions

### 1. Home

Suggested order:

1. Header and search.
2. Hero with a strong mannequin image, short business introduction, and Browse products action.
3. Category tiles.
4. Featured product grid.
5. 3D feature preview with a static image and explicit Explore in 3D action.
6. Business capabilities supported by approved information and photographs.
7. Three-step explanation: Choose models → Add quantities → Request a quote.
8. Contact section and footer.

Avoid downloading a full 3D room on arrival. The homepage must remain useful before any 3D experience loads.

### 2. Product catalogue and search

- Page heading, search field, result count, and sorting control.
- Desktop filter sidebar; mobile filter sheet.
- Filters drawn from real catalogue attributes: category, finish, material, size, availability, and 3D model available.
- Product cards: photo, name, model code, category or key specification, and a 3D badge where supported.
- Display approved prices only when available; otherwise use Request quote. Never substitute a zero price.
- Keep search, filters, sorting, and pagination in the URL, for example `/products?q=female&finish=matte-white&page=2`.
- Empty results explain that no matches were found and offer Clear filters.
- Use pagination or a Load more action that preserves navigation state.

Selecting a card opens its product page. Avoid a live 3D canvas in each card.

### 3. Category

- Breadcrumb, category name, short introduction, and optional approved banner image.
- Reuse catalogue cards, filters, and sorting with the category already selected.
- Show related categories when useful.
- Hide empty categories from the main menu.

### 4. Product details

Desktop layout: image gallery on the left; product information and enquiry controls on the right.

Mobile layout: product name and code, gallery, product options, quantity, specifications, and related products, with a sticky Add to enquiry action.

Include:

- Product name and stable model code.
- Photo gallery with meaningful image descriptions.
- Photos / 3D toggle when an approved model exists.
- Verified availability or an explicit request to confirm availability.
- Finish and size selectors only where options exist.
- Positive whole-number quantity, defaulting to one.
- Dimensions, material, pose, base, and other supplied specifications.
- Add to enquiry as the primary action.
- Ask about this model as a secondary WhatsApp shortcut.
- Delivery information link and related products.

Require applicable options before adding a product. After adding, show a small confirmation with View enquiry and Continue browsing. Combine repeat additions of the same product and options by increasing quantity; keep different options as separate entries.

#### Product 3D viewer

Treat the viewer as part of the product page rather than a required separate page.

- Initial state: preview image with View in 3D.
- Loading state: progress feedback where measurable, otherwise a simple loading indicator.
- Ready state: drag to rotate, zoom controls, Reset view, and Full screen.
- Show finish switching only when the 3D assets support it accurately.
- Error or unsupported device: retain photos and offer Retry.
- Pause rendering when hidden; reduce effects on weaker devices.
- Provide labelled controls, keyboard access where feasible, and a complete photo/specification alternative.

### 5. Enquiry list

Use familiar cart layout with quotation language throughout.

Each row includes a thumbnail, product name and code, selected options, editable quantity, and Remove action. Show an item count rather than an invented payable total.

Below the list:

- Optional delivery city.
- Optional message or requirements.
- Preview of the message that will be opened in WhatsApp.
- Continue to WhatsApp action.
- Copy message fallback and verified business contact number.
- Continue browsing link.

Example message structure:

```text
Hello VRRV Enterprises, I would like a quotation for:

1. [Product name] — [Model code]
   Finish: [Selected finish]
   Quantity: [Quantity]
   [Product URL]

Delivery city: [City, if supplied]
Notes: [Notes, if supplied]

Please confirm pricing, availability, and delivery details.
```

Save the enquiry list locally in the browser for the initial release and disclose that it is saved on this device. Recheck product details when the list opens. Flag removed products or unavailable variants and ask the customer to update those entries.

Do not clear the list when WhatsApp opens. Keep it available if the customer returns. For long requests, provide a copyable full message and a shorter WhatsApp draft if the encoded link becomes too large.

The empty state offers Browse products. No login is required.

### 6. 3D showroom

- Show a preview and an Enter showroom action before loading the scene.
- Arrange a limited selection of mannequins in a curated room.
- Offer Previous / Next controls and a visible selected-model label.
- Selecting a mannequin opens a compact panel with its name, code, and View details action.
- View details opens the ordinary product page for options and enquiry.
- Keep a Browse product grid escape route visible.
- Provide a lightweight product strip or grid for reduced motion, unsupported devices, and loading failures.
- Avoid auto-moving cameras and loading every catalogue model at once.

### 7. About

Show an approved company introduction, actual capabilities, workshop or showroom photographs, and verified reasons to choose VRRV. Finish with Browse products and Contact actions. Use testimonials or client logos only with approval.

### 8. Contact

Show verified WhatsApp, telephone, email, business address, and opening hours where available. Include a directions link and a clear WhatsApp action. A map embed is optional and should load on request. A separate contact form can wait until someone is responsible for handling submissions.

### 9. Delivery and quotations

Explain how to request a quote, what information customers should provide, and how the business confirms pricing, quantities, lead times, delivery costs, and payment arrangements offline. Publish only business-approved policies.

### 10. Privacy, terms, and recovery pages

Write privacy and terms content around the implemented features and approved business practices. Explain local enquiry-list storage and the external WhatsApp handoff. Missing product URLs should show a helpful not-found page with search and catalogue links.

## Admin experience

Admin pages use a separate protected layout. They are not linked from customer navigation. Every admin route and mutation requires server-side authorization.

```mermaid
flowchart LR
    Login[Admin sign-in] --> Dashboard[Dashboard]
    Dashboard --> Products[Products]
    Products --> Editor[Create or edit product]
    Editor --> Assets[Upload photos and GLB]
    Assets --> Preview[Preview draft]
    Preview --> Publish[Publish product]
    Dashboard --> Categories[Categories]
    Dashboard --> Settings[Business settings]
    Dashboard -. Optional later .-> Enquiries[Saved enquiries]
```

| Page | Route | Main controls |
| --- | --- | --- |
| Sign-in | `/admin/login` | Sign in, validation feedback, session expiry handling |
| Dashboard | `/admin` | Product counts, incomplete drafts, and quick actions |
| Products | `/admin/products` | Search, filter by publication status, create, edit, archive |
| New product | `/admin/products/new` | Enter details, options, specifications, and assets |
| Edit product | `/admin/products/:id` | Update, preview, publish/unpublish, and archive |
| Categories | `/admin/categories` | Create categories, edit labels, and set display order |
| Business settings | `/admin/settings` | Verified contact information and WhatsApp recipient |
| Saved enquiries, optional | `/admin/enquiries` | Review requests saved through a future submission feature |

### Product editing flow

1. Enter a unique model code, name, category, and description.
2. Add valid finish/size combinations and availability.
3. Upload photos, set their order, choose a cover, and add descriptions.
4. Optionally upload a GLB model and a preview image.
5. Save as draft and preview the product on desktop and mobile.
6. Publish once required fields and assets pass validation.

Show upload progress, supported formats, and file-size limits. Validate files server-side. Warn before leaving unsaved changes. Prefer archiving products so existing enquiry entries can explain why a model is no longer listed.

In the first release, enquiries go directly through WhatsApp and do not create database records. Add the saved-enquiry dashboard only if a separate server submission flow is implemented; even then, a saved request does not prove a WhatsApp message was sent.

## Visual design

- Warm ivory surfaces, charcoal text, and restrained brass accents, with accessible contrast.
- Large, consistent product photographs on quiet backgrounds.
- Clear typography and generous spacing, with compact controls where customers compare products.
- One strong primary action per section.
- Subtle feedback for adding items and changing filters; respect reduced-motion preferences.
- Text labels alongside unfamiliar icons, especially 3D controls.

## Shared interaction requirements

| Situation | Expected experience |
| --- | --- |
| Page or data loading | Stable layout with reserved image/viewer space and useful progress feedback |
| No matching products | Explain the empty state and offer to clear filters |
| Invalid option or quantity | Explain the issue next to the field and retain other inputs |
| Failed 3D load | Keep product photos available and provide Retry |
| Failed admin save | Preserve entered data and offer a clear retry action |
| Missing WhatsApp configuration | Show another verified contact method rather than a broken link |
| Keyboard navigation | Visible focus, labelled controls, accessible dialogs, and sensible focus return |
| Mobile layout | Comfortable tap targets, no horizontal page overflow, and unobscured content |

## Suggested implementation order

1. Design foundations, navigation, product schema, and sample development content.
2. Catalogue, category pages, product details, and responsive search/filter controls.
3. Enquiry list, message preview, and WhatsApp handoff.
4. Protected product administration and R2 asset uploads.
5. Product-page 3D viewer with optimized models and photo fallbacks.
6. About, contact, delivery information, policies, and error states.
7. Production content review, accessibility checks, mobile performance checks, and launch.
8. Full 3D showroom after the core experience is validated.

## First-release acceptance checks

- A mobile visitor can find a product, select valid options, add several models, and open an accurate WhatsApp draft.
- Reloading preserves the enquiry list; opening WhatsApp does not clear it.
- A shared filtered URL restores the intended results.
- Product information remains usable without opening 3D.
- A failed model download does not block browsing or enquiries.
- Admin changes require authorization and drafts are excluded from the public catalogue.
- No page claims an order, payment, or sent message was confirmed by opening WhatsApp.
