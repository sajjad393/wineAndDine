# Wine&Dine® — Deploy Guide (Premium Editorial Release)

This folder (`website/`) contains a static site with no build step. **Release approval for the premium editorial redesign was recorded from the user in Arena on 2026-12-31.**

## Release status
- Design direction: warm ivory, ink, and deep wine; serif editorial headlines; asymmetric photography; restrained rules.
- Confirmed scope: Kids retains the original 2D fit illustration; decorative CSS animations and transitions are removed.
- Premium editorial redesign approval: recorded from the user in Arena on 2026-12-31; independent photo representation/consent verification remains undocumented.
- Photography remains provisional and is documented in `../docs/image-credits.md`.
- Fixed-brand correction approval: recorded from the user in Arena on 2026-12-31; editable text/artwork controls are removed.

## Files
| File | Purpose |
|---|---|
| `index.html` | Premium editorial storefront and photo customizer |
| `images/model-*.jpg` | Provisional Pexels photography; independent representation/consent verification is undocumented |
| `admin.html` | Orders dashboard with matching editorial styling |
| `404.html` | Editorial not-found page |
| `vercel.json` | Vercel config (clean URLs + caching) |
| `robots.txt`, `sitemap.xml` | SEO basics |

## Deploy to Vercel
1. Commit and push the approved redesign to the intended branch.
2. Use the existing `wine-and-dine` project, rooted at `website/`, or upload this folder as a static project.
3. Framework preset: **Other**. Build command: **(none)**. Output directory: **this folder / `.`**.
4. Deploy and verify the production URL. Add custom domain `winedine.pk` only when approved.
5. The Vercel connector app must be turned **on** for this conversation before the agent can deploy via connector.

## Release checklist for this redesign
- [x] Reviewed the premium editorial storefront, customizer, admin dashboard, and mobile layouts.
- [x] User approved commit, push, and deployment on 2026-12-31.
- [x] User approved the fixed-brand-only correction for commit, push, and deployment on 2026-12-31.
- [x] Kids scope confirmed: retain the original 2D Kids fit illustration; no child photo candidate is used.
- [x] Motion scope confirmed: remove all decorative CSS animations and transitions for the static presentation.
- [ ] Replace the placeholder email `hello@winedine.pk` (footer + `WD_CONFIG.email` in `index.html`) with the real inbox.
- [ ] Confirm WhatsApp number `923149783282` is the business WhatsApp Business number; set profile photo/catalogue in the WhatsApp Business app.
- [ ] Update `https://winedine.pk/` URLs in `robots.txt` / `sitemap.xml` if the final domain differs.
- [ ] Add Google Analytics 4 + Meta Pixel IDs when available (owner accounts).

## Orders & Admin (how ordering works now)
- **Today (no backend needed):** every checkout/enquiry generates an Order ID (`WD-1001…`), saves the order in the customer's browser, and opens WhatsApp with the full order text. Cart also persists across refreshes.
- **Admin:** open `/admin.html` on the same browser/device to see saved orders, change statuses (Received → Delivered), and export CSV. *(Local demo mode — a customer's orders live in their own browser until Supabase is connected.)*
- **Supabase switch-on (Phase 3 cloud mode):**
  1. Turn the **Supabase** app on; create a project.
  2. SQL: `create table if not exists orders (order_id text primary key, payload jsonb, created_at timestamptz default now());`
  3. Enable RLS and add a policy allowing `insert` for the `anon` role (restrict `select` to the owner later).
  4. In `index.html`, set `WD_CONFIG.supabaseUrl` and `WD_CONFIG.supabaseAnonKey`. Orders now POST to Supabase automatically on every checkout/enquiry — no other code change needed.

## Payments (manual first)
Checkout messages state COD / JazzCash / EasyPaisa. Share the JazzCash/EasyPaisa number in the WhatsApp reply, verify the screenshot, then mark the order **Design Approved** in Admin. A payment gateway (Phase 4b) needs business registration — only when volume justifies it.

## Automated tests
From the project root (`/home/user/wineAndDine`):
```
python3 tests/run_tests.py
```
Spins up a local server on port 8011 and runs the full Playwright suite (desktop + mobile): page load, local static photography, photo-studio interactions, cart→order→admin flow, size chart, overflow and link checks. Exits non-zero on any failure. Optional environment: `TEST_BASE_URL=http://localhost:8000` for an existing server and `CHROMIUM_EXECUTABLE=/path/to/chrome` for an existing browser binary.

## Local preview
```
cd website && python3 -m http.server 8000 --bind 0.0.0.0
```
