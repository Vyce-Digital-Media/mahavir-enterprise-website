# Mahavir Enterprise Website — Design (Phase 1: Home Page)
_30 Nov 2026 · Vyce Digital Media_

## Intent & why
- Replace mahavirenterprise.com (an early-2000s table layout) with a modern, credible B2B site for Mahavir Enterprise, "A Complete House of Botanical Herbs".
- Purpose: **show presence and credibility** when leads come in. Visitors browse categories and send enquiries. There is no online selling.
- The project has started, and the timeline and budget are confirmed. We demo page by page, **starting with the Home page**.

## Scope (whole site, for context)
- **10 core pages** (extendable to about 15):
  1. Home
  2. Botanical Raw Materials
  3. Powders / Tea Cuts / Tinctures
  4. Health Formulations (12 categories, quick-view)
  5. Clinically Studied Branded Ingredients
  6. CO₂ Extracts & Oleoresins
  7. Debittered Phytochemicals
  8. R&D / Custom Formulation / Technical Support
  9. About
  10. Contact
- References:
  - Client layout PDF and prototype (`Client Provided/`)
  - jairamdass.com
  - JK Botanicals, used for structure only and not cloned

## Goals
- Look modern, minimal and classy, with a little interactivity.
- Make "Explore Products" and "Enquire Now" obvious on every screen.
- Make it fast, responsive and SEO-ready.
- Make content easy to swap: stock photos and product data will be replaced later.

## Non-goals (this phase)
- Group companies section (Mahavir Minerals / Life Science). Only the Mahavir name is used.
- E-commerce, cart and payments.
- Real product data. A real CMS: the data files are CMS-ready, and the CMS is added later.

## Anti-goals
- Heavy or flashy animation (the brief explicitly asks to avoid it).
- A look that clones the JK Botanicals or Jairamdass designs.
- Placeholder content that looks final. Stock and dummy items stay easy to find and replace.

## Constraints
- **Brand:** logo green `#2E651A` and leaf green `#3E781E`, with warm ivory/cream neutrals and charcoal text.
- **Logo:** currently a raster image in a PDF. Ask the client for an SVG; use the PNG until then.
- **Photos:** stock or dummy for now. The client will supply real ones.
- **Hosting:** not yet known. The output must be static so it runs on any host, including shared hosting.
- **Contact:**
  - Corporate office: 208 Swati Appt., Nr. Nehrunagar Char Rasta, Ambavadi, Ahmedabad 380015
  - Collection centre: Station Road, Chhota Udepur 391165
  - Email: still to be confirmed, because the old one has a typo

## Approaches considered
- **A. Astro + Tailwind + GSAP — CHOSEN.**
  - Reusable templates, with products in data files.
  - Static output that runs on any host.
  - A Git-based CMS (Decap or Tina) can be added later.
- **B. Plain HTML/CSS/JS.** Fastest start, but it means copy-paste across 10–15 pages and gets painful when about 300 products and a CMS arrive.
- **C. Next.js.** Overkill for a presence site, and it needs Node hosting.

## Home page design (decided)
- **Feel:** "botanical lab journal".
  - Ivory background, generous whitespace and a subtle paper grain.
  - Serif display headings with clean sans-serif body text.
  - Hairline dividers, and green used as the accent.
- **Interactions:**
  - Text revealed on scroll
  - Slow parallax on leaf and herb imagery
  - Category cards: slight tilt and image zoom on hover
  - A "Source → Supply" journey line that draws itself as you scroll
  - Sticky header with an Enquire button
  - All of these respect reduced-motion settings
- **Sections:**
  1. Header / nav, with an Enquire button
  2. Hero: big botanical image, headline, intro, and Explore Products + Enquire Now buttons
  3. Product categories: a grid of 8 cards
  4. Why Mahavir: Chhota Udepur sourcing, special features, and the Source → Supply journey
  5. Quality & credibility
  6. Sustainability & people: a split block
  7. R&D & industries served
  8. FAQ (accordion)
  9. Enquiry banner
  10. Footer: contacts, links, offices
- **Copy:** from `Mahavir enterprise content.docx` and `Mahavir website data.docx`, tightened. Claims stay modest, with no invented certifications.

## Left to the builder
- Exact font pairing, spacing scale and image choices, within the direction above.
- Component structure and file layout within Astro.
- FAQ questions: draft them from the provided content and mark them for client review.
