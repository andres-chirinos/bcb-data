"""End-to-end Playwright verification for the minimalist BCB Bolivia editorial explorer."""

from __future__ import annotations

import http.server
import re
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

DIST_DIR = Path(__file__).resolve().parents[1] / "dist"

ROUTES = ("/", "/sectores/", "/indicadores/", "/familias/", "/datos/")

EXPECTED_NAV = ["Resumen", "Sectores", "Indicadores", "Familias", "Datos"]

FORBIDDEN_JARGON = (
    r"\bODKN\b",
    r"\bOKF\b",
    r"\bODCS\b",
    r"\bXKOS\b",
    r"\bPlane 0\b",
    r"\bDuckDB\b",
    r"\bSQL\b",
    r"\bst/v1\b",
    r"\bine-dpa\b",
    r"\bTier 1\b",
    r"\bTier 2\b",
    r"\bTLP:CLEAR\b",
    r"\bCrosswalk",
    r"\b1:0\b",
    r"\bfue_reparado\b",
    r"\bcuarentena\b",
    r"\bSHA-256\b",
    r"\bRFC-4180\b",
    r"\bdrift\b",
    r"\bfecha_iso\b",
    r"\bstatus_descarga\b",
    r"\bsize_bytes\b",
    r"\bes_formulario\b",
    r"\brequiere_conversion\b",
)


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return


def _assert_single_word(label: str, context: str) -> None:
    words = label.strip().split()
    assert len(words) == 1, f"Expected single-word title for {context}, got {label!r}"


def run_suite() -> None:
    import json

    assert (DIST_DIR / "index.html").is_file(), f"Missing built site at {DIST_DIR}"
    assert not (DIST_DIR / "conocimiento").exists(), (
        "Non-domain /conocimiento/ route must not exist"
    )
    summary = json.loads((DIST_DIR / "data" / "summary.json").read_text(encoding="utf-8"))

    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _QuietHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()

            # Desktop pass (1440x900)
            context = browser.new_context(viewport={"width": 1440, "height": 900})
            page = context.new_page()

            external_requests: list[str] = []
            failed_responses: list[str] = []
            page.on(
                "request",
                lambda req: (
                    external_requests.append(req.url)
                    if not req.url.startswith((f"http://127.0.0.1:{port}", "data:", "blob:"))
                    else None
                ),
            )
            page.on(
                "response",
                lambda res: (
                    failed_responses.append(f"{res.status} {res.url}")
                    if res.status >= 400
                    else None
                ),
            )

            for route in ROUTES:
                errors: list[str] = []

                def on_console(msg, bucket=errors):
                    if msg.type == "error":
                        bucket.append(f"console: {msg.text}")

                def on_pageerror(exc, bucket=errors):
                    bucket.append(f"pageerror: {exc}")

                page.on("console", on_console)
                page.on("pageerror", on_pageerror)

                resp = page.goto(f"http://127.0.0.1:{port}{route}", wait_until="networkidle")
                assert resp is not None and resp.status == 200, f"{route} returned {resp}"
                page.wait_for_timeout(600)

                nav_labels = [
                    el.inner_text().strip() for el in page.locator(".site-nav-links a").all()
                ]
                assert nav_labels == EXPECTED_NAV, f"Unexpected nav on {route}: {nav_labels}"
                for lbl in nav_labels:
                    _assert_single_word(lbl, f"nav on {route}")

                h1s = [el.inner_text().strip() for el in page.locator("main h1").all()]
                assert len(h1s) == 1, f"Expected one h1 on {route}, got {h1s}"
                _assert_single_word(h1s[0], f"h1 on {route}")

                for level in ("h2", "h3"):
                    headings = [el.inner_text().strip() for el in page.locator(f"main {level}").all()]
                    for heading in headings:
                        _assert_single_word(heading, f"{level} on {route}")

                tabs = [el.inner_text().strip() for el in page.locator(".tab-btn").all()]
                for tab in tabs:
                    _assert_single_word(tab, f"tab on {route}")

                assert page.locator("main svg").count() >= 1, f"Expected rendered SVG on {route}"
                svg_text = " ".join((el.text_content() or "") for el in page.locator("main svg").all())
                assert "⚠" not in svg_text, f"Observable Plot warning badge detected on {route}"

                overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
                assert not overflow, f"Horizontal overflow on desktop {route}"

                footer_text = page.locator("footer").inner_text()
                assert summary["actualizadoLargo"] in footer_text, (
                    f"Footer missing live update date {summary['actualizadoLargo']!r} on {route}: {footer_text!r}"
                )

                body_text = page.locator("body").inner_text()
                for pattern in FORBIDDEN_JARGON:
                    assert not re.search(pattern, body_text, re.I), (
                        f"Jargon {pattern!r} leaked into visible text on {route}"
                    )

                assert not errors, f"Runtime errors on {route}: {errors}"
                page.remove_listener("console", on_console)
                page.remove_listener("pageerror", on_pageerror)

            # Verify Resumen KPI counts match live summary.json
            page.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle")
            page.wait_for_timeout(400)
            kpi_text = page.locator("#resumen-kpi-strip").inner_text()
            assert str(summary["totales"]["series"]) in kpi_text, (
                f"Expected live series count {summary['totales']['series']} in KPI strip"
            )
            assert str(summary["totales"]["indicadores"]) in kpi_text, (
                f"Expected live KPI count {summary['totales']['indicadores']} in KPI strip"
            )

            # Interactive checks: global modal search + sortable table + dataset switch
            page.click("#open-search-btn")
            assert page.locator("#bcb-search-dialog[open]").count() == 1, "Search dialog did not open"
            page.fill("#bcb-search-input", "Banca")
            page.wait_for_timeout(200)
            assert page.locator("#bcb-search-results li").count() >= 1, "Search returned no results"
            # In Chromium, first Escape clears a non-empty <input type="search">; second closes <dialog>
            page.keyboard.press("Escape")
            if page.locator("#bcb-search-dialog[open]").count() == 1:
                page.keyboard.press("Escape")
            assert page.locator("#bcb-search-dialog[open]").count() == 0, "Search dialog did not close on Esc"

            # Sortable table check on /indicadores/
            page.goto(f"http://127.0.0.1:{port}/indicadores/", wait_until="networkidle")
            page.wait_for_timeout(400)
            sort_btn = page.locator("#tabla-indicadores-detalle thead th button").first
            sort_btn.click()
            assert page.locator("#tabla-indicadores-detalle thead th[aria-sort='ascending']").count() == 1
            sort_btn.click()
            assert page.locator("#tabla-indicadores-detalle thead th[aria-sort='descending']").count() == 1

            # Dataset switch check on /datos/
            page.goto(f"http://127.0.0.1:{port}/datos/", wait_until="networkidle")
            page.wait_for_timeout(400)
            page.locator("button[data-select-ds='indicadores-coyuntura']").click()
            page.wait_for_timeout(200)
            assert "Indicadores de coyuntura" in page.locator("#datos-vista-note").inner_text()

            assert not external_requests, f"External network requests detected: {external_requests}"
            assert not failed_responses, f"Failed HTTP responses detected: {failed_responses}"
            context.close()

            # Mobile pass (390x844)
            mobile_ctx = browser.new_context(viewport={"width": 390, "height": 844})
            mobile_page = mobile_ctx.new_page()
            for route in ROUTES:
                resp = mobile_page.goto(f"http://127.0.0.1:{port}{route}", wait_until="networkidle")
                assert resp is not None and resp.status == 200, f"Mobile {route} returned {resp}"
                mobile_page.wait_for_timeout(400)
                overflow = mobile_page.evaluate(
                    "document.documentElement.scrollWidth > window.innerWidth"
                )
                assert not overflow, f"Horizontal overflow on mobile {route}"
            mobile_ctx.close()
            browser.close()
    finally:
        server.shutdown()

    print(f"OK: {len(ROUTES)} routes passed desktop+mobile, single-word, zero-jargon, interactive, and offline checks.")


if __name__ == "__main__":
    try:
        run_suite()
    except AssertionError as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        sys.exit(1)
