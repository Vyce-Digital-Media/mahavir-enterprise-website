# Mahavir Enterprise — Website

The new site for Mahavir Enterprise, built by Vyce Digital Media.

- **Built with:** Astro 7, Tailwind CSS 4 and GSAP. The output is static and can be hosted anywhere.
- **Pages:** Home, Botanical Raw Materials (286 products with photos), 6 category overview pages, About, Contact, Privacy and 404.

## Run it
```bash
cd site
npm install
npm run dev        # local preview at http://localhost:4321
npm test           # build + content/structure checks
npm run build && node tests/visual.mjs   # screenshots + layout checks (needs Playwright)
```
Deploy: upload `site/dist/` to any host.

## Where things live
- `site/src/data/home.ts`: all Home page text. Edit copy here.
- `site/src/components/`: one file per section.
- `site/public/images/products/` and `site/public/images/sections/`: the client's photos as WebP, made by `site/tools/process-client-images.mjs`. To add or replace photos, unzip the client's zips into one folder and run `node tools/process-client-images.mjs "<folder>"` from `site/`. It lists any product without a photo.
- `site/public/images/stock/`: **placeholder** images still in use (home hero, sustainability). See its `CREDITS.md`.
- `site/src/data/categories.ts`: copy for the 6 category overview pages (draft for client review).
- `site/src/scripts/leaves.ts`: the falling leaves in the home hero.
- `site/public/brand/logo.png`: taken from the client's PDF. Replace it with the SVG when it arrives.
- `demo/mahavir-home-demo.zip`: a static build to share. Unzip it and open `index.html` through any local server.
- `docs/superpowers/`: the design spec and build plan.
