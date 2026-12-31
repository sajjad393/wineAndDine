# Wine&Dine® — Deploy Guide (Static-Photo Release)

This folder (`website/`) contains a static-site release. It can deploy as-is to Vercel, Netlify, Cloudflare Pages, or any static host. No build step. **Release approval for the current photo set and draft was recorded from the user in Arena on 2026-12-31.**

## Files
| File | Purpose |
|---|---|
| `index.html` | The static-photo storefront release (provisional stock-photo hero/showcase, photo studio, cart, order form) |
| `images/model-*.jpg` | Provisional Pexels photography; independent representation/consent verification is undocumented (see `../docs/image-credits.md`) |
| `admin.html` | Orders dashboard (reads orders — see *Orders & Admin* below) |
| `vercel.json` | Vercel config (clean URLs + caching) |
| `robots.txt`, `sitemap.xml`, `404.html` | SEO basics |

## Deploy to Vercel (recommended, ~5 minutes)
1. Create/push a Git repo containing this folder, **or** drag-and-drop this folder in the Vercel dashboard ("Add New → Project → Upload").
2. Framework preset: **Other**. Build command: **(none)**. Output directory: **this folder / `.`**.
3. Deploy. You get a `*.vercel.app` URL immediately.
4. *(Owner)* Add custom domain `winedine.pk` in Project → Settings → Domains, then add the DNS record Vercel shows at your registrar.
5. Note: the Vercel connector app must be turned **on** for this conversation before the agent can deploy via connector.

## Before going public (owner checklist)
- [x] Release approval recorded from the user in Arena on 2026-12-31 for the current photo candidates and this static-photo draft; independent representation/consent verification remains undocumented (see `../docs/image-credits.md`).
- [x] User approved commit, push, and deployment of this draft on 2026-12-31.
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
