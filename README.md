# Rayanaa — static product catalogue

This is a deployment-ready, static React/Vite version of the Rayanaa website, rebuilt from the uploaded Whacka export and its accompanying data export.

## Included
- Existing Rayanaa pages and visual identity
- English and Arabic language switching
- Product catalogue and category filtering
- Product detail pages, About, Partnerships, Contact and Legal pages
- Static catalogue data in `src/data/catalog.json` (24 products and 9 categories)
- No Whacka runtime dependency for public catalogue data

## Contact form
The contact and partnership forms use the visitor's email application (`mailto:`) so no paid database or backend is needed. Set `VITE_CONTACT_EMAIL` to the real Rayanaa receiving email in Cloudflare Pages > Settings > Environment variables. Until this is set, the form displays a clear setup message instead of pretending to submit.

## Run locally
```bash
npm ci
npm run dev
```

## Build
```bash
npm run build
```
The production site is written to `dist/`.

## Free deployment: Cloudflare Pages
1. Upload the contents of this folder to a GitHub repository (for example `rayanaa-catalog`).
2. In Cloudflare, open Workers & Pages > Create application > Pages > Connect to Git.
3. Select the repository and use production branch `main`.
4. Framework preset: Vite (or None). Build command: `npm run build`. Build output directory: `dist`. Root directory: `/`.
5. Deploy. Cloudflare will assign a `*.pages.dev` address. Try project name `rayanaa` if available; otherwise use a close variation.
6. Add `VITE_CONTACT_EMAIL` under Settings > Environment variables and redeploy after entering Rayanaa's real email.

The Cloudflare subdomain is free; it is not a custom `.com` domain.
