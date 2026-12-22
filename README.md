# Mahavir Enterprise — Website

The new site for Mahavir Enterprise, built by Vyce Digital Media.

**Status (22 Dec 2026):** the current version is live at https://mahavirenterprise.com. The project is still in progress and more additions will follow. The contact form is in demo mode until `WEB3FORMS_KEY` is set, so it does not deliver enquiries yet.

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

## Deploy
Merging to `main` does not update the live site. To publish:
1. Run `npm run build` in `site/`.
2. Upload everything in `site/dist/` to `httpdocs` on the client's Plesk hosting, including the hidden `.htaccess`.
3. Check the home page, an old link such as `/herbsindia.htm` and a missing page on the live domain.

`site/public/.htaccess` holds the 404 page, caching and redirects from the old site. Don't redirect `index.html` there: it makes the home page loop.

## Where things live
- `site/src/data/site.ts`: the Web3Forms key and WhatsApp number. Both are empty for now.
- `site/src/data/home.ts`: all Home page text. Edit copy here.
- `site/src/components/`: one file per section.
- `site/public/images/products/` and `site/public/images/sections/`: the client's photos as WebP, made by `site/tools/process-client-images.mjs`. To add or replace photos, unzip the client's zips into one folder and run `node tools/process-client-images.mjs "<folder>"` from `site/`. It lists any product without a photo.
- `site/public/images/stock/`: **placeholder** images. Two are still in use, both on the About page. See its `CREDITS.md`.
- `site/src/data/categories.ts`: copy for the 6 category overview pages (draft for client review).
- `site/src/scripts/leaves.ts`: the falling leaves in the home hero.
- `site/public/brand/logo.png`: taken from the client's PDF. Replace it with the SVG when it arrives.
- `demo/mahavir-home-demo.zip`: a static build to share. Unzip it and open `index.html` through any local server.
- `docs/superpowers/`: the design spec and build plan.
