# Wine&Dine — All Mocks Review Report

**Date:** 30 December 2026 · **Scope:** Full website mockup, 3D viewer previews, hero 3D generations, model photos, ad prototype frames, all 3 videos, mobile view (390px)
**Evidence sheets:** `review-tmp/sheet-*.jpg` (viewer, models, ad-prototype, hero-evolution, videos, mobile)

**Verdict key:** ✅ OK · ⚠️ Minor improvement · ❌ Major improvement needed · 🗑 Superseded (archive/delete)

---

## 1. Verdict summary

| # | Mock / Asset | Verdict |
|---|---|---|
| 1 | Full website mockup (`full-mockup.png`, 1300×9804) | ⚠️ Structure OK, **file outdated + stitch defects** |
| 2 | 3D hoodie viewer previews (`preview3d-*.png`) | ⚠️ Model OK, **screenshots outdated (old HOODLAB brand)** |
| 3 | Model photos (black / maroon / olive+navy) | ✅ OK — best assets on the site |
| 4 | Size-chart modal preview | ✅ OK |
| 5 | Hero 3D — latest ad version (`preview-ad3d3-*`, `wine-and-dine-ad-3d.mp4`) | ❌ **Boy too small/occluded by SVG hoodie** |
| 6 | Hero 3D — old generations (`preview-hero3d*`, `car*`, `up*`, `v2-*`) | 🗑 Superseded |
| 7 | Ad prototype frames 01/02 (seated, step-out) | ❌ **Hoodie spelling wrong** — not publishable |
| 8 | Ad prototype frame 03 (walk & wave) | ✅ OK (spelling correct) |
| 9 | Ad end card (04) | ✅ OK — perfect |
| 10 | Concept video (`wine-and-dine-ad-concept.mp4`) | ⚠️ Looks real, but zoom-only motion + spelling flaw in shots 1–2 |
| 11 | Old 3D video (`wine-and-dine-hero.mp4`) | 🗑 Superseded (rejected earlier) |
| 12 | Mobile view (hero / 3D studio / models) | ❌ **3D studio broken on mobile**, hero contrast issues |
| 13 | Website sections: On Model, Print Lab, Testimonials, FAQ, Order form, Footer | ✅ Mostly OK (small fixes below) |

---

## 2. Detailed findings

### 2.1 Full website mockup — `hoodlab-masterpiece/full-mockup.png`
- **Structure/layout:** All 12 sections present and premium (hero → 3D studio → 2D studio → collection → on-model → process → print lab → stats → testimonials → FAQ → order → footer). ✅
- **❌ File is outdated:** made before the city-backdrop hero upgrade — hero in the mockup shows an empty dark background with no 3D car/boy, which no longer matches the live site.
- **⚠️ Stitch defects in the file itself:** a duplicated hero fragment strip (repeated "STREETS / Upload your logo…" text + lime line) between hero and 3D section; custom-cursor lime pills captured inside screenshots; stat counters frozen mid-animation (values differ from hero stats).
- **⚠️ Light-section contrast bug (visible in slice 4):** "IDEA TO DOORSTEP *in 3 steps*" — lime italic text on cream background is almost unreadable. Same for the "+ HOW IT WORKS" label.
- **Fix:** regenerate the full mockup after the P1 fixes below, with cursor hidden and counters at final values.

### 2.2 3D hoodie viewer — `preview3d-front/back/maroon/price.png`
- **❌ All screenshots show old brand "HOODLAB"** (top-left badge + hoodie text) — these were taken before the Wine&Dine rebrand. Retake all 4 with current build before sharing anywhere.
- **Functionality shown working:** colour swatches, Center/Chest/Back placements, live Rs. 2,499 price + Add to Cart, Auto-Spin/Size Chart/Reset buttons. ✅
- **⚠️ Model polish:** sleeve-to-shoulder seams still visible (sleeves look slightly detached); back view hood reads as a flat lump; maroon/red colour washes bright under studio light; kangaroo pocket is faint on some colours.
- **❌ Mobile (390px) is the biggest viewer problem:** hoodie fills the whole card and is cropped at top/sides, HUD buttons become huge circles, colour-dot row overflows off the right edge, control panel covers the hoodie's lower half. Needs responsive camera distance + compact mobile HUD.

### 2.3 Model photos — `images/model-*.jpg`
- ✅ **Best assets on the site.** Realistic South Asian models, blank hoodies (no wrong branding), premium studio lighting. On-model cards (desktop) crop nicely with readable price labels.
- ⚠️ Mobile card capture showed the first card cropped at the head — verify live scrolling; adjust `object-position` if heads cut on small screens.

### 2.4 Size chart
- ✅ Clean and readable: XS–3XL with chest/length/fit, M highlighted, kids sizes note. Minor: ruler/kid emojis feel slightly unprofessional — optional replace with plain text.

### 2.5 Hero 3D (all generations)
- **Latest ad version (current live):** city buildings + streetlights + wet road give the Islamabad-night look ✅, wine-red car with door lettering ✅, boy's white printed hoodie visible in step-out frames ✅.
- **❌ Main problem — occlusion:** the hero boy walks behind the big SVG hoodie on the right side of the hero, so in several moments (incl. the wave in `wine-and-dine-ad-3d.mp4` ~13s) only his legs/arm peek out. On mobile he is mostly hidden behind the CTA buttons.
- **⚠️ Backdrop busyness:** bright building windows sit directly behind the headline/paragraph on mobile, hurting text contrast. Streetlight glow orbs look like floating yellow dots.
- 🗑 Older generations (`preview-hero3d*`, `preview-car1–3`, `preview-up*`, `preview-v2-*`) are superseded — archive or delete to avoid confusion. Duplicate burst folders (`preview-ad3d4-*` = same build as ad3d3, from an interrupted run) should also be cleaned.

### 2.6 Ad prototype frames + concept video
- **01-seated ❌:** hoodie print is covered by the steering wheel/arm and reads wrong ("Wine&Line"-like). Not usable publicly.
- **02-stepout ❌:** print clearly misspelled **"Wirie&Dine"**. Composition/face/car otherwise excellent.
- **03-walk ✅:** print spelling correct ("Wine&Dine"), wave pose and street scene are the strongest frame.
- **04-endcard ✅:** perfect spelling, correct WhatsApp 0314 9783282.
- **Concept video:** uses frames 01–02, so it inherits the spelling errors; motion is zoom/pan only (no real walking). OK as an internal concept, **do not publish as-is**. The real-shoot plan replaces it with filmed footage of the actual hoodie.

### 2.7 Videos
| Video | Verdict |
|---|---|
| `wine-and-dine-hero.mp4` (old 3D) | 🗑 Superseded — boy/car tiny in bottom strip |
| `wine-and-dine-ad-concept.mp4` (prototype stills) | ⚠️ Internal concept only (spelling + zoom-only) |
| `wine-and-dine-ad-3d.mp4` (latest 3D) | ⚠️ Loop/storyboard correct, but boy occluded by SVG hoodie at key moments |

### 2.8 Website sections (from full mockup)
- ✅ On Model, Print Lab cards, Testimonials, FAQ accordion, Order form, Footer — layout and readability good on desktop.
- ⚠️ "IDEA TO DOORSTEP in 3 steps" lime-on-cream headline unreadable (see 2.1).
- ⚠️ 2D Studio preview panel: hoodie graphic sits small at the top with a large empty grid below — centre and scale up the preview.
- ⚠️ Collection cards: plain line-art SVG hoodies; the **Zip-Up card shows a pullover shape with no zipper**, which misrepresents the product. Consider product/model photos per card.
- ⚠️ Order form style dropdown text clipped ("Classic Pullover — Rs. 2,4…") — shorten label.
- ⚠️ Placeholder email **hello@winedine.pk** still visible in footer — replace with real business email before launch.
- ⚠️ Stats/testimonials are placeholder content (counters differ between hero and stats band in captures) — verify final counter values match, swap in real reviews over time.
- Minor: process-step icons are emoji (🎨🖨🚚) — acceptable, custom icons would feel more premium.

### 2.9 Technical checks
- Site + model images serve correctly (HTTP 200).
- WhatsApp links point to 923149783282. ✅

---

## 3. Priority fix list

### P1 — Must fix before public launch/sharing
1. **Hero 3D boy visibility:** bigger boy, walk path clear of the SVG hoodie, longer front-facing wave (the already-approved Option 1).
2. **Mobile 3D studio:** responsive camera distance so the hoodie fits, compact HUD, no colour-row overflow.
3. **Retake 3D viewer screenshots** with Wine&Dine branding (current files say HOODLAB).
4. **Prototype frames 01/02 spelling:** do not publish; either regenerate with correct text or rely on the real shoot. Frame 03 + end card are safe.
5. **Real business email** to replace hello@winedine.pk.
6. **Darken building windows behind hero text** (esp. mobile) for readability.

### P2 — Should fix (polish)
7. Lime-on-cream headline contrast in "How it works" section.
8. 2D studio preview: centre/scale hoodie, reduce empty space.
9. Collection cards: zipper detail on Zip-Up; consider photo cards.
10. Order-form dropdown label clipped — shorten text.
11. 3D viewer model: soften sleeve seams, back-hood shape, red/maroon washout.
12. Verify stat counters end at the same values as hero stats; plan real testimonials.

### P3 — Cleanup
13. Archive/delete superseded mocks: `preview-hero3d*`, `preview-car*`, `preview-up*`, `preview-v2-*`, duplicate `preview-ad3d4-*` bursts, `cand/` stock candidates, old `wine-and-dine-hero.mp4`.
14. Regenerate `full-mockup.png` after P1/P2 fixes (hide cursor, settled counters, no duplicate strip).

---

## 4. Bottom line
**Desktop website: ~85% launch-ready.** Design, sections, cart/WhatsApp flow and model photos are strong.
**Not ready yet:** mobile 3D studio, hero-boy visibility, outdated HOODLAB screenshots, prototype ad spelling, placeholder email, and the full-mockup file itself.
Fix P1 (est. one working session), then P2 polish, then regenerate all mock screenshots as the final launch set.
