"""Redraws the home page pictures (ledger-*, silk and factory-* in public) after a change to the scripts beside this file.

Run from the site folder: python tools/ledger/render.py (add "menu" to redraw only the menu pictures)
Needs: pip install playwright pillow numpy
"""
import base64, functools, http.server, io, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory="."))
threading.Thread(target=server.serve_forever, daemon=True).start()

def draw(page, query):
    page.goto(f"http://127.0.0.1:{server.server_port}/tools/ledger/index.html{query}")
    page.wait_for_function("document.title === 'done'", timeout=80000)
    data = page.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")
    return np.asarray(Image.open(io.BytesIO(base64.b64decode(data))).convert("RGBA"), dtype=float) / 255

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist"])
    page = browser.new_page()
    page.on("pageerror", lambda e: print("page error:", e))
    menu = draw(page, "?menu")
    Image.fromarray((menu * 255).round().astype("uint8")).save("public/menu.webp", quality=90, method=5)
    if "menu" in sys.argv: browser.close(); sys.exit()
    book, full, silk = draw(page, ""), draw(page, "?bars"), draw(page, "?silk")
    back, front = draw(page, "?factory=back"), draw(page, "?factory=front")
    print("Factory positions:", page.evaluate("JSON.stringify(points)"))
    browser.close()

# The bars picture holds only what the bars change, so laying it over the book gives the full scene.
under, over = book[..., 3:], full[..., 3:]
changed = np.abs(full - book).max(axis=2, keepdims=True) > 1.5 / 255
alpha = np.where(under > 0.996, 1.0, np.clip((over - under) / np.maximum(1 - under, 1e-6), 0, 1)) * changed
colour = full[..., :3] * over - book[..., :3] * under * (1 - alpha)
bars = np.concatenate([np.clip(colour / np.maximum(alpha, 1e-6), 0, 1) * (alpha > 0), alpha], axis=2)
for name, pixels in ("ledger-book", book), ("ledger-bars", bars), ("silk", silk), ("factory-back", back), ("factory-front", front):
    Image.fromarray((pixels * 255).round().astype("uint8")).save(f"public/{name}.webp", quality=90, method=5)
