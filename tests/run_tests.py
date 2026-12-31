#!/usr/bin/env python3
"""Wine&Dine static-photo browser regression suite (Playwright).

Usage (from the repository root): python3 tests/run_tests.py
Optional environment:
  TEST_BASE_URL=http://localhost:8000  test an existing server instead of spawning one
  CHROMIUM_EXECUTABLE=/path/to/chrome  use an existing Chromium binary
Exit code 0 = all checks passed, 1 = failures.
"""
import json
import os
import subprocess
import sys
import time
import urllib.request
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
    except Exception as exc:
        detail = str(exc)[:400]
        results.append((name, False, detail))
        print(f"FAIL  {name} :: {detail[:200]}")


def expect(condition, message):
    if not condition:
        raise AssertionError(message)


def wait_http(url, tries=40):
    for _ in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=2) as response:
                if response.status == 200:
                    return True
        except Exception:
            time.sleep(0.5)
    return False


def scroll_all(page):
    page.evaluate("""async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        scrollTo(0, y);
        await new Promise(resolve => setTimeout(resolve, 35));
      }
      scrollTo(0, 0);
    }""")
    page.wait_for_timeout(350)


def main():
    proc = None
    base = BASE
    if not base:
        base = "http://127.0.0.1:8011"
        proc = subprocess.Popen(
            [sys.executable, "-m", "http.server", "8011", "--bind", "127.0.0.1"],
            cwd=str(SITE), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if not wait_http(base + "/"):
            print("ERROR: local server did not start")
            return 1
    print(f"Testing: {base}\n")

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("ERROR: Playwright is required (python3 -m pip install playwright).")
        return 1

    errors = []
    try:
        with sync_playwright() as p:
            launch_options = {}
            executable = os.environ.get("CHROMIUM_EXECUTABLE")
            if executable:
                launch_options["executable_path"] = executable
            browser = p.chromium.launch(**launch_options)
            context = browser.new_context(viewport={"width": 1300, "height": 900})
            page = context.new_page()
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
            page.goto(base + "/", wait_until="load")
            page.wait_for_timeout(500)
            scroll_all(page)
            # Capture WhatsApp hand-offs locally; no external request is needed for this test.
            page.evaluate("""() => {
              window.__opened = [];
              window.open = (url) => { window.__opened.push(url); return null; };
            }""")

            def t_home():
                expect("WINE" in page.title().upper(), f"title missing brand: {page.title()}")
                html = page.content()
                expect("HOODLAB" not in html.upper(), "old HOODLAB brand still present")
                count = page.evaluate("document.querySelectorAll('a[href*=\"wa.me/923149783282\"]').length")
                expect(count >= 2, f"WhatsApp links: {count}")
                bad_alt = page.evaluate("[...document.images].filter(i=>i.getAttribute('src')&&!i.alt).length")
                expect(bad_alt == 0, f"images without alt: {bad_alt}")
                expect(page.locator("canvas").count() == 0, "3D canvas still present")
                expect(page.locator("script[type=module],script[type=importmap]").count() == 0, "3D module dependency still present")
                expect(page.locator(".hero-hoodie").count() == 0, "animated SVG hoodie still present")
            check("home/brand/links/images/no-3D", t_home)

            def t_photos():
                expect(page.locator(".hero-photo").count() == 1, "hero photo missing")
                expect(page.locator(".showcase-card img").count() == 3, "photo showcase incomplete")
                expect(page.locator("#studioPhoto").count() == 1, "photo studio preview missing")
                broken = page.evaluate("""[...document.images].filter(i=>i.getAttribute('src')&&!i.src.startsWith('data:')&&(!i.complete||i.naturalWidth===0)).map(i=>i.getAttribute('src'))""")
                expect(not broken, f"broken images: {broken}")
                local = page.evaluate("[...document.images].filter(i=>i.getAttribute('src')&&!i.src.startsWith('data:')).every(i=>i.src.startsWith(location.origin))")
                expect(local, "photo assets must be local, not remote hotlinks")
            check("real-photo presentation and local assets", t_photos)

            def t_links():
                missing = page.evaluate("""[...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!document.querySelector(h))""")
                expect(not missing, f"missing internal link targets: {missing}")
            check("internal links", t_links)

            def t_studio():
                page.locator("#design").scroll_into_view_if_needed()
                expect(page.locator("#studioText").inner_text() == "WINE & DINE", "fixed Wine&Dine branding missing")
                expect(page.locator("#textInput").count() == 0, "editable text input should be removed")
                expect(page.locator("#fileInput").count() == 0, "artwork upload should be removed")
                page.click('#stylePills .pill[data-style="Zip-Up"]')
                expect("model-pink.jpg" in page.locator("#studioPhoto").get_attribute("src"), "Zip-Up did not select its photo")
                expect("2,799" in page.locator("#totalPrice").inner_text(), "Zip-Up price did not update")
                # A colour without an exact photo must not silently recolor/reuse a misleading photo.
                page.click('.swatch[data-name="Red"]')
                expect("model-pink.jpg" in page.locator("#studioPhoto").get_attribute("src"), "unsupported colour changed the photo")
                expect("No matching" in page.locator("#colourNote").inner_text(), "mockup warning missing")
                page.click('.swatch[data-name="Dusty Pink"]')
                expect("model-pink.jpg" in page.locator("#studioPhoto").get_attribute("src"), "matching colour did not restore photo")
                page.click("#qtyPlus")
                expect(page.locator("#qtyNum").inner_text().strip() == "2", "quantity did not become 2")
                page.click('#placePills .pill[data-place="chest"]')
                expect(page.locator("#photoPrintLayer").get_attribute("data-place") == "chest", "placement did not change")
                expect(page.locator("#studioText").inner_text() == "WINE & DINE", "fixed branding changed with style")
                page.click('#stylePills .pill[data-style="Kids"]')
                expect(page.locator("#kidsPreview").is_visible(), "Kids fit illustration missing")
                expect(not page.locator("#studioPhoto").is_visible(), "adult photo should be hidden for Kids")
                expect(page.locator("#photoPrintLayer").is_visible(), "fixed brand should remain visible for Kids")
                expect(page.locator("#studioText").inner_text() == "WINE & DINE", "Kids fixed branding missing")
                page.click('#stylePills .pill[data-style="Classic Pullover"]')
                expect(page.locator("#studioPhoto").is_visible(), "adult photo did not return")
                expect(page.locator("#kidsPreview").is_hidden(), "Kids illustration did not hide")
            check("photo studio fixed-brand/style/colour/qty/placement/Kids", t_studio)

            def t_collection():
                expect(page.locator(".pcard").count() == 4, "collection card count changed")
                expect(page.locator(".pcard img").count() == 3, "adult collection photos missing")
                for index, style in enumerate(["Classic Pullover", "Oversized", "Zip-Up", "Kids"]):
                    page.locator(".pcard").nth(index).locator(".mini-btn").click()
                    active = page.locator("#stylePills .pill.active").get_attribute("data-style")
                    expect(active == style, f"collection {index} selected {active}, expected {style}")
            check("collection retains four styles and maps correctly", t_collection)

            def t_cart():
                page.locator("#design .btn.orange").click()
                page.wait_for_timeout(100)
                expect(page.locator("#drawer.open").count() == 1, "cart drawer did not open")
                expect(page.locator("#cartCount").inner_text().strip() == "1", "cart badge != 1")
                saved = page.evaluate("JSON.parse(localStorage.getItem('wd_cart')||'[]').length")
                expect(saved == 1, f"wd_cart persisted: {saved}")
            check("add-to-cart + persistence", t_cart)

            def t_checkout():
                page.locator("#drawer .dr-foot .btn").click()
                urls = page.evaluate("window.__opened")
                expect(urls, "checkout did not call WhatsApp")
                from urllib.parse import unquote
                url = urls[-1]
                expect("923149783282" in url and "wa.me" in url, f"checkout URL: {url[:120]}")
                expect("WD-1001" in unquote(url), "order ID missing from WhatsApp message")
                orders = page.evaluate("JSON.parse(localStorage.getItem('wd_orders')||'[]').length")
                expect(orders >= 1, f"orders saved: {orders}")
            check("checkout -> order saved + WhatsApp", t_checkout)

            def t_sizechart():
                page.locator("#sizeChartBtn").click()
                expect(page.locator("#sizeModal.show").count() == 1, "size modal did not open")
                page.locator("#sizeModal .srow", has_text="XL").first.click()
                active = page.locator("#sizePills .pill.active").inner_text().strip()
                expect(active == "XL", f"active size after chart pick: {active!r}")
                page.keyboard.press("Escape")
                expect(page.locator("#sizeModal.show").count() == 0, "size modal did not close")
            check("size chart modal", t_sizechart)

            def t_form():
                page.locator("#orderForm").scroll_into_view_if_needed()
                page.fill("#fName", "Test User")
                page.fill("#fPhone", "03001234567")
                page.fill("#fDesign", "TEST DESIGN PLEASE")
                page.locator('#orderForm button[type="submit"]').click()
                urls = page.evaluate("window.__opened")
                expect(urls, "enquiry did not call WhatsApp")
                from urllib.parse import unquote
                url = urls[-1]
                expect("923149783282" in url and "wa.me" in url, f"form URL: {url[:100]}")
                expect("WD-1002" in unquote(url), "enquiry order ID missing")
                expect(page.locator("#successMsg").is_visible(), "success message not visible")
                count = page.evaluate("JSON.parse(localStorage.getItem('wd_orders')||'[]').length")
                expect(count >= 2, f"orders after form: {count}")
            check("order enquiry form -> order saved + WhatsApp", t_form)

            def t_admin():
                page.goto(base + "/admin.html", wait_until="load")
                page.wait_for_timeout(200)
                expect(page.locator("tbody tr").count() >= 2, "admin orders missing")
                page.locator("tbody tr select").first.select_option("Printing")
                page.reload(wait_until="load")
                value = page.locator("tbody tr select").first.input_value()
                expect(value == "Printing", f"status persisted: {value}")
                with page.expect_download(timeout=8000) as download:
                    page.click("#btnCsv")
                expect(download.value.suggested_filename.endswith(".csv"), "CSV filename")
            check("admin dashboard + status + CSV", t_admin)

            def t_noerrors():
                expect(not errors, f"browser errors: {errors[:3]}")
            check("no JS/console errors", t_noerrors)
            context.close()

            mobile = browser.new_context(viewport={"width": 390, "height": 844})
            mobile_page = mobile.new_page()
            mobile_page.on("pageerror", lambda exc: errors.append("mobile: " + str(exc)))
            mobile_page.goto(base + "/", wait_until="load")
            scroll_all(mobile_page)

            def t_mobile():
                overflow = mobile_page.evaluate("document.documentElement.scrollWidth - innerWidth")
                expect(overflow <= 1, f"mobile horizontal overflow: {overflow}")
                expect(mobile_page.locator(".hero-photo").is_visible(), "mobile hero photo missing")
                broken = mobile_page.evaluate("""[...document.images].filter(i=>i.getAttribute('src')&&!i.src.startsWith('data:')&&(!i.complete||i.naturalWidth===0)).map(i=>i.getAttribute('src'))""")
                expect(not broken, f"mobile broken images: {broken}")
            check("mobile layout + local photos", t_mobile)
            mobile.close()
            browser.close()
    finally:
        if proc:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except Exception:
                proc.kill()

    passed = sum(1 for _, ok, _ in results if ok)
    report = {
        "base": base,
        "passed": passed,
        "failed": len(results) - passed,
        "checks": [{"name": name, "pass": ok, "detail": detail} for name, ok, detail in results],
    }
    out = Path(__file__).with_name("results.json")
    out.write_text(json.dumps(report, indent=2) + "\n")
    print(f"\n{passed}/{len(results)} checks passed -> {out}")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
