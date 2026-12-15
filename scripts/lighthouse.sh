#!/usr/bin/env bash
# Kjører Lighthouse mot lokal server (port 4322) for utvalgte sider, mobil og desktop.
OUT=${1:-lighthouse}; mkdir -p "$OUT"
export CHROME_PATH="/c/Program Files/Google/Chrome/Application/chrome.exe"
PATHS=${2:-"/ /tjenester /priser /arbeid /arbeid/clean-carz /om /kontakt /start /personvern"}
for path in $PATHS; do
  name=$(echo "$path" | sed 's#^/$#forside#; s#^/##; s#/#-#g')
  for preset in mobile desktop; do
    extra=""; [ "$preset" = desktop ] && extra="--preset=desktop"
    npx --yes lighthouse@12 "http://localhost:4322$path" $extra --quiet --chrome-flags="--headless=new" \
      --only-categories=performance,accessibility,best-practices,seo --output=json --output-path="$OUT/$name-$preset.json" >/dev/null 2>&1
    node -e "const r=require('$OUT/$name-$preset.json');const c=r.categories;const a=r.audits;console.log('$name $preset'.padEnd(28),['performance','accessibility','best-practices','seo'].map(k=>Math.round(c[k].score*100)).join(' / '),'| LCP',a['largest-contentful-paint'].displayValue,'| CLS',a['cumulative-layout-shift'].displayValue,'| TBT',a['total-blocking-time'].displayValue)"
  done
done
