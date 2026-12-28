#!/usr/bin/env bash
# three.js (MIT) ve Barlow Condensed (OFL) dosyalarını uygulamanın içine koyar; oyun internetsiz açılır.
set -euo pipefail
cd "$(dirname "$0")/.."
A="$PWD/app/src/main/assets"; T=$(mktemp -d); cd "$T"
npm pack three@0.128.0 @fontsource/barlow-condensed@5.1.0 >/dev/null
for f in *.tgz; do mkdir -p "${f%.tgz}"; tar xzf "$f" -C "${f%.tgz}"; done
cp three-0.128.0/package/build/three.min.js "$A/three.min.js"
cp three-0.128.0/package/LICENSE "$A/three-LICENSE.txt"
F=$(echo fontsource-barlow-condensed-*/package)
cp "$F/LICENSE" "$A/barlow-LICENSE.txt"; : > "$A/yazi.css"
for w in 600 700 800; do for k in latin latin-ext; do
  cp "$F/files/barlow-condensed-$k-$w-normal.woff2" "$A/"
  [ $k = latin ] && U="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122" || U="U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1EFF,U+20A0-20AB,U+20AD-20CF"
  echo "@font-face{font-family:'Barlow Condensed';font-weight:$w;font-display:swap;src:url(barlow-condensed-$k-$w-normal.woff2) format('woff2');unicode-range:$U}" >> "$A/yazi.css"
done; done
grep -q "REVISION\|128" "$A/three.min.js"; ls -la "$A"
