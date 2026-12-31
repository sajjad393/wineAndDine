# Wine&Dine — Website Development Plan (Phased)

**Business:** Wine&Dine — Custom Printed Hoodies, Islamabad, Pakistan
**Contact:** WhatsApp 0314 9783282 · wa.me/923149783282
**Date:** 30 December 2026 · **Status:** Planning document — phases to execute in order

> **How to read this plan:** Each phase has clear tasks, deliverables, a timeline, an approximate cost (PKR, to confirm locally), dependencies, and acceptance criteria ("done when…"). Do not skip Phase 1 launch blockers — they are cheap and fast. Later phases build on earlier ones.

---

## Phase 0 — Current state (already built) ✅

| Item | Status |
|---|---|
| One-page masterpiece website (hero, marquee, footer) | ✅ Done |
| Interactive **3D hoodie viewer** (360°, colour, Center/Chest/Back print, logo upload) | ✅ Done |
| Live price + Add-to-Cart inside 3D viewer | ✅ Done |
| 2D Design Studio (style, colour, text, font, print method, size, qty, bulk discounts) | ✅ Done |
| Cart drawer + WhatsApp checkout (order message to 923149783282) | ✅ Done |
| Hero 3D ad animation (wine-red car arrival, step-out, walk & wave, city backdrop) | ✅ Done (improved in P1 fixes) |
| Model photos (3), Size Chart modal, On-Model section | ✅ Done |
| Order enquiry form (WhatsApp) | ✅ Done |
| Pricing: Classic 2,499 · Oversized 2,999 · Zip-Up 2,799 · Kids 1,999 · Screen −200 bulk · Embroidery +800 | ✅ Live |
| Domain, hosting, real email, backend/database, online payment, admin panel | ❌ Not yet — Phases 1–5 |

**Known remaining items from the mocks review:** real business email (placeholder `hello@winedine.pk` still in footer), ad prototype frames 01/02 spelling (use frame 03 + end card only until a real shoot), full-mockup regeneration after P2 polish.

---

## Phase 1 — Launch Foundation (Week 1) · Priority: CRITICAL

**Goal:** Website publicly reachable at a real domain with a real email, and measurable.

| Task | Detail | Approx. cost |
|---|---|---|
| Buy domain | `winedine.pk` preferred (fallback `winedine.com.pk`) | ~Rs. 3,000–6,000/yr |
| Deploy website | Publish the current site to **Vercel** (free tier is enough to start). *Note: the Vercel app is currently off for this conversation — turn it on before use.* | Free (Hobby) |
| Professional email | `hello@winedine.pk` on the domain **or** a dedicated Gmail — replace the placeholder in the footer | Free–low |
| WhatsApp Business app | Profile photo (logo), catalogue with 4 styles + prices, quick replies (price, sizes, delivery, COD) | Free |
| Google Business Profile | "Wine&Dine Hoodies Islamabad" listing with photos + WhatsApp number | Free |
| Analytics | Google Analytics 4 + Microsoft Clarity (free heatmaps/recordings) | Free |
| Meta Pixel | Install for future Instagram/Facebook ads measurement | Free |
| Launch-blocker fixes | Real email in footer; regenerate `full-mockup.png`; quick P2 polish (lime-on-cream headline contrast, order-form dropdown label, 2D-studio preview centring) | Time only |

**Deliverables:** Live URL (e.g. winedine.pk), working email, WhatsApp Business profile, analytics dashboards.
**Done when:** Site loads on domain over HTTPS on mobile + desktop; a test order message reaches WhatsApp; analytics shows the visit.
**Dependencies:** Domain purchase (CNIC/payment method), owner confirms real email address.

---

## Phase 2 — Content & Trust (Weeks 1–2) · Priority: HIGH

**Goal:** Replace every placeholder with real proof so visitors trust and order.

| Task | Detail | Approx. cost |
|---|---|---|
| Real product photos | Each style × main colours, flat + on-model, printed samples (use the successful model-photo style already on site) | DIY ~Rs. 0 · Local shooter ~Rs. 15,000–30,000 |
| Real ad shoot (optional but powerful) | Film the storyboard in `wine-and-dine-ad-production-plan.md` — real South Asian model, real car, actual printed hoodie; shoot horizontal **and** vertical | DIY phone ~Rs. 0–5,000 · Shooter ~Rs. 15,000–30,000 |
| Vertical ad cuts | 9:16 versions of the ad for Reels/TikTok/WhatsApp Status | Time |
| Real testimonials | First 5–10 real customers: name, city, photo of delivered hoodie | Free (ask at delivery) |
| Stats accuracy | Replace demo counters with real order counts as they grow | Free |
| Delivery & payment info section | Cities served, COD, 2–4 day delivery, 7-day size exchange — already partly on site; expand | Free |
| Brand kit in Canva | Logo lockups, post templates, price-list graphic *(Canva app is connected)* | Free |

**Done when:** No placeholder text remains; every product card has a real photo; at least 5 real reviews live.
**KPIs:** WhatsApp inquiries/week, inquiry→order conversion %.

---

## Phase 3 — Ordering Backend (Weeks 2–4) · Priority: HIGH

**Goal:** Orders stop depending on manually copying WhatsApp messages — every order is saved, numbered and notified automatically.

| Task | Detail |
|---|---|
| Database | **Supabase** (turn the app on when starting this phase): tables for products, orders, order_items, customers. Free tier to start. |
| Order capture | Checkout form + cart save order to database **and** send the WhatsApp message (both channels) |
| Order IDs | Auto-generated (e.g. WD-1042) shown to customer + used in WhatsApp messages |
| Artwork uploads | Customer logo/photo upload stored securely per order (Supabase Storage) |
| Owner notifications | Instant email to owner inbox (**Gmail** connected) + WhatsApp summary for every new order |
| Cart persistence | Cart survives page refresh (localStorage) |

**Deliverables:** Orders table filling automatically; owner gets instant notification with full design details + artwork link.
**Done when:** A test order from a phone appears in the database within seconds, with artwork attached, and the owner is notified — without anyone copying/pasting.
**Approx. cost:** Free tiers to start; ~Rs. 0–2,000/mo at low volume.

---

## Phase 4 — Payments (Weeks 3–5, parallel) · Priority: MEDIUM

**Goal:** Customers can pay online; COD remains the default for Pakistan.

| Step | Detail |
|---|---|
| 4a. Manual mobile payment (immediately) | JazzCash/EasyPaisa numbers displayed at checkout; customer sends screenshot on WhatsApp; owner verifies. Zero setup cost. |
| 4b. Payment gateway (decision gate) | PayFast / Stripe etc. requires business registration + bank account. Start only when order volume justifies it. |

**Done when (4a):** Checkout shows payment options and the "paid" screenshot flow works end-to-end.
**Done when (4b, later):** A test card payment completes and the order is marked paid automatically.

---

## Phase 5 — Accounts, Tracking & Admin (Weeks 5–7) · Priority: MEDIUM

**Goal:** Customers can track orders; the owner runs the business from one dashboard instead of chat threads.

| Task | Detail |
|---|---|
| Customer accounts | Supabase Auth (email/WhatsApp OTP later): sign-up, order history, reorder same design |
| Order tracking page | Customer enters order ID → status: Received → Design Approved → Printing → Shipped → Delivered |
| Admin dashboard | Orders list with filters, status change (updates customer view), customer history, CSV export |
| Inventory | Hoodie stock by style/colour/size; low-stock warning |
| Price management | Change prices/discounts without editing code |
| Task tracking | Development/bug tasks managed in **Linear** (connected) |

**Done when:** Owner can run a full day's orders from the dashboard; a customer can track an order without messaging.
**Approx. cost:** Free tiers at launch volume; dev time is the main cost.

---

## Phase 6 — Marketing & Growth (Weeks 6–9) · Priority: MEDIUM

**Goal:** Steady orders without depending only on walk-ins/referrals.

| Task | Detail |
|---|---|
| SEO basics | Page title/meta, Google Search Console, keywords: "custom printed hoodies Pakistan", "hoodies Islamabad", "bulk team hoodies" |
| Content calendar | 3–4 Reels/week: printing process, before/after, customer deliveries, ad clips (Canva templates from Phase 2) |
| Vertical video ads | 9:16 cuts of the real ad shoot + 3D ad; test Rs. 500–1,000/day Meta ads with pixel data from Phase 1 |
| Bulk/corporate landing section | Teams, universities, cafés — volume pricing table + dedicated WhatsApp CTA (already −25% at 25+ pcs) |
| Seasonal campaigns | Winter peak + Eid gifting graphics/offers |
| Review loop | After delivery: polite WhatsApp ask → Google/Facebook review |

**Done when:** Organic + ad inquiries are trackable weekly; at least one campaign is profitable (ad spend < order margin).
**KPIs:** Visitors, inquiries, conversion %, cost per inquiry, repeat-order rate.

---

## Phase 7 — Automation & Scale (Weeks 9–12) · Priority: LOWER (scale-triggered)

| Task | Detail | Trigger |
|---|---|---|
| WhatsApp Business API | Automated order confirmations, status updates, broadcast offers | When manual messaging takes >30 min/day |
| Abandoned-cart follow-up | Polite WhatsApp reminder if checkout started but not sent | Phase 3 data shows drop-offs |
| Courier integration | TCS/Leopard/PostEx booking + tracking links in order status | When daily shipments grow |
| Loyalty/referral | Discount codes per customer, "buy 2 get…" winter offers | Repeat customers >20% |
| Performance & security | Speed audits, backups, uptime monitoring, privacy policy page | Before paid ads scale-up |

---

## Future (only if demand proves it)
- PWA / mobile app with saved designs
- AI design assistant (slogan/photo suggestions) inside the studio
- Team-store links for universities/companies (private bulk ordering page)

---

## Timeline overview

| Week | Phase | Focus |
|---|---|---|
| 1 | **1. Launch Foundation** | Domain, hosting, email, WhatsApp Business, analytics |
| 1–2 | **2. Content & Trust** | Real photos, testimonials, vertical ad |
| 2–4 | **3. Ordering Backend** | Supabase orders, notifications, artwork storage |
| 3–5 | **4. Payments** | JazzCash/EasyPaisa flow → gateway decision |
| 5–7 | **5. Accounts & Admin** | Tracking page, dashboard, inventory |
| 6–9 | **6. Marketing & Growth** | SEO, Reels, ads, bulk landing |
| 9–12 | **7. Automation & Scale** | WhatsApp API, couriers, loyalty |

## Budget summary (approximate, confirm before spending)
- **Launch (Phase 1):** ~Rs. 4,000–8,000 first year (domain) + free hosting/email/analytics tiers
- **Content (Phase 2):** Rs. 0 DIY phone — Rs. 30,000 with a local shooter
- **Backend/Admin (Phases 3–5):** Free tiers at low volume (~Rs. 0–5,000/mo); main cost is development time
- **Marketing (Phase 6):** Start Rs. 500–1,000/day test ads only after pixel + WhatsApp tracking work

## Risks & decisions needed from owner
1. **Real email address** — confirm or create (blocks Phase 1 footer fix).
2. **Domain name** — confirm `winedine.pk` availability/purchase.
3. **Payment method** — COD + JazzCash/EasyPaisa manual first; gateway only after business registration.
4. **Apps to turn on:** Vercel (Phase 1 deploy), Supabase (Phase 3). Canva, Gmail, Linear are already on.
5. **Photoshoot** — DIY phone vs hired shooter decision (Phase 2).

## Immediate next 7 days checklist
- [ ] Confirm real business email + buy domain
- [ ] Turn on Vercel → deploy current site → connect domain
- [ ] WhatsApp Business profile + catalogue setup
- [ ] Google Business Profile + Analytics + Clarity + Pixel install
- [ ] P2 quick polish sprint (contrast, dropdown label, studio preview)
- [ ] Regenerate full-mockup from live site
- [ ] Plan first real photoshoot (even DIY phone, Phase 2 checklist)

---
---

## Appendix A — Mocks Review Issues: Status & Phase Mapping

*Source: `wine-and-dine-mocks-review.md` (30 Dec 2026 full mock review). Every issue found there is tracked here so nothing is lost between the two documents.*

### P1 — Must fix before public launch

| # | Issue | Status (after P1 fix session) | Tracked in |
|---|---|---|---|
| P1-1 | Hero 3D boy too small / hidden behind SVG hoodie; wave unclear | ✅ **Fixed & verified** — boy scaled up when standing, walk path moved to centre-frame, long front-facing wave; updated `wine-and-dine-ad-3d.mp4` | Phase 0 (done) |
| P1-2 | Mobile 3D studio broken — hoodie cropped, HUD huge circles, colour row overflow | ✅ **Fixed & verified** — responsive camera distance by aspect ratio, compact mobile HUD/panel, hoodie now fits with print visible above panel | Phase 0 (done) |
| P1-3 | Viewer screenshots showed old "HOODLAB" brand | ✅ **Fixed** — all 4 previews retaken with Wine&Dine (`preview3d-front/back/maroon/price.png`) | Phase 0 (done) |
| P1-4 | Ad prototype frames 01/02 hoodie spelling wrong ("Wirie&Dine" / "Wine&Line"); concept video inherits it | ⚠️ **Open — do not publish frames 01/02 or the concept video.** Frame 03 + end card are safe. Replaced properly by the real shoot | Phase 2 (real ad shoot) |
| P1-5 | Placeholder email `hello@winedine.pk` in footer | ⚠️ **Open — pending owner's real email address** | Phase 1 (launch blocker) + Risks #1 |
| P1-6 | Bright building windows behind hero headline (esp. mobile) reduce text contrast | ✅ **Fixed** — building emissive dimmed (0.36 → 0.20) | Phase 0 (done) |

### P2 — Should fix (polish)

| # | Issue | Status | Tracked in |
|---|---|---|---|
| P2-1 | Lime-on-cream headline unreadable ("IDEA TO DOORSTEP in 3 steps" + section label) | Open | Phase 1 polish sprint |
| P2-2 | 2D Studio preview: hoodie small at top, large empty grid below | Open | Phase 1 polish sprint |
| P2-3 | Collection cards are plain line-art; Zip-Up card shows no zipper | Open | Phase 2 (real product photos) |
| P2-4 | Order-form dropdown label clipped ("Rs. 2,4…") | Open | Phase 1 polish sprint |
| P2-5 | 3D viewer model polish: sleeve–shoulder seams, back-hood lump, maroon rendering too bright/red | Open | Phase 1 polish sprint |
| P2-6 | Placeholder stats/testimonials; counter values differ between hero and stats band in captures | Open | Phase 2 (real testimonials + stats accuracy) |
| P2-7 | Full-mockup file outdated + stitch duplicate strip + cursor artifacts + mid-animation counters | Open | Phase 1 (regenerate after polish) + Immediate checklist |
| P2-8 | Process-step emoji icons (🎨🖨🚚) feel less premium than the rest | Open (minor) | Phase 2 (brand kit, Canva) |

### P3 — Cleanup

| # | Item | Status |
|---|---|---|
| P3-1 | Superseded mocks (old hero generations, duplicate bursts, rejected stock candidates) | ✅ **Done** — 48 preview files + stock folder archived to `archive-2026-12/` |

**Launch gate:** Website is public-ready when P1-4 is respected (don't publish the flawed frames), P1-5 is replaced with the real email, and Phase 1 deployment (domain/hosting) is complete. P2 items are scheduled inside Phases 1–2 above, not forgotten.

---

## Implementation Log — Automated Build, 30 Dec 2026

**Automated test suite: 12/12 PASS** (`tests/run_tests.py`, report in `tests/results.json`) — covers home/brand/links, hero + viewer 3D, studio sync, cart persistence, checkout→order→WhatsApp, size chart, enquiry form, admin + CSV, JS errors, mobile layout.

**Completed in code:**
- P1-1 Hero boy bigger + centre-frame walk + long front-facing wave; updated `wine-and-dine-ad-3d.mp4`
- P1-2 Mobile 3D viewer responsive camera + compact HUD/panel
- P1-3 Viewer screenshots retaken with Wine&Dine branding
- P1-6 Building windows dimmed twice (0.36 → 0.20 → 0.12 emissive)
- P2-1 Lime-on-cream contrast fixed (`.process` heading/kicker dark olive)
- P2-2 2D Studio preview enlarged (520px) and anchored; card fits content
- P2-3 Zip-Up collection card now shows zipper + pull tab
- P2-4 Order-form dropdown label shortened (no clipping)
- P2-5 Viewer lighting softened (exposure/key) and sleeve shoulders embedded
- P2-8 Process icons replaced with inline SVG (no emojis)
- **Phase 3 (client layer):** Order IDs (`WD-1001…`), orders saved on checkout + enquiry (localStorage), cart persists across refresh, WhatsApp messages include Order ID + payment note; Supabase REST sync activates automatically when `WD_CONFIG` is filled
- **Phase 5 (admin-lite):** `/admin.html` dashboard — order list, status pipeline, revenue stats, CSV export (local mode until Supabase is connected)
- **Phase 1/6 (deploy + SEO basics):** `DEPLOY.md`, `vercel.json`, `robots.txt`, `sitemap.xml`, branded `404.html`, meta/OG/theme-color/favicon in `<head>`

**Blocked on owner actions (cannot be automated):**
1. Real business email (replaces placeholder `hello@winedine.pk`) — Phase 1
2. Domain purchase + Vercel connection — turn the **Vercel** app on, then deploy per `DEPLOY.md`
3. Supabase project creation — turn the **Supabase** app on; SQL + config steps in `DEPLOY.md`
4. WhatsApp Business app profile/catalogue setup
5. Phase 2 real photoshoot + real testimonials (content only the business can supply)
6. Payment gateway registration (needs business documents) — manual JazzCash/EasyPaisa flow is already in the checkout messages

**Deploy-ready definition met:** the `hoodlab-masterpiece/` folder deploys today as a static site (Vercel/Netlify/any static host) with no build step; remaining items above are account/content steps, not code changes.

*Companion documents: `wine-and-dine-mocks-review.md` (mock audit) · `wine-and-dine-ad-production-plan.md` (real ad shoot plan)*
