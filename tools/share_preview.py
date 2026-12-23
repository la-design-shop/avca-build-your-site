"""Make the link preview picture: python3 tools/share_preview.py (from the repo root). Bump ?v= in index.html and view.html after."""
from io import BytesIO
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=2)
    pg.goto((Path('tools/share_preview.html')).resolve().as_uri()); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(600)
    im = Image.open(BytesIO(pg.screenshot())).convert('RGB').resize((1200, 630), Image.LANCZOS)
    im.save('assets/share/preview.jpg', quality=86); b.close()
