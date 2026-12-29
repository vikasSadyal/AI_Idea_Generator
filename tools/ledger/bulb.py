"""Makes the bulb without the shield: the browser tab icon and the mouse pointer. It is the bulb of the logo (logo.py).

Run from the site folder: python tools/ledger/bulb.py
"""
import io
from PIL import Image
from playwright.sync_api import sync_playwright

GLASS = "M24 9.2A10.6 10.6 0 0 0 17.3 28c1.300 1.100 1.800 2.200 1.900 3.600h9.600c.1-1.400.6-2.500 1.900-3.600A10.600 10.600 0 0 0 24 9.200Z"
BASE = '<rect x="19.200" y="32.500" width="9.600" height="2.900" rx="1.400"/><rect x="20.600" y="36.200" width="6.800" height="2.700" rx="1.350"/>'
SHINE = '<path d="M17.800 19.500a6.400 6.400 0 0 1 4.300-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'
DEFS = """<defs><radialGradient id="g"><stop offset=".5" stop-color="#ffd21f" stop-opacity=".9"/><stop offset="1" stop-color="#ffd21f" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx=".36" cy=".3" r=".8"><stop stop-color="#fffbd0"/><stop offset=".4" stop-color="#ffe11f"/><stop offset="1" stop-color="#ffb800"/></radialGradient>
<radialGradient id="o" cx=".36" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset="1" stop-color="#ddd6ff"/></radialGradient></defs>"""
rays = lambda a, b, turns: "".join(f'<path d="M24 {a}V{b}" transform="rotate({t} 24 19.8)"/>' for t in turns)
star = lambda x, y, r: f'<path d="M{x} {y - r}Q{x} {y} {x + r} {y}Q{x} {y} {x} {y + r}Q{x} {y} {x - r} {y}Q{x} {y} {x} {y - r}Z"/>'

ICON = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="2.500 -1 43 43">{DEFS}
<circle cx="24" cy="19.800" r="20.500" fill="url(#g)"/>
<g stroke="#ff9d00" stroke-width="2.800" stroke-linecap="round">{rays(5.6, 1.8, (-100, -67, -33, 0, 33, 67, 100))}</g>
<g fill="#ff9d00">{star(9.5, 33, 4)}{star(38.5, 33, 4)}</g>
<path d="{GLASS}" fill="url(#b)" stroke="#5a1fc4" stroke-width="1.300" stroke-linejoin="round"/>{SHINE}<g fill="#4a12a8">{BASE}</g></svg>"""

def pointer(lit):
    light = f"""<circle cx="24" cy="19.800" r="15.600" fill="url(#g)"/><g stroke="#ff9d00" stroke-width="2" stroke-linecap="round">{rays(6.4, 4.6, (-120, -90, -60, -30, 0, 30, 60, 90, 120))}</g>""" if lit else ""
    edge = f'<g fill="#fff" stroke="#fff" stroke-width="3.400" stroke-linejoin="round"><path d="{GLASS}"/>{BASE}</g>'
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">{DEFS}
<g transform="translate(13.600 13.600) rotate(-45) scale(.870) translate(-24 -19.800)">{light}{edge}<path d="{GLASS}" fill="url(#{'b' if lit else 'o'})" stroke="#5a1fc4" stroke-width="1.300" stroke-linejoin="round"/>{SHINE}<g fill="#4a12a8">{BASE}</g></g></svg>"""

for name, svg in (("tools/ledger/favicon.svg", ICON), ("public/bulb.svg", pointer(False)), ("public/bulb-on.svg", pointer(True))):
    open(name, "w", encoding="utf-8", newline="\n").write(svg)
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--disable-gpu"])
    page = browser.new_page(viewport={"width": 256, "height": 256}, device_scale_factor=2)
    page.set_content(f"<style>body{{margin:0}}svg{{width:256px;height:256px;display:block}}</style>{ICON}")
    big = Image.open(io.BytesIO(page.screenshot(omit_background=True)))
    browser.close()
big.resize((256, 256), Image.LANCZOS).save("src/app/icon.png", optimize=True)
sizes = [big.resize((n, n), Image.LANCZOS) for n in (48, 32, 16)]
sizes[0].save("src/app/favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=sizes[1:])
