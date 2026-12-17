#!/usr/bin/env bash
# Builds the deployable static site into dist/: two minified ES module bundles, one stylesheet, two pages, brand SVGs.
set -euo pipefail
rm -rf dist && mkdir -p dist/assets/brand
npx esbuild src/app.js src/view-main.js --bundle --splitting --chunk-names=chunk-[hash] --format=esm --minify --outdir=dist --log-level=warning
cat css/fonts.css css/templates.css css/tpl-*.css css/app.css > dist/styles.src.css
npx esbuild dist/styles.src.css --minify --log-level=warning --outfile=dist/styles.css && rm dist/styles.src.css
for p in index.html view.html; do
  python3 - "$p" <<'PY'
import re, sys
p = sys.argv[1]; s = open(p).read()
s = re.sub(r'\s*<link rel="stylesheet" href="/css/[^"]+">', '', s)
s = s.replace('</head>', '<link rel="stylesheet" href="/styles.css">\n</head>', 1)
s = s.replace('/src/app.js', '/app.js').replace('/src/view-main.js', '/view-main.js')
open('dist/' + p, 'w').write(s)
PY
done
cp assets/brand/*.svg dist/assets/brand/
cp vercel.json dist/
