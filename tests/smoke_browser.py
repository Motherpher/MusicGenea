#!/usr/bin/env python3
"""Optional interactive browser smoke test.

Requirements:
    pip install playwright
    python -m playwright install chromium
    python tests/smoke_browser.py

Tests the canonical atlas served locally. No public deployment or credentials.
"""
import functools
import http.server
import json
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
port = server.server_address[1]
threading.Thread(target=server.serve_forever, daemon=True).start()
results = {}
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 920})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{port}/app/", wait_until="networkidle")
        results["initial"] = page.locator("#counts").inner_text()
        assert page.locator("svg .node").count() > 0
        assert page.locator("svg .edge").count() > 0
        for view in ["timeline", "regions", "network"]:
            page.locator(f'button[data-view="{view}"]').click()
            assert page.locator(f'button[data-view="{view}"]').get_attribute("aria-pressed") == "true"
        page.locator("#corridor").select_option("jazz")
        assert "entities" in page.locator("#counts").inner_text()
        page.locator("#search").fill("Bebop")
        assert page.locator("svg .node").count() > 0
        page.locator("#search").fill("")
        page.locator("#corridor").select_option("black-atlantic")
        page.locator("svg .edge-hit").first.click(force=True)
        assert page.locator("#detail .source-list li").count() > 0
        page.locator("#search").fill("unlikely-to-be-a-real-genre-123")
        assert page.locator("svg .node").count() == 0
        page.locator("#search").fill("")
        page.locator("#directory button").first.click()
        assert page.locator("#detail h3").is_visible()
        assert not errors, errors
        mobile = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        mobile_errors = []
        mobile.on("pageerror", lambda e: mobile_errors.append(str(e)))
        mobile.goto(f"http://127.0.0.1:{port}/app/", wait_until="networkidle")
        assert mobile.locator("svg .node").count() > 0
        assert not mobile.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        assert not mobile_errors, mobile_errors
        results["desktop_page_errors"] = errors
        results["mobile_page_errors"] = mobile_errors
        results["responsive"] = "PASS"
        browser.close()
    print(json.dumps(results, indent=2))
    print("PASS: browser smoke")
finally:
    server.shutdown()
