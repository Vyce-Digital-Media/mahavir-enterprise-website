# Mahavir Enterprise — Website

The new site for Mahavir Enterprise, built by Vyce Digital Media.

- **Built with:** Astro 7, Tailwind CSS 4 and GSAP. The output is static and can be hosted anywhere.
- **Phase 1:** the Home page.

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
- `site/public/images/stock/`: **placeholder** images. See its `CREDITS.md` for how to swap in the client's photos by file name.
- `site/public/brand/logo.png`: taken from the client's PDF. Replace it with the SVG when it arrives.
- `demo/mahavir-home-demo.zip`: a static build to share. Unzip it and open `index.html` through any local server.
- `docs/superpowers/`: the design spec and build plan.
