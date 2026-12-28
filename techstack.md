# VRRV Enterprises

A mannequin catalogue and virtual showroom with an online-store browsing experience. Customers can explore products, view interactive 3D mannequins, choose finishes and quantities, and send a quotation request through WhatsApp.

Online payments are outside the initial scope.

## Project status

The project has been reset for a fresh implementation. The technologies below are the selected stack; application code and dependencies have not been installed yet.

## Technology stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Full-stack framework | React Router in framework mode + React | Build the storefront, admin dashboard, server-rendered pages, and backend routes in one application. |
| Language | TypeScript | Add type checking across frontend and backend code. |
| Styling | Tailwind CSS | Build responsive layouts and a consistent visual design. |
| UI components | shadcn/ui | Provide customizable controls, dialogs, menus, and forms. |
| 3D rendering | Three.js through React Three Fiber | Render interactive mannequins and the virtual showroom in the browser. |
| 3D helpers | Drei | Provide model-loading, camera-control, and lighting helpers. |
| Model format | GLB / glTF | Deliver optimized mannequin models and materials to the browser. |
| Application hosting | Cloudflare Workers | Run backend logic and server rendering, and serve frontend assets. |
| Database | Cloudflare D1 | Store products, variants, availability, and saved enquiries. |
| Database tooling | Drizzle ORM | Define database schemas, manage migrations, and write typed queries. |
| File storage | Cloudflare R2 | Store product photos, 3D models, and textures. |
| Enquiries | WhatsApp click-to-chat | Open a prepared quotation request for the customer to review and send. |
| Build tooling | Vite | Provide the development server and application build tooling. |
| Cloudflare tooling | Wrangler | Configure Cloudflare resources, test locally, and deploy the application. |
| Version control | Git + GitHub | Track changes and support collaboration. |

## Planned customer experience

1. Browse categories or search and filter products.
2. Open a product to see photos, specifications, and available options.
3. Load the interactive 3D mannequin to rotate and inspect it.
4. Select a finish and quantity, then add the product to an enquiry list.
5. Request a quotation for the selected products through WhatsApp.

The enquiry list acts as a cart for quotation requests. A WhatsApp link prepares a message; the customer must send it, and the website cannot confirm delivery from the link alone.

## Planned administration

A protected admin dashboard will manage products, categories, variants, availability, images, and 3D files. Saved quotation requests can be managed here if enquiry persistence is implemented. Customer accounts are deferred until needed.

## Architecture

```text
Customer or administrator
          |
          v
Cloudflare Workers
React Router application
  |-- Storefront and admin pages
  |-- Server-side validation and backend routes
  |-- D1 database through Drizzle ORM
  |-- R2 storage for images and 3D assets
  `-- WhatsApp enquiry links

Customer browser
  `-- React Three Fiber + Drei render the 3D experience
```

The frontend and backend will run on Cloudflare. WhatsApp remains the external communication channel.

## Performance approach

- Render product information on the server so browsing does not depend on loading the 3D viewer.
- Use optimized product images in catalogue grids.
- Load the 3D code and model when requested, with a preview image while loading.
- Compress models and textures, and adjust rendering quality for mobile devices.
- Cache public catalogue content and assets while keeping admin and private enquiry data out of shared caches.
- Keep ordinary product browsing usable when 3D rendering is unavailable.

## Setup

Setup and deployment commands will be added when the application is scaffolded. There are currently no application commands to run.

Keep credentials out of Git. Configure secrets through local environment files and Cloudflare's secret management when implementation begins.
