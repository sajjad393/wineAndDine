# Wine&Dine — Full UI/UX Audit

**Date:** 31 December 2026
**Subject:** `website/` storefront (index.html + hoodie3d.js + hero3d.js + admin.html)
**Live URL checked:** https://wine-and-dine-rho.vercel.app/
**Evidence:** `docs/ui-audit/*.png` (rendered in headless Chromium from this repo build)

---

## Revision log

### 31 Dec 2026 — Session 1 fixes applied ✅
Committed to `website/index.html` and `website/hoodie3d.js` on this branch, then re-verified in headless Chromium.

| Fix | Change |
|---|---|
| No-JS / JS-error blank page | `html.js` class gates the hidden `.reveal` state; `<noscript>` style; `#loader` now self-hides with a CSS animation fallback |
| Mobile 3D scroll trap | `.stage3d-wrap{touch-action:pan-y}`; plain wheel no longer `preventDefault`s (Ctrl/Cmd+wheel zooms); hint copy updated |
| Invisible keyboard focus | Global `:focus-visible{outline:2px solid var(--lime)}` (dark green on cream) |
| Unlabeled controls | `for=` on all 5 form labels, `aria-label` on the 3D text input, `aria-label` on every icon button (burger, cart, qty +/−, both close buttons, zoom +/−) |
| Dev-only 3D fallback copy | Rewritten to a production message with a link to the studio |
| Placeholder email | Footer address is now `mailto:` |
| Anchor offset | `html{scroll-padding-top:84px}` |
| Reduced motion | `@media (prefers-reduced-motion:reduce)` block (marquee/cursor/animations/transitions/smooth-scroll) |
| Zoom discoverability | New floating ＋/－ control on the 3D stage (40 px), wired in `hoodie3d.js` |

**Re-verified after the fixes:** no-JS → loader `display:none`, `.reveal` opacity 1, H1 rendered (497 px); `touch-action:pan-y`; `scroll-padding-top:84px`; all 9 inputs labelled; mailto present; fallback copy updated; 3D canvas live; **0 console/page errors**; keyboard focus outline `2px rgb(214,255,63)` on nav links; anchor landing `sectionTop=84, navBottom=73, hidden=0`; plain wheel not default-prevented (page scrolls), Ctrl+wheel default-prevented (zooms); reduced-motion → marquee `animation:none`, `scroll-behavior:auto`, cursor hidden; **no horizontal overflow at 320/360/390/414/600/768/834/1024/1280/1440/1920**.

**Still open:** P0-5 (redeploy), P1-3, P1-5, P1-7, P1-8 (swatches 23 px, burger 22 px), P1-9, all P2/P3.

### 31 Dec 2026 — Session 2 fixes applied ✅
Accessibility & mobile pass, on `website/index.html` and `website/admin.html`, re-verified in headless Chromium.

| Fix | Change |
|---|---|
| Contrast (P1-7) | `.pcard .pr s` `#666` → `#8a8a90` (**3.03 → 6.12:1**); `.step .num` stroke `#c9c2a8` → `#8f8871` (was 1.6:1) |
| Hero fold (P1-9) | hero padding 158/90 → 118/78; desktop hero 1118 → **1045 px**, CTA now at y 797 (was 858, fold 900); mobile hero 1391 → **1330 px**, CTA y 578 |
| 3D control bar (P2-1) | new `.bar3d-scroll` wrapper — desktop `display:contents` (bar unchanged 595×178), mobile becomes a **40 px horizontal scroll strip** with a full-width Add button below (was 312×225, 6 rows, 37.5 % of the stage) |
| Mobile HUD | `.hud .tag3d` hidden and `.hud-btn` 10 px/11.5 px with a 40 px minimum → HUD 320×76 (3 rows) → **320×40 (2 rows)** |
| Touch targets (P1-8) | burger 22×28 → **40×40**; `.pill` 11 px and `.view-toggle button` 12 px type; small targets at 390 px **71 → 29** |
| Dialogs (P2-3) | `#sizeModal` and `#drawer` get `role="dialog"` + `aria-modal="true"` + `inert` when closed, a `trapTab` focus trap, Escape-to-close and focus restore to the trigger |
| Admin mobile (P1-3) | `#tblWrap{overflow-x:auto}` + `table{min-width:620px}` — no more page overflow at 390 px; note rewritten to say cloud orders need an authenticated admin |

**Re-verified after the fixes:** **0** horizontal-overflow widths from 320 → 1920 px; **0** page/console errors; desktop 1440×900 — hero 1045, CTA y 797, stats y 900, stage 1192×700, HUD 1154×39, bar 595×178, `.zoom3d` 40×88; mobile 390×844 — hero 1330, CTA y 578, stage 342×600, HUD 320×40, bar strip 286×40 (`scrollWidth` 993) with the Add button full-width; admin 390 px — `pageOverflow:false`, table 620 px inside a scroll container; both dialogs report `role=dialog`/`aria-modal`, are `inert` while closed, keep **6/6** tabs inside while open, and return focus to the trigger on Escape.

**Measurement note:** the earlier `.chip small` 3.03:1 reading was a sampling artefact — the chip sits on `rgba(20,20,22,.85)`, where `#9a9aa3` measures **7.09:1**. Likewise the `.stage-note` reading of 2.95:1 comes from the audit walking past `.stage`'s gradient background; rendered against the real dark stage it is ≈5.5:1. Neither is a live failure.

**Still open:** P1-3 (Supabase read), P1-5, P1-8 (remaining: `.sw3` 28–31 px, `.logo` 36 px, `.cart-btn` 38 px), P1-9 (stats row sits on the fold), P2-2, P2-4…P2-12, all P3.

### 31 Dec 2026 — Deployed to production ✅
Branch `arena/eace90fa-wineanddine` pushed to `sajjad393/wineAndDine` and deployed to the existing Vercel project **`wine-and-dine`** (`prj_WnVPi36TDcMS6svFtX9qREBGzJQ0`, root directory `website`, no build step).

| Deployment | Commit | State |
|---|---|---|
| `dpl_D91Mvs8FoHtNyFZpXa9G1iEXJfhT` | `afb9a74` (Session 2) | READY · promoted |
| `dpl_HXTcYoUuWQ4m8wEBSHBFbBQ6aWeV` | `fb1fda4` (counter clamp) | READY · promoted · **current** |

`wine-and-dine-rho.vercel.app` is aliased to the current deployment (Vercel `readySubstate: PROMOTED`).

**Live re-checked after the deploy:** the page now serves the new 3D fallback copy (*"3D preview isn't available in this browser… go to the Design Studio"*) and the new gesture hint (*"Pinch / Ctrl + scroll to zoom"*) — both Session 1 changes that were absent before. The old build's stats band (which rendered implausible values) is replaced by the repo's 5,400+ / 120+ / 2,300+ / 98% counters.

**One extra fix found while verifying the deploy:** the count-up used `Math.min((t-t0)/1600, 1)`. On a clock where the `requestAnimationFrame` timestamp predates `t0`, progress goes negative and the band renders values like **−8,667+ hoodies / −157%** — which is exactly what the live page showed. Clamped to `[0,1]` (`fb1fda4`); the live band now reads `0+` in that environment and counts 0 → 5,400 in a real browser (verified in Chromium).

---

---

## 0. Method & limitations

| What was done | How |
|---|---|
| Rendered the real page in headless Chromium | Repo `website/` served locally; Three.js vendored from npm (`three@0.160.0`) because the sandbox cannot reach jsdelivr/Vercel. Both 3D scenes rendered for real (verified non-black pixels in the WebGL canvas). |
| Responsive sweep | 320, 360, 390, 414, 600, 768, 834, 1024, 1280, 1440, 1920 px — horizontal overflow, off-canvas elements |
| Mobile ergonomics | 390×844 — touch-target sizes, font sizes, 3D stage/HUD/control-bar geometry |
| Accessibility | DOM/ARIA inventory, label associations, focus styles, landmarks, computed + rendered-pixel colour contrast, motion handling |
| Interaction testing | Colour sync, text sync, placement/view, quantity + discount math, print-method pricing, size chart, collection→studio, add-to-cart, cart badge/drawer/subtotal/remove, checkout→WhatsApp, order form, cart persistence across reload, admin |
| Error monitoring | console errors/warnings, page errors, failed requests, HTTP ≥ 400, broken anchors/images, duplicate IDs |
| Live content | `fetch` of the deployed URL for content comparison |

**Not tested:** real-GPU frame rates, real WhatsApp hand-off, actual visual quality of the 3D models (no vision in the audit environment), non-Chromium browsers, screen-reader announcements, Supabase mode (not configured).

---

## 1. Verdict

**Design 9/10 · UX 7/10 · Accessibility 4.5/10 · Performance 6.5/10 · Content/Trust 6/10 → overall ≈ 7.5/10.**

The storefront is genuinely premium: cohesive lime/cream/ink design system, strong typography, a real 3D product viewer, a working design studio, and a complete cart → WhatsApp → admin pipeline with **zero console errors and zero failed requests**. Nothing is broken in the functional sense.

The gaps are concentrated in three places:
1. **Accessibility** — unlabeled inputs, invisible keyboard focus, no ARIA/landmarks, no reduced-motion support, two contrast failures.
2. **Mobile 3D ergonomics** — the 3D stage captures touch/wheel and blocks page scrolling, and its control bar eats 37.5% of the stage.
3. **Production hardening** — no-JS blank page, dev-only fallback copy, unminified Three.js, oversized images, placeholder contact/review data, and a deployed build that does not match this repo.

---

## 2. What is working well (verified)

- **No layout overflow at any width** from 320 → 1920 px (`scrollWidth == clientWidth` everywhere). The rotated marquee/ghost type are clipped by `overflow-x:hidden`, not by accident.
- **Both 3D scenes render** (hero WebGL canvas + 3D viewer canvas present; viewer canvas 17.4% non-black pixels, σ=28 → real geometry, not a blank context). Loader hides correctly; fallback stays hidden.
- **State sync across the three surfaces works:** studio swatch → hero SVG + 3D fabric; studio text → hero SVG + 3D print; placement → front/back view + note; quantity/discount → 3D price readout.
- **Pricing logic is correct:** qty 5 → −10% (Rs. 2,249), 10 → −15% (Rs. 2,124), 25 → −25% (Rs. 1,874); Screen Print −Rs. 200, Embroidery +Rs. 800; totals = per × qty, rounded with `en-PK` grouping.
- **Cart → order → WhatsApp round-trip works:** badge, drawer, subtotal, remove, `localStorage` persistence across reload, order ID, pre-filled WhatsApp message with correct line items and total, success message on the enquiry form.
- **Size chart** opens, renders 7 rows, selects a size, updates the studio pill, and closes on Escape.
- **SEO basics present:** descriptive title, 159-char meta description, `lang="en"`, viewport, SVG favicon, robots.txt, sitemap, branded 404, all nav anchors resolve, all images have alt text, no duplicate IDs.
- **Motion is mostly tasteful** and the hero 3D honours `prefers-reduced-motion` and pauses off-screen.

---

## 3. Findings

### 🔴 P0 — Launch blockers

**P0-1 · No-JS (or any early JS error) leaves a blank page.** — ✅ FIXED
`.reveal{opacity:0}` is the default and only JavaScript adds `.in`. The preloader is also hidden only by JS (`window load` + a 2.6 s fallback timer). There is no `<noscript>`. With JS disabled, the user sees the loader and **none of the page content** — every section below the hero is invisible even though it is in the DOM. One early exception in the inline script (e.g. a null `#textInput`) would also permanently hide the page.
*Fix:* add a `<noscript><style>.reveal{opacity:1;transform:none}#loader{display:none}</style></noscript>`, and gate the reveal observer so a failure can't blank the page (or set `.reveal{opacity:1}` and opt *in* to hidden via a `.js` class on `<html>`).

**P0-2 · The mobile 3D stage is a scroll dead-zone.** — ✅ FIXED
`.stage3d-wrap{touch-action:none}` plus pointer handlers for rotate and a `wheel` handler with `preventDefault()` means: a touch that starts on the 600 px-tall stage cannot scroll the page, and the mouse wheel over the stage zooms the hoodie instead of scrolling. On a 390×844 phone the stage is ~70% of the viewport, so users get stuck on it.
*Fix:* `touch-action: pan-y` (allow vertical scroll, keep horizontal drag for rotate), and only `preventDefault()` the wheel when the user is actually zooming (e.g. with a modifier key, or after the first drag), or move zoom to pinch/buttons.

**P0-3 · Keyboard focus is effectively invisible on dark backgrounds.** — ✅ FIXED
No `:focus-visible` styling exists anywhere. Measured: nav links get `outline: auto 1px rgb(16,16,16)` on a `#0a0a0b` background (invisible); `.hud-btn` gets a 3 px **black** outline on `rgba(14,14,16,.78)` (invisible). This fails WCAG 2.4.7 Focus Visible for every dark-surface control.
*Fix:* a global `:focus-visible{outline:2px solid var(--lime);outline-offset:2px;border-radius:…}` (and keep the default for lime/white surfaces).

**P0-4 · Form controls are unlabeled.** — ✅ FIXED
None of the inputs/selects/textarea have an associated `<label for>` or `aria-label`. The `.flabel` elements are plain labels without `for`, and the studio controls (`#textInput`, `#text3d`, `#fStyle`, `#fQty`, `#fDesign`) are labelled only by placeholder or a sibling text node. Screen readers announce "edit text" with no context. Fails WCAG 3.3.2 / 1.3.1.
*Fix:* add `for`/`id` pairs (or `aria-label`) to all 9 controls.

**P0-5 · The deployed site is not this repo.** — ✅ FIXED (redeployed 31 Dec 2026)
The live page's animated counters were captured at ~25,180+ hoodies / 560+ cities / 10,726+ reviews / 457% would-order-again, while `index.html` in this repo says 5,400+ / 120+ / 2,300+ / 98%. The live build is a different revision (and its "457% would order again" is not a plausible metric).
*Fix:* confirm which build is authoritative and redeploy `website/`; make the stats band and hero stats read from one source.

---

### 🟠 P1 — High impact

**P1-1 · No `prefers-reduced-motion` support in CSS; two endless auto-animations.** — ✅ FIXED
The marquee (`mq 20s linear infinite`), hero chips (`floaty`), the spinning badge, the scroll-hint drip, the cursor ring and the 3D auto-spin all run forever with no pause control. The hero 3D *does* honour reduced motion, but `hoodie3d.js` does not, and there is no CSS `@media (prefers-reduced-motion: reduce)` block. The marquee alone fails WCAG 2.2.2 (Pause/Stop/Hide) and the whole page misses 2.3.3.
*Fix:* one media query zeroing `animation-duration`/`transition-duration` and disabling auto-spin; add a pause button on the marquee.

**P1-2 · The 3D fallback message is a development artifact.** — ✅ FIXED
Shown copy: *"3D needs the live preview. Your browser couldn't load the 3D engine here. Open this page through the Live Preview link (not the file preview)…"*. On a production domain this is confusing and exposes the tooling. It also appears whenever WebGL is unavailable, with no graceful alternative (e.g. the 2D studio preview).
*Fix:* rewrite to *"3D preview isn't available in this browser — you can still design in the studio below,"* with a link to `#design`.

**P1-3 · Admin dashboard is not mobile-friendly and never sees cloud orders.** — ⚠️ PARTIAL (mobile overflow fixed; still localStorage-only)
At 390 px the orders table is 448 px wide → 76 px of horizontal page overflow (`scrollWidth 466` vs `390`), and there is no scroll container or card layout. Separately, `admin.html` reads only `localStorage` — once Supabase is connected, customer orders will POST to the cloud but the admin will still show nothing. It also has no authentication (acceptable only because it is local-only today).
*Fix:* wrap the table in `.table-scroll{overflow-x:auto}` or render cards on mobile; have admin read from Supabase when configured; add a basic auth gate if it stays public.

**P1-4 · Contact details are placeholder/incorrect.** — ✅ FIXED (mailto; real address still needed)
`hello@winedine.pk` is rendered as `<a href="#order">hello@winedine.pk</a>` — clicking it scrolls to the order form instead of opening mail. `WD_CONFIG.email` exists but is never used. Phone/WhatsApp is correct and consistent (923149783282).
*Fix:* `mailto:` link, real address, and use `WD_CONFIG.email` for the footer/contact.

**P1-5 · Asset weight.**
- `three.module.js` = **1.27 MB** unminified (the minified `three.module.min.js` is **670 KB**, −47%). The import map points at the unminified build.
- Model photos are 440 KB / 442 KB / 556 KB (1752×2336, 2048×2048) but render at **382×478** — roughly 4× more pixels than needed (~1.4 MB wasted).
- No `loading="lazy"`, no `srcset`/`sizes`, no `width`/`height` on `<img>`, no `preconnect`/`dns-prefetch` to the CDN.
*Fix:* point the import map at `three.module.min.js`; export 2× display-size images (or use `srcset`); lazy-load the On-Model images; add explicit dimensions; add `<link rel="preconnect" href="https://cdn.jsdelivr.net">`.

**P1-6 · Anchor navigation hides content under the fixed nav.** — ✅ FIXED
`scroll-padding-top` is `auto` and no `scroll-margin-top` exists. Clicking "Studio" lands the section at viewport y=0, so the top 73 px (including part of the section heading on the `padding-top:0` sections like FAQ/Order) sits underneath the 72 px fixed nav.
*Fix:* `html{scroll-padding-top:84px}` (or `section{scroll-margin-top:84px}`).

**P1-7 · Two colour-contrast failures.** — ✅ FIXED
- `.pcard .pr s` (the struck-through original price): **3.14:1** (`#666` on `#161619`) — fails WCAG 1.4.3 for small text.
- `.step .num` (the oversized 01/02/03): stroke `#c9c2a8` on `#fbf9f3` ≈ **1.6:1** — decorative, but it is the only visual carrier of the step order besides the heading.
Everything else measured comfortably passes (body 7.1:1, hero paragraph 7.1:1, cream paragraph 4.66:1, process text 5.1:1, FAQ answers 6.5:1, band 18.2:1).
*Fix:* old price → `#8a8a8a` or add `font-weight:600`; step number stroke → a darker tone or drop the numbers.

**P1-8 · Mobile touch targets are small.** — ⚠️ PARTIAL (69 → 29 under 40 px; `.sw3` 28–31 px, `.logo` 36 px, `.cart-btn` 38 px remain)
At 390 px, **69 interactive elements are under 40 px** in at least one dimension (mostly 32–38 px tall: pills, HUD buttons, quantity steppers, view toggles, logo). Two are genuinely tiny: colour swatches **23×23 px** (26 px when active) and the burger **22×28 px**. These pass the 24 px WCAG 2.5.8 minimum only via the spacing exception and fall well short of the 44 px guideline.
*Fix:* mobile min-height 44 px on `.pill/.hud-btn/.sw3/.qty-btn/.view-toggle button`; burger 44×44.

**P1-9 · Hero's primary CTA is below the fold at a common laptop size.** — ⚠️ PARTIAL (CTA now above the fold; the stats row sits on it)
Hero is **1118 px** tall at 1440 px wide; "Start Designing" sits at y 858–915 and the stats at 961–1028. On a 1440×900 (and worse on 1366×768) the main CTA is cut off and the proof stats are invisible.
*Fix:* reduce hero top padding (158 px) and/or the H1 size/line count so the CTA + one stat row sit above 900 px; drop the hero height to ~900 px.

---

### 🟡 P2 — Medium

**P2-1 · The 3D control bar is bulky and covers the product.** — ⚠️ PARTIAL (mobile collapsed to a 40 px scroll strip; desktop unchanged)
Desktop: **178 px tall × 595 px wide, 3 rows**, centred at the bottom of the 700 px stage = **25.4%** of the stage. Mobile: **225 px tall × 312 px, 6 rows** = **37.5%** of the 600 px stage, and the colour row alone is 233 px wide. The product is partially dimmed behind a frosted panel.
*Fix:* move the controls to a side panel on desktop (or a single scrollable row), and on mobile collapse them behind a "Customize" sheet/accordion so the hoodie gets the stage.

**P2-2 · Desktop 2D studio wastes 775 px.**
`.studio` is 1429 px tall (driven by the control panel) but `.stage` is only **654 px** and sticks to the top, leaving ~775 px of empty cream space under the hoodie preview. The preview SVG (503 px) is also small relative to the column (595 px).
*Fix:* make the stage fill the row height and scale the SVG up (or move some controls into the stage column).

**P2-3 · Dialog/drawer semantics and focus.** — ✅ FIXED
`#sizeModal` has no `role="dialog"`/`aria-modal`, no focus trap and no initial focus (Escape and overlay-click do work). `#drawer` has no `role="dialog"`, no focus trap, no Escape-to-close, and focus stays on the page behind it. Body scroll is locked (good) but focus isn't managed.
*Fix:* role/aria-modal, focus the panel on open, return focus on close, Escape closes the drawer.

**P2-4 · Cart usability.**
No quantity editing or "continue shopping" in the drawer; the footer (subtotal + Checkout) renders even when the cart is empty; the empty state is a text block with no CTA. Cart items can't be edited, only removed.
*Fix:* add a CTA in the empty state, hide/disable the footer when empty, add per-item qty steppers.

**P2-5 · Checkout pollutes the enquiry form.**
`checkout()` writes the entire WhatsApp order message into `#fDesign` ("Your design idea"). If the customer then submits the enquiry, the business receives a duplicated, badly formatted design brief.
*Fix:* don't pre-fill; at most put `Order ID: WD-100x` in a read-only note.

**P2-6 · Order IDs can collide.**
`wdOrderId()` = `1001 + orders.length`. After "Reset demo data", or with two open tabs, IDs repeat; the admin then has duplicate primary keys and `setStatus` updates the first match only.
*Fix:* `WD-` + timestamp/random suffix, or a monotonically increasing counter persisted separately.

**P2-7 · Forms are thin.**
No `autocomplete` (name/phone/email), phone is `type="text"` (should be `type="tel"` + `inputmode="tel"`), no inline validation beyond `required`, no disabled/loading state on submit, the success message is a static `display:block` that persists, and there's no error path if `window.open` is blocked (the user only gets a toast).
*Fix:* add attributes, an `aria-live` success region, a submitting state, and a visible fallback link if the popup is blocked.

**P2-8 · Page semantics.**
No `<main>` landmark (9 bare `<section>`s), no skip link, **zero ARIA attributes** in the document, no `aria-hidden` on decorative SVGs, and the heading outline mixes `h3` product names under an `h2`, then jumps back to `h2`. The cart drawer's `h3` and the modal's `h3` sit outside the main outline.
*Fix:* wrap content in `<main>`, add a skip link, `aria-label` the sections/nav, `aria-hidden="true"` on decorative SVGs.

**P2-9 · Type scale goes too small.**
Minimum font on the page is **9.5 px** (`.price3d small`), with 10–11 px used for `.hud .grp > span`, `.price-card small`, `.flabel`, `.chip small`, `.ctrl > label`. On a 390 px phone these are hard to read.
*Fix:* floor at 12 px for anything informational (keep 11 px only for purely decorative labels).

**P2-10 · Content/trust.**
Testimonials and stats are placeholders; there is no real review evidence, no address/hours, no delivery-charge estimate, no order tracking, no returns policy page, no privacy/terms, and no analytics. "Free exchange within 7 days" is promised in three places but never explained.
*Fix:* real reviews (with photos/orders), real contact block, a short shipping/returns section, and GA4/Meta Pixel when accounts exist.

**P2-11 · SEO/social.**
No `og:image`, no `twitter:card`, no canonical URL, no JSON-LD (`Organization`/`Product`/`FAQPage` — the FAQ is perfect for rich results), and the sitemap lists only `/`. `og:type` is `website`.
*Fix:* add the missing meta tags, a canonical, FAQPage + Organization JSON-LD, and include `admin.html` exclusion (already in robots).

**P2-12 · Security/ops headers.**
`vercel.json` only sets cache headers — no HSTS/CSP/X-Frame-Options/Referrer-Policy. Not critical for a static store, but cheap to add.
*Fix:* add a conservative CSP (`default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net`) and standard headers.

---

### ⚪ P3 — Polish

- The custom cursor ring runs a `requestAnimationFrame` loop on every `pointer:fine` device even when idle — gate it on movement.
- `scroll-behavior:smooth` is global and not disabled for reduced-motion users.
- `hero3d.js` keeps animating when the tab is hidden (only off-screen is handled) — add a `visibilitychange` check.
- `hoodie3d.js` creates object URLs for uploads and never revokes them.
- The marquee is duplicated in the DOM to loop; fine, but it isn't `aria-hidden`, so screen readers may announce the repeated string.
- `.foot-giant` is intentionally cropped with `translateY(18%)`; confirm that's the desired crop on all widths.
- `WD_CONFIG.email` is dead config.
- `prefers-color-scheme` is not handled (the brand is dark-only by design, but the cream sections are fine).

---

## 4. Functional verification — all passed

| Check | Result |
|---|---|
| Console errors / page errors / failed requests / HTTP ≥400 | **0** |
| Broken anchors, broken images, duplicate IDs | **0** |
| 3D hero + viewer canvases present and rendering | ✅ |
| Loader / fallback visibility | ✅ |
| Colour sync (studio ↔ hero ↔ 3D) | ✅ Black → Maroon `#7a1f24` everywhere |
| Text sync (studio ↔ hero ↔ 3D), uppercase transform | ✅ |
| Placement + front/back view + stage note | ✅ |
| Quantity 1 / 5 / 10 / 25 → 0 / 10 / 15 / 25 % discount, correct totals | ✅ |
| Print methods → DTF Rs. 2,499 · Screen Rs. 2,299 · Embroidery Rs. 3,299 | ✅ |
| Size chart open / 7 rows / select XL / Escape close | ✅ |
| Collection "Design →" loads style + price in studio | ✅ |
| Add to cart → badge, drawer, subtotal, localStorage | ✅ |
| Second item, remove item, subtotal recompute | ✅ |
| Checkout → order saved (`WD-1001`, correct total) + WhatsApp URL with items | ✅ |
| Cart persists after reload | ✅ |
| Enquiry form → order saved + success message + WhatsApp URL | ✅ |
| Auto-spin toggle, reset view, front/side/back API | ✅ |
| Horizontal overflow 320–1920 | ✅ none |

---

## 5. Key metrics

| Metric | Desktop 1440×900 | Mobile 390×844 |
|---|---|---|
| Document height | 9,867 px | 16,057 px |
| Horizontal overflow | none | none |
| Hero height | 1,045 px | 1,330 px |
| H1 size | 96 px | 46 px |
| Primary CTA viewport position | y 797–854 (fold 900) ✅ | y 578–705 (fold 844) ✅ |
| 3D stage / canvas | 1192×700 / 1190×698 | 342×600 / 340×598 |
| 3D control bar | 595×178 (3 rows, 25.4 % of stage) | 312×110 (40 px scroll strip + full-width Add) |
| 3D HUD | 1154×39 | 320×40 (2 rows) |
| 2D studio stage | 595×654 (775 px empty below) | 342×560 |
| Control panel | 571×1429 | 342×1887 |
| Min font size | 9.5 px | 9.5 px |
| Targets < 40 px | – | 29 |
| DOM nodes / inline CSS | 651 / 37.6 KB | 651 / 37.6 KB |
| JS weight | three 1.27 MB + 18 KB + 33 KB | same |
| Image weight | 1.44 MB (rendered at ~382×478 from 1752×2336) | same |

---

## 6. Recommended order of work

**Session 1 — unblock (≈2–3 h)**
1. `noscript` + `.reveal` opt-in fix (P0-1).
2. `scroll-padding-top` (P1-6) and `:focus-visible` (P0-3).
3. Mobile 3D: `touch-action:pan-y`, wheel no longer traps scroll (P0-2).
4. Label every form control (P0-4).
5. Rewrite the 3D fallback copy (P1-2); fix the email `mailto:` (P1-4).
6. Redeploy and confirm the live build matches the repo (P0-5).

**Session 2 — accessibility & mobile (≈3–4 h)**
7. `prefers-reduced-motion` block + marquee pause (P1-1).
8. Contrast fixes: old price, step numbers (P1-7).
9. 44 px mobile targets; collapse the 3D control bar into a sheet (P1-8, P2-1).
10. Dialog/drawer roles + focus management + Escape (P2-3).
11. Admin: table scroll container + Supabase read (P1-3).

**Session 3 — performance & growth (≈3 h)**
12. Minified Three.js, responsive/lazy images, dimensions, preconnect (P1-5).
13. Form attributes, submit state, `aria-live`, popup-blocked fallback (P2-7).
14. SEO/social/JSON-LD, security headers (P2-11, P2-12).
15. Cart polish, order-ID uniqueness, checkout no longer pre-fills the brief (P2-4/5/6).

**Session 4 — content & trust**
16. Real reviews, real contact/address, shipping & returns, delivery-charge estimate, analytics (P2-10).

---

## 7. Evidence images

| File | Shows |
|---|---|
| `docs/ui-audit/desktop-viewport.png` | Above-the-fold desktop: hero, nav, 3D CTA position |
| `docs/ui-audit/mobile-hero.png` | Mobile hero (46 px H1, CTA placement) |
| `docs/ui-audit/mobile-3d.png` | Mobile 3D stage — control bar occupying the lower 37.5 % |
| `docs/ui-audit/mobile-studio.png` | Mobile design studio |
| `docs/ui-audit/admin-mobile.png` | Admin table overflowing the 390 px viewport |

*(Rendered from this repo build; the deployed URL is a different revision — see P0-5.)*
