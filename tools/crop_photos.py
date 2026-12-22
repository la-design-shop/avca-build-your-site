"""Crop the baseball, basketball, soccer and lacrosse photo sets from LeagueApps Stock Library web copies.

    python3 tools/crop_photos.py <folder with the downloaded copies>
Only Adobe Stock and Unsplash files (hockey has its own list in crop_hockey.py). Each entry: output name, source
file match, crop box as fractions of the source, then spots to soften (real team names and logos), as fractions too.
"""
import glob, sys
from PIL import Image, ImageDraw, ImageFilter
SRC = sys.argv[1]
FULL = (0, 0, 1, 1)
SETS = {
    'baseball': [
        ('bb-slide', '2e01e1da', FULL),                       # AdobeStock_106530875
        ('bb-play', '0491a9a7', (0, .04, 1, 1)),              # AdobeStock_273958180
        ('bb-swing', '41397887', (0, .06, .8, 1)),            # AdobeStock_199359673
        ('bb-huddle', '5147ca6e', (0, 0, 1, .78)),            # AdobeStock_3038264
        ('bb-glove', 'f526f240', (.2, .58, .6, .98)),         # hyoshin-choi
        ('bb-coach', 'b4917c64', FULL),                       # AdobeStock_53701827
        ('bb-atbat', '8556225b', (.3, .05, 1, .9)),           # AdobeStock_142624976
        ('bb-pitch', '8556225b', (.48, .12, .98, .62)),
        ('bb-ready', 'c20d743e', FULL),                       # lesly-juarez
        ('bb-field', '6ba6278b', (0, .05, 1, .85)),           # AdobeStock_115194905
        ('bb-jersey', '0491a9a7', (.54, .36, .9, .95)),
        ('bb-diamond', 'c3c4b5f3', (0, .3, 1, 1)),            # AdobeStock_271351698
        ('bb-aerial', 'cae2dd13', FULL),                      # haniel-espinal
    ],
    'basketball': [
        ('bk-guard', '5b3a97e7', FULL),                       # AdobeStock_348746847
        ('bk-dribble', '845a1bbd', FULL),                     # AdobeStock_463814329
        ('bk-pass', '7a0c3a4a', FULL),                        # AdobeStock_379056310
        ('bk-huddle', 'd02868b7', (0, .05, 1, 1)),            # AdobeStock_277490395
        ('bk-grip', '4dcdb24c', (0, .1, 1, 1)),               # AdobeStock_199870822
        ('bk-coach', 'fbea28c6', (.1, .1, .95, .85)),         # AdobeStock_428575184
        ('bk-cones', 'cfa5389a', FULL),                       # AdobeStock_1124158544
        ('bk-handle', '94db5ea0', FULL),                      # AdobeStock_184399174
        ('bk-shot', '329f96f5', (0, 0, 1, .82), (.08, .05, .13, .1), (.3, .45, .37, .5)),  # noah-silliman
        ('bk-gym', '35bbae13', (.2, 0, .965, .95)),           # isaiah-rustad
        ('bk-ball', '7a0c3a4a', (.42, .42, .8, .98)),
        ('bk-net', '7d24211b', FULL),                         # chris-knight
        ('bk-rim', 'cca60e58', FULL),                         # samuel-pagel
    ],
    'soccer': [
        ('sc-race', 'c9581f0e', FULL),                        # AdobeStock_4288964
        ('sc-strike', '02b3527a', FULL),                      # AdobeStock_66582604
        ('sc-cut', 'cb13a376', FULL),                         # AdobeStock_544805604
        ('sc-line', '1f1f16f3', (0, .16, 1, .8)),             # AdobeStock_445124621
        ('sc-duel', 'ebe97d1c', (.14, .08, .8, .95)),         # AdobeStock_5654286
        ('sc-coach', '63c082e6', FULL),                       # AdobeStock_208211810
        ('sc-cheer', 'ad154666', FULL),                       # AdobeStock_535833249
        ('sc-trophy', '5cacc3b2', FULL),                      # AdobeStock_101359277
        ('sc-drill', '8e68e650', FULL),                       # AdobeStock_1882178588
        ('sc-field', '0ed1a287', FULL),                       # AdobeStock_234053290
        ('sc-jersey', '82ce8823', (.22, .05, .75, .95)),      # AdobeStock_536008539
        ('sc-goal', '19dc34f9', (0, .2, 1, .9)),              # AdobeStock_1458620303
        ('sc-ladder', 'd2273db5', FULL),                      # AdobeStock_435713720
    ],
    'lacrosse': [
        ('lx-goal', '4216e22f', FULL),                        # AdobeStock_597624843
        ('lx-pass', '17f0e9c6', (.1, .05, .745, .95), (.415, .5, .443, .53), (.578, .57, .64, .635)),  # AdobeStock_501629025
        ('lx-ground', '69b4905d', (.5, .16, .95, .76)),       # AdobeStock_194041743
        ('lx-huddle', 'e6cece06', (.4, .13, 1, .55)),         # jeffrey-f-lin
        ('lx-stick', '69b4905d', (.62, .48, .92, .76)),
        ('lx-coach', '9df3892a', (.13, .2, .62, .86), (.413, .38, .435, .415), (.34, .335, .356, .368), (.538, .365, .552, .395), (.55, .24, .6, .25)),  # petr-sevcovic
        ('lx-goalie', '6cb25e89', (.2, .06, .92, .5), (.503, .23, .521, .262)),  # jeffrey-f-lin
        ('lx-helmet', '69b4905d', (.5, .15, .95, .5)),
        ('lx-net', '4216e22f', (.54, .02, .97, .72)),
        ('lx-field', '4216e22f', (0, .12, .62, .92)),
        ('lx-gear', 'df46932f', (.26, .63, .72, .98), (.395, .675, .47, .705)),  # jeffrey-f-lin
        ('lx-gloves', '9df3892a', (.44, .42, .665, .82)),
        ('lx-crease', '17f0e9c6', (0, .26, .53, .8), (.415, .5, .443, .53)),
    ],
}
def soften(im, box):
    l, t, r, b = (round(v * s) for v, s in zip(box, (im.width, im.height) * 2))
    pad = max(6, (r - l) // 6)
    area = (max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad))
    patch = im.crop(area)
    mask = Image.new('L', patch.size, 0)
    ImageDraw.Draw(mask).ellipse((pad // 2, pad // 2, patch.width - pad // 2, patch.height - pad // 2), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(pad / 2.5))
    im.paste(patch.filter(ImageFilter.GaussianBlur(max(7, (r - l) / 5))), area[:2], mask)

if __name__ == '__main__':
    for sport, crops in SETS.items():
        for name, key, (l, t, r, b), *spots in crops:
            im = Image.open(glob.glob(f'{SRC}/*{key}.jpg')[0]).convert('RGB')
            for s in spots: soften(im, s)
            im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
            if im.width > 1400: im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
            im.save(f'upload/photos/{name}.webp', quality=78, method=6)
        print(sport, len(crops))
