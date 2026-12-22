"""Crop the hockey photo set from LeagueApps Stock Library web copies (Adobe Stock and Unsplash only).

    python3 tools/crop_hockey.py <folder with the downloaded copies>
Each entry: output name, source file match, crop box as fractions of the source, tone.
Crops leave out rink ads, real team logos and player names.
"""
import glob, sys
from PIL import Image, ImageEnhance
SRC = sys.argv[1]
ADOBE_BENCH, ADOBE_SKATER, ADOBE_WATCH = 'ed4a131a', 'ae779eec', 'b2fa0132'      # 204124213, 229157416, 179743794
GOALIE, GAME, HUDDLE = '157077bf', '4fdec85a', '4f83f2e4'                          # andy-hall, april-walker, arthur-edelman
NET, POST, RUSH, GLASS, FACEOFF = 'c67a4b24', 'c4ec2dca', '091b2f6a', 'b661360a', 'd3812c8b'  # chris-liverani x2, gerhard-crous, morgan-aragon, yifei-chen
CROPS = [
    ('hk-rush', RUSH, (0.225, 0, 1, 0.74)),
    ('hk-faceoff', FACEOFF, (0, 0.2, 1, 0.74)),
    ('hk-skater', ADOBE_SKATER, (0.08, 0.05, 0.98, 0.95)),
    ('hk-bench', ADOBE_BENCH, (0.05, 0.1, 0.93, 0.98)),
    ('hk-stick', ADOBE_SKATER, (0.22, 0.5, 0.74, 0.98)),
    ('hk-coach', HUDDLE, (0.38, 0.4, 0.96, 0.85)),
    ('hk-watch', ADOBE_WATCH, (0.12, 0.08, 1, 1)),
    ('hk-goalie', GOALIE, (0.1, 0, 0.98, 0.9)),
    ('hk-battle', GAME, (0.36, 0.6, 0.78, 0.98)),
    ('hk-rink', POST, (0, 0.05, 1, 0.95)),
    ('hk-jersey', ADOBE_BENCH, (0.58, 0.33, 0.93, 0.93)),
    ('hk-net', NET, (0, 0.2, 1, 1)),
    ('hk-glass', GLASS, (0.56, 0.2, 0.95, 0.68)),
]
for name, key, (l, t, r, b) in CROPS:
    im = Image.open(glob.glob(f'{SRC}/*{key}.jpg')[0]).convert('RGB')
    im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    if im.width > 1400: im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    im.save(f'upload/photos/{name}.webp', quality=78, method=6)
    print(name, im.size)
