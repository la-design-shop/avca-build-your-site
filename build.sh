#!/usr/bin/env bash
# Builds the static site.
#   bash build.sh            -> dist/           public site (Vercel): photos shipped as files, leads to Supabase
#   TARGET=artifact bash build.sh -> dist-artifact/  hosted test build (Claude artifact): photos shipped as files,
#                                                   leads to the Google Sheet through the viewer's connector
set -euo pipefail
TARGET="${TARGET:-site}"
OUT=dist; SRC=src
if [ "$TARGET" = "artifact" ]; then
  OUT=dist-artifact
  rm -rf .build-artifact && mkdir .build-artifact
  SRC=.build-artifact/src
  cp -r src "$SRC"
fi
rm -rf "$OUT" && mkdir -p "$OUT/assets/brand"
npx esbuild "$SRC/app.js" "$SRC/view-main.js" --bundle --splitting --chunk-names=chunk-[hash] --format=esm --minify --outdir="$OUT" --log-level=warning
cat css/fonts.css css/templates.css css/tpl-*.css css/app.css | sed 's#url(\.\./assets/#url(assets/#g' > "$OUT/styles.src.css"
npx esbuild "$OUT/styles.src.css" --minify --log-level=warning --outfile="$OUT/styles.css" && rm "$OUT/styles.src.css"
for p in index.html view.html; do
  python3 - "$p" "$OUT" "$TARGET" <<'PY'
import re, sys
p, out, target = sys.argv[1:4]
s = open(p).read()
s = re.sub(r'\s*<link rel="stylesheet" href="/css/[^"]+">', '', s)
s = s.replace('</head>', '<link rel="stylesheet" href="styles.css">\n</head>', 1)
s = s.replace('/src/app.js', 'app.js').replace('/src/view-main.js', 'view-main.js')
if target == 'artifact' and p == 'index.html':
    s = s.replace('</title>', '</title>\n<meta name="claude:search" content="A clickable test build of the LeagueApps Design Shop booth customizer. Pick a club website style, add a name, colors and a mark, then scroll the finished site and send it. Booth and phone flows, with leads saved to a Google Sheet.">', 1)
open(out + '/' + p, 'w').write(s)
PY
done
cp assets/brand/*.svg "$OUT/assets/brand/"
mkdir -p "$OUT/assets/app" "$OUT/assets/thumbs" "$OUT/assets/attract" && cp assets/app/*.png "$OUT/assets/app/" && cp assets/thumbs/*.webp "$OUT/assets/thumbs/" && cp assets/attract/*.webp "$OUT/assets/attract/" && cp manifest.webmanifest "$OUT/"
mkdir -p "$OUT/assets/fonts" && cp assets/fonts/*.woff2 "$OUT/assets/fonts/"
mkdir -p "$OUT/photos" && cp upload/photos/*.webp "$OUT/photos/"

