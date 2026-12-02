# Mahavir Batch 2 — Motion, Raw Materials, About, Contact — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add richer motion across the site, plus 3 new pages: a Raw Materials catalogue with real products and an enquiry list, an About page, and a Contact page that submits through Web3Forms.

**Architecture:**
- Same Astro static site.
- Product data lives in JSON, with pure TS helpers that are unit-tested with `node:test`.
- Client-side behaviour (filtering, enquiry list, form submission) is a set of small modules. Each one wraps pure, tested functions.
- The pages work without JS, and JS enhances them.

**Tech Stack:** Astro 7, Tailwind 4, GSAP 3 + ScrollTrigger, `node:test` + linkedom, Playwright (visual).

**Spec:** `docs/superpowers/specs/2026-12-02-mahavir-batch2-design.md`

## Global Constraints
- **Brand tokens:** `#2E651A`, `#3E781E`, ivory `#FAF7F0`, cream `#F1EBDD`, ink `#1F2A1C`. Fonts: Cormorant Garamond + Inter.
- No group-company names (Minerals as a *product group* "Natural Minerals" is allowed; "Mahavir Minerals" / "Life Science" are not).
- No invented claims or certifications. About copy comes only from the client docs and the Phase-1 `home.ts`.
- Botanical names are shown in italics. Common names are shown in Title Case.
- **Motion:**
  - It runs only under `prefers-reduced-motion: no-preference`.
  - Hidden-before-reveal styles apply only under `html.js:not(.motion-off)`.
  - The existing failsafe and the deep-link sweep must keep working.
- **Config** in `site/src/data/site.ts`:
  - `WEB3FORMS_KEY = ''` (empty = demo mode)
  - `WHATSAPP = ''` (empty = hide the WhatsApp button)
- **Page size** 24. An enquiry banner after every 6 cards.
- **localStorage key** `mahavir-enquiry`. Every access is wrapped in try/catch.

## Review Focus
1. **Search with no results or odd input** (spaces, mixed case, a botanical fragment like "terminalia"): it should match case-insensitively and show an empty state with a CTA. Tested in Task 3 (`filterProducts`).
2. **localStorage unavailable** (private mode, or it throws): add-to-enquiry still works for the session and nothing crashes. Tested in Task 2 (`createEnquiryStore` with a throwing storage).
3. **Form submit fails** (network error or a Web3Forms error): the visitor sees an error message, the form keeps their input, and a mailto fallback link is offered. Tested in Task 5 (visual: route abort).
4. **No JS on Raw Materials:** the first 24 products are visible and the filters are hidden or inert. Tested in Task 3 (build test: 24 cards are in the HTML).
5. **Duplicate adds to the enquiry list:** adding the same product twice keeps one entry. Tested in Task 2.

---

### Task 1: Product data + botanical corrections

**Files:**
- Create:
  - `site/src/data/products/raw-materials.json`
  - `site/src/data/products/index.ts`
  - `docs/client-review/botanical-name-corrections.csv`
  - `site/tests/products.test.mjs`

**Interfaces:**
- Produces:
  - `type Product = { id: string; name: string; botanical?: string; english?: string; part?: string; group: Group }`
  - `type Group = 'Indian Herbs'|'Imported Herbs'|'Unani Herbs'|'Spices'|'Herbal Oils'|'Natural Minerals'`
  - `export const GROUPS: Group[]`
  - `export const products: Product[]`
  - `export function groupCounts(list: Product[]): Record<Group, number>`
  - `export function parts(list: Product[]): string[]`. This returns the normalised part values (e.g. Root, Bark, Seed, Fruit, Leaf, Flower, Rhizome, Gum/Resin, Whole Plant, Other).

- [ ] **Step 1:** Write `products.test.mjs`. It asserts:
  - All 6 groups exist, and each count is > 0. Total ≥ 280.
  - No field equals or contains `--`, and none is empty.
  - Ids are unique slugs.
  - `name` is Title Case (it doesn't equal `name.toUpperCase()`).
  - Every corrected botanical name in the CSV appears in the JSON, and none of the original misspellings do (e.g. no `WITHNIA`, no `TERMINLIA`).
  - Apricot isn't `Bixa orellana`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (module missing).
- [ ] **Step 3:** Build the JSON from the old-site lists with a one-off script (not kept).
  - Title-case the names.
  - Botanical names: genus capitalised, species lower-case. Spelling corrected to accepted names. Unknown or blank values are omitted.
  - Spices' "English name" column is actually the plant family, so drop it.
  - Herbal oils: name only, part "Oil".
  - Minerals: name + english.
  - Write every change (original → corrected, plus a reason) to the CSV.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: raw materials product data with corrected botanical names`.

### Task 2: Site config, enquiry store, nav + enquiry pill

**Files:**
- Create:
  - `site/src/data/site.ts`
  - `site/src/scripts/enquiry-store.ts`
  - `site/src/components/EnquiryPill.astro`
  - `site/tests/enquiry.test.mjs`
- Modify:
  - `site/src/data/home.ts` (nav: Products → `/botanical-raw-materials`)
  - `site/src/layouts/Base.astro` (include EnquiryPill)

**Interfaces:**
- Produces:
  - `createEnquiryStore(storage?: Storage|null): { list(): string[]; add(name: string): string[]; remove(name: string): string[]; clear(): void; onChange(fn: (items: string[]) => void): void }`
  - A `window` custom event `enquiry:change` with `detail: string[]`.
  - EnquiryPill: an `<a href="/contact" data-enquiry-pill>` that is hidden when the count is 0.

- [ ] **Step 1:** Write tests for the store:
  - Add, then list.
  - The same name added twice keeps one entry.
  - Remove works.
  - Values persist through the given storage under `mahavir-enquiry`.
  - A storage whose methods throw still works in memory.
  - `null` storage works.
  - Build test: the Base layout has `[data-enquiry-pill]`, and the header nav has a `/botanical-raw-materials` link.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. The pill is fixed bottom-right, a green pill reading "Enquiry list (n) →".
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: enquiry list store and nav update`.

### Task 3: Raw Materials page

**Files:**
- Create:
  - `site/src/pages/botanical-raw-materials.astro`
  - `site/src/components/ProductCard.astro`
  - `site/src/components/PageHeader.astro`
  - `site/src/scripts/catalogue.ts`
  - `site/src/scripts/filter.ts`
  - `site/tests/catalogue.test.mjs`

**Interfaces:**
- Consumes: `products`, `GROUPS`, `groupCounts`, `parts` (Task 1), and `createEnquiryStore` (Task 2).
- Produces:
  - `filterProducts(list: Product[], q: { text?: string; group?: Group|'All'; part?: string|'All' }): Product[]` in `filter.ts`
  - `PageHeader.astro`, with props `{ eyebrow: string; title: string; intro: string; image?: string; alt?: string }`. It is reused by About and Contact.

- [ ] **Step 1: Write the tests.**
  - Unit tests for `filterProducts`:
    - `'ashwa'` finds Ashwagandha.
    - `'withania'` finds it by botanical name.
    - `'  LIQUORICE '` matches the english name.
    - group `'Spices'` only returns spices.
    - text + group combine.
    - No match returns `[]`.
  - Build tests on `dist/botanical-raw-materials/index.html`:
    - One h1.
    - Exactly 24 `[data-product]` cards server-rendered.
    - A banner `[data-inline-enquiry]` appears after every 6 cards (4 in the first 24).
    - A search input with a label.
    - 7 group chips (All + 6), with counts.
    - Every card has an `Add to enquiry` button with `data-name`.
    - Botanical names are in `<em>`.
    - A "Load more" button exists.
    - The `[data-empty]` state is present but hidden.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Server render** the first 24 cards.
  - **`catalogue.ts`** embeds the full list via `<script type="application/json" id="products-data">`. It re-renders on filter changes from a `<template>` clone. Banners are re-inserted after every 6 cards. Load more adds 24 at a time.
  - **Enquiry buttons** toggle to "Added ✓". The card grid sits in an `aria-live="polite"` region, and the result count is shown ("Showing 24 of 292").
  - **Filters** are a sticky bar on desktop, with chips scrolling horizontally on mobile.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: botanical raw materials catalogue`.

### Task 4: About page

**Files:**
- Create:
  - `site/src/pages/about.astro`
  - `site/src/data/about.ts`
  - `site/tests/about.test.mjs`
- Reuse: `PageHeader`, `Journey`, `EnquiryBanner`

**Interfaces:**
- Produces `about = { header, story: string[], values: {title,text}[], locations: {label,address,text}[] }`.

- [ ] **Step 1: Write the tests.** They assert:
  - One h1 that contains "Mahavir".
  - Sections `#story`, `#values` (4 items), `#journey`, `#locations` (2), `#enquire`.
  - The text contains "Chhota Udepur" and no group-company names.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Story: a two-column layout with a large serif pull-quote.
  - Values: 4 cards.
  - Locations: two cards, each with a "View on map" link to `https://www.google.com/maps/search/?api=1&query=<address>`.
  - Reuse the placeholder images. Generate `stock-about-1.jpg` with the existing generator if needed.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: about page`.

### Task 5: Contact page + Web3Forms

**Files:**
- Create:
  - `site/src/pages/contact.astro`
  - `site/src/scripts/contact-form.ts`
  - `site/tests/contact.test.mjs`
- Modify: `tests/visual.mjs` (form cases)

**Interfaces:**
- Consumes `createEnquiryStore` and `site.ts`.
- Produces `buildPayload(form: FormData, products: string[], key: string): Record<string,string>`. It returns `access_key`, `subject` ("New enquiry — <company or name>"), `from_name` "Mahavir Enterprise Website", `products` (joined with ", ") and every field.

- [ ] **Step 1: Write the tests.**
  - Unit tests for `buildPayload`.
  - Build tests:
    - The form has `method="POST" action="https://api.web3forms.com/submit"`.
    - Required fields (name, email, phone, message) have the `required` attribute and labels.
    - A honeypot `botcheck` checkbox is visually hidden.
    - A hidden `redirect` field, and an `access_key` hidden field.
    - Both offices are listed.
    - The WhatsApp button is absent while `WHATSAPP` is empty.
  - Visual tests:
    - Adding 2 products on Raw Materials, then opening /contact, shows 2 chips, and both appear in the payload.
    - Submit in demo mode shows the success state.
    - With a key set and the network aborted, the error state shows with a mailto link and the input kept.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Demo mode** (empty key): JS submit validates the form, logs the payload, and shows a success panel noting "Demo mode — no email sent" (shown only when the key is empty).
  - **With a key:** `fetch` POST of the JSON.
  - **Without JS:** the native POST.
- [ ] **Step 4:** Run `npm test` and `node tests/visual.mjs`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: contact page with web3forms and enquiry list`.

### Task 6: Motion upgrade

**Files:**
- Modify:
  - `site/src/scripts/motion.ts`
  - `site/src/styles/global.css`
  - Components: add `data-wipe` to framed images, `data-split` to h1/h2, `data-lift` to cards
- Create:
  - `site/src/components/Marquee.astro` (industries)
  - `site/tests/motion2.test.mjs`

**Interfaces:**
- Consumes the existing `initMotion()`. It adds `[data-wipe]`, `[data-split]`, `[data-lift]` and `[data-marquee]`.

- [ ] **Step 1: Write the tests.**
  - Build tests:
    - Every page's framed images have `data-wipe`.
    - h2s have `data-split`.
    - Cards have `data-lift`.
    - The home R&D section contains `[data-marquee]` with the industries duplicated for the loop.
    - The CSS hides `[data-wipe]` only under `html.js:not(.motion-off)`.
    - The marquee animation sits inside the `no-preference` media query.
  - Visual tests:
    - At 1440px, hovering a `[data-lift]` card changes its transform.
    - At 375px with touch, cards get `.is-inview` after scrolling.
    - Reduced motion: no `[data-wipe]` element is clipped.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **Wipe:** `clip-path: inset(100% 0 0 0)` → `inset(0)` + scale 1.08 → 1, over 1.1s, `power3.out`.
  - **Split:** wrap lines in masks (simple word-wrap via spans), with `yPercent` 110 → 0 and a stagger of 0.06.
  - **Lift:** CSS hover, `translateY(-6px)` + shadow + a 2px green top accent. Touch: an IntersectionObserver toggles `.is-inview`.
  - **Buttons:** a fill-from-left pseudo-element.
  - **Marquee:** a CSS keyframe at 40s linear infinite, paused on hover.
  - Keep the sweep and failsafe logic. Reduced motion leaves everything static.
- [ ] **Step 4:** Run `npm test` and `node tests/visual.mjs`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: richer motion — wipes, split headings, lifts, marquee`.

### Task 7: QA, review, deliver
- [ ] Extend `visual.mjs` to screenshot `/`, `/botanical-raw-materials`, `/about` and `/contact` at 1440 and 375, with no overflow. Run it. Expected: all ok.
- [ ] Look at the screenshots and fix any visual issues, using a test first where it's behavioural.
- [ ] Rebuild `demo/` and push to GitHub `main`. Sync the user's folder with `git pull`.
