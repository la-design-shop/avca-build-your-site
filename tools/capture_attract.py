"""Capture the start-screen sample images (assets/attract) from the real templates.

Run from the repo root with the site served locally (any static server on the repo root):
    python3 tools/capture_attract.py http://localhost:8792 hockey
Each sample is opened on the take-home page and saved as one tall WebP. Re-run after changing a
template or a sample in src/sports.js.
"""
import base64, json, subprocess, sys
from io import BytesIO
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://localhost:8792'
SPORT = sys.argv[2] if len(sys.argv) > 2 else 'volleyball'
INFO = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import('./src/sports.js').then((m) => console.log(JSON.stringify(m.SPORT_INFO)))"]))[SPORT]
OUT = Path('assets/attract') / INFO['assetDir']
THUMBS = Path('assets/thumbs') / INFO['assetDir']
SAMPLES = [{**s, 'sport': SPORT} for s in INFO['samples']]
OUT.mkdir(parents=True, exist_ok=True); THUMBS.mkdir(parents=True, exist_ok=True)
KEYS = ['style', 'name', 'est', 'sport', 'primary', 'secondary', 'crest']

def link(s):
    vals = [s[k] for k in KEYS]
    vals[2] = vals[2].replace('Est. ', '')
    raw = json.dumps(vals).encode()
    return f"{BASE}/view.html#d={base64.urlsafe_b64encode(raw).decode().rstrip('=')}"

def shoot(page, url, width, max_h):
    page.goto(url); page.wait_for_load_state('networkidle')
    page.add_style_tag(content='.vw-bar{display:none!important}.vw-site{padding-bottom:0!important}*{animation:none!important;transition:none!important}')
    h = page.evaluate('document.documentElement.scrollHeight')
    for y in range(0, h, 600):  # wake lazy images and on-scroll reveals
        page.evaluate(f'window.scrollTo(0,{y})'); page.wait_for_timeout(60)
    page.evaluate('window.scrollTo(0,0)'); page.wait_for_timeout(500)
    img = Image.open(BytesIO(page.screenshot(full_page=True))).convert('RGB')
    img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    return img.crop((0, 0, width, min(img.height, max_h)))

with sync_playwright() as p:
    b = p.chromium.launch()
    desk = b.new_page(viewport={'width': 1280, 'height': 800}, reduced_motion='reduce')
    for s in SAMPLES:
        im = shoot(desk, link(s), 1200, 1000)  # top of the page only: the kiosk shows it still
        im.save(OUT / f"{s['style']}.webp", quality=78, method=4)
        print(s['style'], im.size)
    for s in SAMPLES:  # style-picker thumbnails, in the app's default colors
        im = shoot(desk, link({**s, 'name': 'Your Club Name', 'est': '', 'primary': '#003594', 'secondary': '#FFB81C', 'crest': 0}), 480, 294)
        im.save(THUMBS / f"{s['style']}.webp", quality=80, method=6)
    phone = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, reduced_motion='reduce')
    im = shoot(phone, link(SAMPLES[0]), 780, 4200)
    im.save(OUT / 'phone.webp', quality=78, method=4); print('phone', im.size)
    b.close()
