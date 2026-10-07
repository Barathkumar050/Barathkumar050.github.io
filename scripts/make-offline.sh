#!/usr/bin/env bash
# Turns the static export in ./out into a folder that can be opened directly
# from the filesystem (file://) by rewriting root-absolute asset URLs to
# relative ones. Next.js emits "/_next/..." and the game references
# "/parts/...", "/bikes/..." etc., none of which resolve under file://.
set -euo pipefail

SRC="${1:-out}"
DEST="${2:-dist/play-in-browser}"

if [ ! -f "$SRC/index.html" ]; then
  echo "No static export found at $SRC. Run: CAPACITOR_BUILD=1 pnpm exec next build" >&2
  exit 1
fi

mkdir -p "$(dirname "$DEST")"
[ -d "$DEST" ] && rm -r "$DEST"
cp -r "$SRC" "$DEST"

# Root-absolute -> document-relative, in HTML, JS, flight payloads and CSS.
find "$DEST" \( -name "*.html" -o -name "*.js" -o -name "*.css" -o -name "*.txt" -o -name "*.webmanifest" \) -print0 \
  | xargs -0 sed -i -E 's#(["'"'"'`(])/(_next|parts|bikes|art|reviewers|icons|audio|icon\.svg|apple-icon\.png|placeholder|manifest\.webmanifest)#\1./\2#g'

# CSS url()s resolve relative to the stylesheet (_next/static/chunks/), not the page.
find "$DEST/_next/static/chunks" -name "*.css" -print0 \
  | xargs -0 sed -i -E 's#url\(\./(art|parts|bikes|icons)#url(../../../\1#g'

# Chromium (Chrome, Edge, Brave) gives every file:// document the opaque origin
# "null", so a <script crossorigin> is fetched in CORS mode and blocked. The app
# bundles carry that attribute, which left the page stuck on the loading screen.
# Drop it from the tags and from the matching flight-payload entries so React
# does not re-inject the scripts in CORS mode.
find "$DEST" -name "*.html" -print0 \
  | xargs -0 sed -i -E 's# crossorigin=""##g; s#crossOrigin\\":\\"\\"#crossOrigin\\":\\"$undefined\\"#g'

# Next's client bootstrap derives the asset base from document.currentScript.src
# and asserts it contains "/_next/". The resolved src is absolute, so this one
# literal must stay root-form; it then yields a correct absolute base under file://.
find "$DEST/_next/static/chunks" -name "*.js" -print0 \
  | xargs -0 sed -i 's#t\.indexOf("\./_next/")#t.indexOf("/_next/")#g'

echo "Offline build ready: $DEST/index.html"
