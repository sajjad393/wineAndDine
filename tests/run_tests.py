#!/usr/bin/env python3
"""Wine&Dine automated test suite (Playwright).

Usage (from repo root):  python3 tests/run_tests.py
Env: TEST_BASE_URL=http://localhost:8000 to test a deployed URL instead of
spawning a local server on port 8011.
Exit code 0 = all checks passed, 1 = failures.
"""
import json, os, subprocess, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "website"
BASE = os.environ.get("TEST_BASE_URL", "").rstrip("/")

results = []
def check(name, fn):
    try:
        fn()
        results.append((name, True, ""))
        print(f"PASS  {name}")
    except Exception as e:
        results.append((name, False, str(e)[:300]))
        print(f"FAIL  {name} :: {str(e)[:200]}")

def expect(cond, msg):
    if not cond:
        raise AssertionError(msg)

def wait_http(url, tries=40):
    for _ in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status == 200:
                    return True
        except Exception:
            time.sleep(0.5)
    return False

def main():
    proc = None
    base = BASE
    if not base:
        base = "http://127.0.0.1:8011"
        proc = subprocess.Popen(
            [sys.executable, "-m", "http.server", "8011", "--bind", "127.0.0.1"],
            cwd=str(SITE), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if not wait_http(base + "/"):
            print("ERROR: local server did not start"); return 1
    print(f"Testing: {base}\n")

    from playwright.sync_api import sync_playwright
    errors = []
    try:
        with sync_playwright() as p:
            launch_options = {"args": ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]}
            if os.environ.get("CHROMIUM_EXECUTABLE"):
                launch_options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
            browser = p.chromium.launch(**launch_options)
            ctx = browser.new_context(viewport={"width": 1300, "height": 900})
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.goto(base + "/", wait_until="commit")
            pg.wait_for_timeout(4000)

            def t_home():
                expect("WINE" in pg.title().upper(), f"title missing brand: {pg.title()}")
                html = pg.content()
                expect("HOODLAB" not in html.upper(), "old HOODLAB brand still present")
                n = pg.evaluate("document.querySelectorAll('a[href*=\"wa.me/923149783282\"]').length")
                expect(n >= 2, f"WhatsApp links: {n}")
                bad_alt = pg.evaluate("[...document.images].filter(i=>!i.alt).length")
                expect(bad_alt == 0, f"images without alt: {bad_alt}")
            check("home/brand/links/images", t_home)

            def t_real_person_hero():
                expect(pg.locator(".hero-model img").count() == 1, "real-person hero photo missing")
                expect(pg.locator(".hero-model img").get_attribute("src") == "images/model-black.jpg", "wrong hero photo")
                expect(pg.locator(".hero-model img").evaluate("img => img.complete && img.naturalWidth > 0"), "hero photo did not load")
                expect(pg.locator(".hero-hoodie").count() == 0, "old illustrated hero still present")
                expect(pg.locator("#hero3dCanvas").count() == 0, "old hero canvas still present")
                expect("final mockup approval" in pg.locator(".hero-model-note").inner_text(), "mockup disclaimer missing")
                image_box = pg.locator(".hero-model img").bounding_box()
                note_box = pg.locator(".hero-model-note").bounding_box()
                expect(note_box["y"] >= image_box["y"] + image_box["height"] - 2, "hero caption is not below the photo")
                for selector in (".scroll-hint i", ".eyebrow i"):
                    animation = pg.locator(selector).first.evaluate("e => getComputedStyle(e).animationName")
                    expect(animation == "none", f"{selector} still animates: {animation}")
                expect("5,400" in pg.locator(".hero-stats").inner_text(), "hero static count missing")
            check("real-person hero above 3D/2D", t_real_person_hero)

            def t_viewer():
                pg.locator("#view3d").scroll_into_view_if_needed(); pg.wait_for_timeout(2200)
                expect(pg.locator(".stage3d-wrap canvas").count() >= 1, "3D viewer canvas missing")
                pg.click('.sw3[data-color="#7a1f24"]'); pg.wait_for_timeout(700)
                pg.click('.pill3d[data-place="back"]'); pg.wait_for_timeout(700)
                price = pg.locator("#price3d").inner_text()
                expect("Rs." in price, f"price3d: {price!r}")
                pg.click('.pill3d[data-place="center"]')
                pg.locator('button[onclick="goView(\'front\')"]').click(); pg.wait_for_timeout(500)
            check("3D viewer interactions", t_viewer)

            def t_text_color():
                expect(pg.locator("#textColors3d .text-color-preset").count() == 6, "3D text colour presets missing")
                pg.locator('#textColors3d .text-color-preset[data-tc="#ff7ac3"]').click()
                pg.wait_for_timeout(300)
                expect(pg.locator("#textColor3d").input_value() == "#ff7ac3", "preset did not update custom picker")
                expect(pg.locator(".stage .ptext").get_attribute("fill") == "#ff7ac3", "preset did not update 2D text")
                expect(pg.locator("#stage3d").get_attribute("data-text-color") == "#ff7ac3", "preset did not update 3D text")
                pg.locator("#textColor3d").evaluate("el => { el.value = '#123456'; el.dispatchEvent(new Event('input', {bubbles:true})); }")
                pg.wait_for_timeout(300)
                expect(pg.locator(".stage .ptext").get_attribute("fill") == "#123456", "custom colour did not update 2D text")
                expect(pg.locator("#stage3d").get_attribute("data-text-color") == "#123456", "custom colour did not update 3D text")
                expect("#123456" in pg.locator("#textColor3dName").inner_text().upper(), "custom colour label missing")
                pg.locator('#textColors .pill[data-tc="#ffffff"]').click()
                pg.wait_for_timeout(300)
                expect(pg.locator("#stage3d").get_attribute("data-text-color") == "#ffffff", "2D preset did not sync to 3D")
                expect(pg.locator("#textColor3d").input_value() == "#ffffff", "2D preset did not sync picker")
            check("3D text colour presets + custom picker", t_text_color)

            def t_studio():
                pg.locator("#design").scroll_into_view_if_needed(); pg.wait_for_timeout(900)
                pg.fill("#textInput", "TEST123"); pg.wait_for_timeout(600)
                txt = pg.evaluate("document.querySelector('.stage .ptext')?.textContent || ''")
                expect(txt.upper() == "TEST123", f"preview text: {txt!r}")
                pg.click("#qtyPlus"); pg.wait_for_timeout(400)
                expect(pg.locator("#qtyNum").inner_text().strip() == "2", "qty did not become 2")
            check("2D studio text + qty sync", t_studio)

            def t_cart_order():
                with pg.expect_popup(timeout=8000) as pop:
                    pg.get_by_role("button", name="Add My Design to Cart").click()
                # addToCart opens drawer (no popup expected) -> handle separately below
            # addToCart does not open a popup; do it directly:
            def t_cart():
                pg.get_by_role("button", name="Add My Design to Cart").click(); pg.wait_for_timeout(900)
                expect(pg.locator("#drawer.open").count() == 1, "cart drawer did not open")
                expect(pg.locator("#cartCount").inner_text().strip() == "1", "cart badge != 1")
                saved = pg.evaluate("JSON.parse(localStorage.getItem('wd_cart')||'[]').length")
                expect(saved == 1, f"wd_cart persisted: {saved}")
            check("add-to-cart + persistence", t_cart)

            def t_checkout():
                pg.evaluate("(() => { window.__testWhatsApp = []; window.open = (url) => { window.__testWhatsApp.push(url); return null; }; return true; })()")
                pg.get_by_role("button", name="Checkout via WhatsApp").click(); pg.wait_for_timeout(500)
                urls = pg.evaluate("window.__testWhatsApp")
                expect(len(urls) == 1, f"checkout WhatsApp URLs: {urls}")
                url = urls[0]
                from urllib.parse import unquote
                expect("923149783282" in url and ("wa.me" in url or "api.whatsapp.com" in url), f"checkout WhatsApp url: {url[:120]}")
                expect("WD-1001" in unquote(url), "order id missing from WhatsApp URL")
                orders = pg.evaluate("JSON.parse(localStorage.getItem('wd_orders')||'[]').length")
                expect(orders >= 1, f"orders saved: {orders}")
            check("checkout -> order saved + WhatsApp", t_checkout)

            def t_sizechart():
                pg.locator("#sizeChartBtn").click(); pg.wait_for_timeout(700)
                expect(pg.locator("#sizeModal.show").count() == 1, "size modal did not open")
                pg.locator("#sizeModal .srow", has_text="XL").first.click(); pg.wait_for_timeout(700)
                active = pg.evaluate("document.querySelector('#sizePills .pill.active')?.textContent || ''").strip()
                expect(active == "XL", f"active size after chart pick: {active!r}")
            check("size chart modal", t_sizechart)

            def t_polish():
                col = pg.evaluate("getComputedStyle(document.querySelector('#process h2 .serif')).color")
                expect(col == "rgb(49, 71, 10)", f"process serif colour: {col}")
                icons = pg.evaluate("document.querySelectorAll('.step .ic svg').length")
                expect(icons == 3, f"process svg icons: {icons}")
                ziphtml = pg.evaluate("document.querySelectorAll('.pcard')[2].innerHTML")
                expect('y1="152"' in ziphtml, "zip-up card zipper missing")
            check("P2 polish (contrast/icons/zipper)", t_polish)

            def t_form():
                pg.locator("#orderForm").scroll_into_view_if_needed(); pg.wait_for_timeout(600)
                pg.fill("#fName", "Test User"); pg.fill("#fPhone", "03001234567")
                pg.fill("#fDesign", "TEST DESIGN PLEASE")
                btn = pg.locator('#orderForm button[type="submit"]')
                btn.scroll_into_view_if_needed(); pg.wait_for_timeout(600)
                pg.evaluate("document.querySelector('#orderForm button[type=submit]').click()"); pg.wait_for_timeout(500)
                urls = pg.evaluate("window.__testWhatsApp")
                expect(len(urls) >= 2, f"form WhatsApp URLs: {urls}")
                url = urls[-1]
                expect("923149783282" in url and ("wa.me" in url or "api.whatsapp.com" in url), f"form WhatsApp url: {url[:100]}")
                expect(pg.locator("#successMsg").is_visible(), "success message not visible")
                n = pg.evaluate("JSON.parse(localStorage.getItem('wd_orders')||'[]').length")
                expect(n >= 2, f"orders after form: {n}")
            check("order enquiry form -> order saved", t_form)

            def t_admin():
                pg.goto(base + "/admin.html", wait_until="commit"); pg.wait_for_timeout(1500)
                rows = pg.locator("tbody tr").count()
                expect(rows >= 2, f"admin rows: {rows}")
                pg.locator("tbody tr select").first.select_option("Printing"); pg.wait_for_timeout(600)
                pg.reload(wait_until="commit"); pg.wait_for_timeout(1200)
                val = pg.locator("tbody tr select").first.input_value()
                expect(val == "Printing", f"status persisted: {val}")
                with pg.expect_download(timeout=8000) as dl:
                    pg.click("#btnCsv")
                expect(dl.value.suggested_filename.endswith(".csv"), "csv filename")
            check("admin dashboard + status + CSV", t_admin)

            def t_noerrors():
                real = [e for e in errors if "WebGL" not in e and "GL Driver" not in e]
                expect(not real, f"page errors: {real[:3]}")
            check("no JS page errors", t_noerrors)
            pg.close()

            # ---- mobile ----
            m = browser.new_context(viewport={"width": 390, "height": 844})
            mp = m.new_page()
            mp.on("pageerror", lambda e: errors.append("mobile: " + str(e)))
            mp.goto(base + "/", wait_until="commit"); mp.wait_for_timeout(4500)
            def t_mobile():
                expect(mp.locator(".hero-model img").count() == 1, "mobile real-person hero photo missing")
                overflow = mp.evaluate("document.documentElement.scrollWidth")
                expect(overflow <= 391, f"mobile horizontal overflow: {overflow}")
                expect(mp.locator(".bar3d-mobile-hint").is_visible(), "mobile toolbar swipe hint missing")
                mp.locator(".text-color-grp").scroll_into_view_if_needed()
                scroll_box = mp.locator(".bar3d-scroll").bounding_box()
                custom_box = mp.locator(".custom-text-color").bounding_box()
                expect(custom_box["x"] >= scroll_box["x"] - 2 and custom_box["x"] + custom_box["width"] <= scroll_box["x"] + scroll_box["width"] + 2, "mobile custom colour picker is clipped")
                mp.locator(".stage3d-wrap").scroll_into_view_if_needed(); mp.wait_for_timeout(2200)
                shot = "/tmp/wine-test-mobile-stage.png"
                mp.locator(".stage3d-wrap").screenshot(path=shot)
                size = Path(shot).stat().st_size
                expect(size > 8000, f"mobile 3D stage screenshot too small/blank: {size}B")
            check("mobile layout + 3D stage renders", t_mobile)
            m.close(); browser.close()
    finally:
        if proc:
            proc.terminate()
            try: proc.wait(timeout=5)
            except Exception: proc.kill()

    passed = sum(1 for _, ok, _ in results if ok)
    report = {"base": base, "passed": passed, "failed": len(results) - passed,
              "checks": [{"name": n, "pass": ok, "detail": d} for n, ok, d in results]}
    out = Path(__file__).with_name("results.json")
    out.write_text(json.dumps(report, indent=2))
    print(f"\n{passed}/{len(results)} checks passed -> {out}")
    return 0 if passed == len(results) else 1

if __name__ == "__main__":
    sys.exit(main())
