# Mahavir Enterprise — Home Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A demo-ready, static Home page for Mahavir Enterprise: modern, minimal, classy, lightly interactive, and on-brand.

**Architecture:**
- An Astro static site in `site/` inside the project folder.
- All home copy and structure lives in one typed data file. Each section is its own Astro component.
- A single GSAP motion module adds enhancements on top. Content is fully visible without JS.

**Tech Stack:** Astro 5, Tailwind CSS 4 (`@tailwindcss/vite`), GSAP 3 + ScrollTrigger, Node 22, and `node:test` + `linkedom` for checks on the built HTML.

**Spec:** `docs/superpowers/specs/2026-11-30-mahavir-site-home-design.md`

## Global Constraints
- **Brand colours:**
  - `--green-900: #2E651A` (primary)
  - `--green-700: #3E781E` (leaf)
  - `--ivory: #FAF7F0` (background)
  - `--cream: #F1EBDD` (surfaces)
  - `--ink: #1F2A1C` (text)
- **Fonts:** Cormorant Garamond (display, 500/600) and Inter (body, 400/500), self-hosted via `@fontsource`.
- **Logo:** `site/public/brand/logo.png`, rendered from `Client Provided/logo .pdf` at 300 dpi with the background trimmed. Swap it for an SVG when the client supplies one.
- **Contact:**
  - Corporate office: 208 Swati Appt., Nr. Nehrunagar Char Rasta, Ambavadi, Ahmedabad 380015, Gujarat
  - Collection centre: Station Road, Chhota Udepur, Dist. Baroda 391165, Gujarat
  - Email: `info@mahavirenterprise.com`
- **No group-companies section.** Only the name "Mahavir Enterprise" / "Mahavir" appears.
- **No invented certifications, figures or claims.** The only figure allowed is "~200 km forest region", which comes from the client copy.
- **Stock images:**
  - All go in `site/public/images/stock/`, named `stock-<section>-<n>.jpg`.
  - Each one is listed in `site/public/images/stock/CREDITS.md` with its source URL.
  - Every one is marked `data-placeholder="stock"` in the markup.
- **Motion:**
  - Runs only when `prefers-reduced-motion: no-preference`.
  - Hidden-before-reveal styles apply only under `html.js`.
- **Output** is fully static (`astro build` → `site/dist`).
- **Git note:** the connected folder blocks file deletion by default, and git needs deletion for its lock files. Request delete permission on the project folder once before the first commit.

## Review Focus
1. **JS disabled or GSAP fails to load:** every section must still be visible. This is tested in Task 1 (no `opacity:0` without `html.js`) and Task 6.
2. **Reduced-motion users:** they get no parallax, no tilt and no line drawing. Tested in Task 6.
3. **Mobile at 360px:** the nav collapses to a menu button, and nothing overflows horizontally. Tested in Task 7.
4. **Keyboard users:** the FAQ is native `<details>` and the menu toggle sets `aria-expanded`. Tested in Tasks 2 and 5.
5. **Swapping placeholder images later:** each image has `alt`, `width` and `height`, and the `data-placeholder` marker. Tested in Task 3.

---

### Task 1: Scaffold, design tokens, base layout

**Files:**
- Create:
  - `site/package.json`
  - `site/astro.config.mjs`
  - `site/src/styles/global.css`
  - `site/src/layouts/Base.astro`
  - `site/src/pages/index.astro`
  - `site/public/brand/logo.png`
  - `site/tests/build.test.mjs`
  - `site/tests/helpers.mjs`
  - `.gitignore`

**Interfaces:**
- Produces:
  - `Base.astro`, with props `{ title: string; description: string }`. It renders the `<head>`, the fonts, and the inline script `document.documentElement.classList.add('js')`.
  - CSS variables from the Global Constraints.
  - The helper `loadHome(): Promise<Document>` in `tests/helpers.mjs`. It parses `dist/index.html` with linkedom.

- [ ] **Step 1:** `git init`. Run `npm create astro@latest site -- --template minimal --no-install --no-git`, then `npm i` and `npm i tailwindcss @tailwindcss/vite gsap @fontsource/cormorant-garamond @fontsource/inter`, and `npm i -D linkedom`. Add the script `"test": "astro build && node --test tests/"`.
- [ ] **Step 2: Write the failing test** `build.test.mjs`. It asserts:
  - `<html lang="en">`
  - `<title>` contains "Mahavir Enterprise"
  - the meta description is non-empty
  - `global.css` contains `#2E651A`
  - no rule sets `opacity:0` unless it is scoped under `.js`
- [ ] **Step 3:** Run `npm test`. Expected: FAIL.
- [ ] **Step 4:** Implement the tokens, `Base.astro` and an empty `index.astro`. Render the logo with `pdftoppm -r 300 -png` + trim.
- [ ] **Step 5:** Run `npm test`. Expected: PASS.
- [ ] **Step 6:** Commit with the message `chore: scaffold astro site with brand tokens`.

### Task 2: Home content data + Header/Footer

**Files:**
- Create:
  - `site/src/data/home.ts`
  - `site/src/components/Header.astro`
  - `site/src/components/Footer.astro`
  - `site/tests/content.test.mjs`

**Interfaces:**
- Produces, in `home.ts`:
  - `site: { name; tagline; email; offices: {label; address}[] }`
  - `nav: {label; href}[]`
  - `categories: {title; blurb; href; image; alt}[]`
  - `features: {title; text}[]`
  - `journey: {step; caption}[]`
  - `pillars: {title; text; icon}[]` (Quality & credibility)
  - `sustainability: {people; planet}`
  - `industries: string[]`
  - `faqs: {q; a; draft: true}[]`
- Each later section component imports its own slice.

- [ ] **Step 1: Write the failing test** `content.test.mjs`. It asserts:
  - `categories.length === 7`, with these titles in order: Botanical Raw Materials; Powders, Tea Cuts & Tinctures; Health Formulations; Clinically Studied Branded Ingredients; CO₂ Extracts & Oleoresins; Debittered Phytochemicals; R&D & Custom Formulation. The 8th grid slot is a "Send your requirement" enquiry card in the component, not in the data
  - `site.email === 'info@mahavirenterprise.com'`
  - the built HTML has no text matching /Minerals|Life Science|enterpirse/
  - the header has an Enquire link to `/contact`
  - the mobile menu button has `aria-expanded="false"` and `aria-controls`
  - the footer contains both office addresses
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement**
  - Fill `home.ts` with copy taken from the two client docs. Journey steps: Chhota Udepur → Forest Sourcing → Seasonal Collection → Species Identification → Careful Handling → Controlled Storage → India-wide Supply. Write 6 FAQs, all flagged `draft`.
  - Header: logo, nav, Enquire button, mobile toggle (a small inline script toggles `aria-expanded`). It becomes sticky with a blurred ivory background after 40px of scroll.
  - Footer: on `--green-900` with ivory text.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: home content data, header, footer`.

### Task 3: Hero + Category grid

**Files:**
- Create:
  - `site/src/components/Hero.astro`
  - `site/src/components/Categories.astro`
  - `site/public/images/stock/*`
  - `CREDITS.md`
  - `site/tests/hero.test.mjs`

**Interfaces:**
- Consumes `categories` and `site` from Task 2.
- Produces `[data-parallax]` on the hero image and `[data-tilt]` on each card, for Task 6.

- [ ] **Step 1: Write the failing test.** It asserts:
  - one `<h1>`
  - the hero has links "Explore Products" (`#categories` until product pages exist) and "Enquire Now" (`/contact`)
  - 7 `.category-card` anchors plus 1 `.category-card--enquire` linking `/contact`
  - every `<img>` has a non-empty `alt`, `width`, `height` and `data-placeholder="stock"`
  - the hero image has `loading="eager"`, and the others have `loading="lazy"`
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement**
  - Hero: split layout. On the left: eyebrow "Botanical Ingredients · Custom Formulations · R&D", the headline "A Complete House of Botanical Herbs", the intro, and the CTAs. On the right: a tall image with an arched top.
  - Categories: a 4×2 grid on desktop and 2 columns on mobile, with numbered cards (01–07) plus the enquiry card, an image, the title, the blurb and an arrow.
  - Fetch stock images from Unsplash (free licence) into the folder at about 1600px, as JPEG at quality 80. If the network is blocked, generate cream/green SVG placeholders with the same names.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: hero and product categories`.

### Task 4: Why Mahavir + Source→Supply journey

**Files:**
- Create:
  - `site/src/components/WhyMahavir.astro`
  - `site/src/components/Journey.astro`
  - `site/tests/why.test.mjs`

**Interfaces:**
- Consumes `features` and `journey` from Task 2.
- Produces `svg path[data-draw]` for Task 6.

- [ ] **Step 1: Write the failing test.** It asserts:
  - the `#why` section exists and mentions "Chhota Udepur"
  - 5 feature items
  - the journey is an `<ol>` with 7 `<li>`
  - an `svg path[data-draw]` exists
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement**
  - Why Mahavir: the story text alongside an image, plus the feature list with hairline dividers.
  - Journey: a horizontal path on desktop and vertical on mobile, with the step labels in the serif font.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: why mahavir and journey`.

### Task 5: Quality, Sustainability & People, R&D/Industries, FAQ, Enquiry banner

**Files:**
- Create:
  - `site/src/components/Quality.astro`
  - `Sustainability.astro`
  - `RnD.astro`
  - `Faq.astro`
  - `EnquiryBanner.astro`
  - `site/tests/sections.test.mjs`

**Interfaces:**
- Consumes `pillars`, `sustainability`, `industries` and `faqs` from Task 2.
- Produces `[data-reveal]` on the section headings and blocks.

- [ ] **Step 1: Write the failing test.** It asserts:
  - the section ids appear in this order: `#categories`, `#why`, `#journey`, `#quality`, `#sustainability`, `#rnd`, `#faq`, `#enquire`
  - the FAQ uses 6 `<details>` with `<summary>`
  - the enquiry banner links to `/contact`
  - exactly one `<h1>`, and each section has an `<h2>`
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement**
  - Quality: 4 pillars with line icons on cream cards.
  - Sustainability: split dark-green and ivory blocks.
  - R&D: image + text, with an industries chip row (Nutraceuticals, Ayurveda, Pharma, Food & Beverage, Cosmetics, Unani).
  - FAQ: accordion with a smooth height animation via CSS `interpolate-size`. Without support, it falls back to an instant open.
  - Banner: green, with "Looking for a specific herb or formulation?"
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: remaining home sections`.

### Task 6: Motion layer

**Files:**
- Create:
  - `site/src/scripts/motion.ts`
  - `site/tests/motion.test.mjs`
- Modify: `site/src/layouts/Base.astro` (import the script)

**Interfaces:**
- Consumes `[data-reveal]`, `[data-parallax]`, `[data-tilt]` and `path[data-draw]`.
- Produces `initMotion(): void`.

- [ ] **Step 1: Write the failing test.** It reads the source of `motion.ts` and asserts:
  - it checks `matchMedia('(prefers-reduced-motion: reduce)')` before registering ScrollTrigger
  - tilt is skipped when `(hover: none)`
  - the built CSS hides `[data-reveal]` only under `html.js`
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement `initMotion()`**
  - Reveal: y 24→0, opacity 0→1, 0.8s, `power2.out`, stagger 0.08.
  - Parallax: yPercent −8, scrub.
  - Tilt: at most 4°, on mousemove.
  - Journey path: draw via the dashoffset scrubbed to the section.
  - Wrap everything in try/catch, and on failure add `html.motion-off` (which shows all content).
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: gsap motion layer with reduced-motion guard`.

### Task 7: Visual QA & demo build

**Files:**
- Create: `site/tests/visual.mjs` (Playwright screenshot script)
- Output: `site/qa/` screenshots

- [ ] **Step 1:** `npm i -D playwright`. Write `visual.mjs`. It serves `dist` with `astro preview`, captures full-page screenshots at 1440, 768 and 360 widths, and asserts `document.documentElement.scrollWidth <= innerWidth` at 360.
- [ ] **Step 2:** Run `node tests/visual.mjs`. Expected: 3 PNGs and no overflow.
- [ ] **Step 3:** Review the screenshots against the spec's "Feel": hierarchy, spacing, contrast (text vs `--ivory` ≥ 4.5:1). Fix any issues.
- [ ] **Step 4:** Run `npm run build`. Zip `dist` as `demo/mahavir-home-demo.zip` to share with the client.
- [ ] **Step 5:** Commit with the message `chore: visual qa and demo build`.
