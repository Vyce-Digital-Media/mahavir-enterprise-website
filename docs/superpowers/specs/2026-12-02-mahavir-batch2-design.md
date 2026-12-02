# Mahavir Enterprise Website — Design (Batch 2: Motion upgrade, Raw Materials, About, Contact)
_2 Dec 2026 · Vyce Digital Media_

## Intent & why
- **Client feedback on the Home demo:**
  - Layout and content are fine.
  - They only noticed the fade-in-on-entry animations and want **hover and slide-in motion**.
  - They'd like to review **2–3 pages at a time**.
- **This batch:**
  - Makes the motion visibly richer across the site.
  - Adds 3 pages that cover every page type: a product listing, a story page and the enquiry endpoint.

## Scope
1. **Motion upgrade** (Home and all new pages)
2. **Botanical Raw Materials** (`/botanical-raw-materials`). This page is the reusable template for the other 5 product pages.
3. **About Mahavir Enterprise** (`/about`)
4. **Contact & Business Enquiries** (`/contact`)

## Goals
- Motion clients *notice*, which still feels classy:
  - Image wipe-reveals
  - Slide-in headings and text
  - Stronger hover states
  - A slow scrolling industries strip
  - Touch devices get the scroll-triggered versions, since hover doesn't exist on a phone
- Raw Materials shows **real products** from the old site (about 290 items), not dummy cards.
- A buyer can add several products to an **enquiry list** and send one request.
- Enquiries reach a real inbox from a static site.

## Non-goals
- The other 5 product pages (Powders, Formulations, Branded, CO₂, Debittered) and the R&D page come in a later batch.
- No group companies. Only the Mahavir name is used.
- No CMS yet. Data stays in files that a CMS can take over later.
- No prices, cart, accounts or payments.

## Anti-goals
- Bouncy, spinning or long-running animation (the brief asks to avoid excessive animation).
- Misspelled or wrong botanical names going live.
- Any claim, certification or figure the client hasn't given us.

## Approaches (enquiry delivery)
- **A. Free form service (Web3Forms) — CHOSEN by Niraj.**
  - Works on any host and filters spam.
  - Enquiries arrive by email.
- B. PHP mail script. Rejected: it only works on PHP hosting, and hosting isn't decided.
- C. WhatsApp/email links only. Rejected: enquiries aren't structured, and it looks less professional for B2B.

## Decided
### Motion (applies to every page)
- **Image wipe:** framed images reveal with a clip-path wipe (bottom → top) plus a slight scale-down, about 1.1s.
- **Text:** section headings and eyebrows slide up from a mask, line by line. Body text and lists slide in with a stagger.
- **Hovers:**
  - Cards lift by 6px and get a soft shadow and a green accent line
  - Images zoom 1.08
  - Buttons fill from the left
  - Nav links get the underline sweep
  - Category cards keep the tilt
- **Industries:** shown as a slowly looping marquee strip. It pauses on hover and is static under reduced motion.
- **Touch devices:** cards get an "in view" state (lift + accent) as they enter the viewport.
- **Reduced motion:** all of the above is disabled and content shows statically. The existing no-JS and deep-link guarantees remain.

### Raw Materials page
- **Data:** the old site's lists, saved to `src/data/products/raw-materials.json`. Groups:
  - Indian Herbs
  - Imported Herbs
  - Unani Herbs
  - Spices
  - Herbal Oils
  - Natural Minerals
- **Fields:** `name` (common name), `botanical`, `english`, `part`, `group`. Empty or "--" values are dropped.
- **Corrections:** botanical names are corrected to accepted spellings, and obvious mislabels are fixed (e.g. Apricot ≠ *Bixa orellana*). Every change is listed in `docs/client-review/botanical-name-corrections.csv` (original vs corrected) **for client approval**.
- **Display:** names in Title Case, botanical names in *italics*.
- **UI:**
  - Page header with intro
  - A search box that matches common, botanical and English names
  - Group filter chips with counts
  - A part-used filter
  - A responsive card grid (common name, botanical name, English name, part, group tag, "Add to enquiry" button)
  - An enquiry banner after every 6 cards
  - "Load more" in steps of 24
  - An empty state with a "Send us your requirement" link
- **Works without JS:** the first 24 cards are server-rendered. Search, filters and load-more are progressive enhancements.

### Enquiry list
- "Add to enquiry" stores products in localStorage, wrapped in try/catch so the page still works without it.
- A floating pill shows the count and links to `/contact`.
- On Contact, the selected products are prefilled as removable chips and included in the message.

### About page
- Header
- Story: decades of experience, Chhota Udepur, ~200 km of forest
- Values (Quality & Transparency, Identification, Responsible Sourcing, Long-term Relationships)
- Sourcing journey (reuses the Journey component)
- Collection centre + Ahmedabad office
- Enquiry banner
- **Copy only from the client docs.**

### Contact page
- **Form fields:**
  - Name*, Company, Email*, Phone/WhatsApp*, Country, City
  - Enquiry type (Product enquiry / Custom formulation / Sample request / Other)
  - Products (from the enquiry list, editable), Quantity/Requirement, Message*
  - A honeypot field for spam
- **Submission:** sent to Web3Forms by fetch. Clear success and error states. Without JS, the form posts normally to Web3Forms with a redirect back to `/contact?sent=1`.
- **Also on the page:** both offices with map links, email, and a WhatsApp button (`wa.me`, *number TBD*).

### Shared
- Header nav: Products → `/botanical-raw-materials`, About, Contact. The Home anchors stay.
- `site.ts` config holds: email, WhatsApp number (TBD), Web3Forms access key (TBD).

## Constraints
- Same stack, tokens and placeholder-image approach as Phase 1.
- **The Web3Forms access key** must be created by Niraj at web3forms.com with the destination email. Until then the form runs in **demo mode**: it validates, shows success, and logs instead of sending, with a visible note in dev only.

## Left to the builder
- Exact animation timings within the ranges above, card layout details, and filter UI styling.
- Which placeholder illustrations to reuse or generate for About.
- The exact wording of the page intros, drawn from the client docs.
