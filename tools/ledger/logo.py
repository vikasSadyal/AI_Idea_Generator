"""Makes every copy of the logo: a bright yellow bulb on a charcoal shield.

Run from the site folder: python tools/ledger/logo.py (add "site" to change only the website's own copy)
"""
import io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

RAYS = "".join(f'<path d="M24 {a}V{b}" transform="rotate({turn} 24 20)"/>' for turn, a, b in ((-62, 6.2, 3.4), (-31, 6.2, 3.4), (0, 6.2, 3.6), (31, 6.2, 3.4), (62, 6.2, 3.4)))
SVG = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#57534f"/><stop offset="1" stop-color="#0f0d0e"/></linearGradient>
<radialGradient id="g"><stop stop-color="#ffd21f" stop-opacity=".75"/><stop offset="1" stop-color="#ffd21f" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx=".36" cy=".3" r=".8"><stop stop-color="#fffbd0"/><stop offset=".4" stop-color="#ffe11f"/><stop offset="1" stop-color="#ffb800"/></radialGradient></defs>
<path d="M24 1.600 44 8v15.500C44 35.300 36 43 24 46.600 12 43 4 35.300 4 23.500V8Z" fill="url(#s)" stroke="#fff" stroke-width="1.800" stroke-linejoin="round"/>
<circle cx="24" cy="21" r="17" fill="url(#g)"/>
<g transform="translate(24 24) scale(.84) translate(-24 -22)"><g stroke="#fff27a" stroke-width="2.300" stroke-linecap="round">{RAYS}</g>
<path d="M24 9.200A10.600 10.600 0 0 0 17.300 28c1.300 1.100 1.800 2.200 1.900 3.600h9.600c.1-1.400.6-2.500 1.900-3.600A10.600 10.600 0 0 0 24 9.200Z" fill="url(#b)"/>
<path d="M17.800 19.500a6.400 6.400 0 0 1 4.300-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<rect x="19.200" y="32.500" width="9.600" height="2.900" rx="1.400" fill="#fff"/><rect x="20.600" y="36.200" width="6.800" height="2.700" rx="1.350" fill="#fff"/></g></svg>"""
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--disable-gpu"])
    page = browser.new_page(viewport={"width": 256, "height": 256}, device_scale_factor=2)
    page.set_content(f"<style>body{{margin:0}}svg{{width:256px;height:256px;display:block}}</style>{SVG}")
    big = Image.open(io.BytesIO(page.screenshot(omit_background=True)))
    browser.close()
size = lambda n: big.resize((n, n), Image.LANCZOS)
size(256).save("public/logo.png", optimize=True)
if "site" not in sys.argv:
    size(Image.open("public/email-logo.png").width).save("public/email-logo.png", optimize=True)
    for name in os.listdir("extension/icons"):
        size(int(name.split(".")[0])).save(f"extension/icons/{name}", optimize=True)
