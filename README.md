# VRRV Enterprises

Astro and TypeScript starter for a mannequin showroom. The homepage currently lists three categories. See [system design](SYSTEM-DESIGN.md) for the planned product catalogue and showroom.

## Local setup

Install Node.js 22.19 or newer and npm 10 or newer. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. To enable enquiry links, copy `.env.example` to `.env` and set `PUBLIC_WHATSAPP_NUMBER` to the approved business number with country code, digits only. Restart the dev server. Links stay hidden until configured. The number is public and must also be set in the hosting environment before building.

## Checks and deployment

Run `npm run check` and `npm run build` before opening a pull request. Use `npm run preview` to inspect the built site. For Cloudflare Pages, use Node 22.19 or newer, build with `npm run build` and publish `dist/`.

## First push

Create an empty GitHub repository and substitute its URL below.

```sh
git add .
git commit -m "Set up VRRV Enterprises Astro starter"
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```
