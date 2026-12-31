# Wine&Dine® — Deploy Guide (Ready-to-Deploy Package)

This folder (`hoodlab-masterpiece/`) is a **complete static website**. It deploys as-is to Vercel, Netlify, Cloudflare Pages, or any static host. No build step.

## Files
| File | Purpose |
|---|---|
| `index.html` | The whole storefront (South Asian couple catwalk hero, 3D viewer, 2D studio, cart, order form) |
| `hoodie3d.js` | 3D hoodie viewer (Three.js, locally bundled) |
| `couple3d.js` | South Asian couple catwalk hero animation |
| `vendor/three.module.min.js` | Local Three.js dependency for the 3D studio |
| `images/model-*.jpg` | On-model photos |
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
From the project root (`/home/user`):
```
python3 tests/run_tests.py
```
Spins up a local server on port 8011 and runs the full Playwright suite (desktop + mobile): page load, 3D canvases, studio interactions, cart→order→admin flow, size chart, overflow and link checks. Exits non-zero on any failure. Optional env: `TEST_BASE_URL=http://localhost:8000` to test a deployed URL instead.

## Local preview
```
cd hoodlab-masterpiece && python3 -m http.server 8000 --bind 0.0.0.0
```
