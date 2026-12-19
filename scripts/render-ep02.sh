#!/usr/bin/env bash
# Full pipeline for episode 2: HyperFrames hook -> Remotion episode -> out/ep02-small-change.mp4
# Videos are not committed: upload out/*.mp4 to the Google Drive folder "content-creator".
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# Optional overrides for servers without a GPU or without network to download Chrome:
#   REMOTION_GL=swangle CHROME_BIN=/path/to/chrome-headless-shell ./scripts/render-ep02.sh
GL="${REMOTION_GL:-angle}"
EXTRA=()
if [[ -n "${CHROME_BIN:-}" ]]; then EXTRA+=(--browser-executable="$CHROME_BIN"); fi

echo "1/2  HyperFrames: rendering the 0-3s hook (HTML + GSAP)"
(cd "$ROOT/hyperframes/ep02-hook" && npm install --silent && npm run render)

echo "2/2  Remotion: rendering the full 25s episode (GSAP + Three.js + Lottie)"
mkdir -p "$ROOT/out"
(cd "$ROOT/remotion" && npm install --silent && npx remotion render Ep02SmallChange "$ROOT/out/ep02-small-change.mp4" --gl="$GL" "${EXTRA[@]}")

echo "Done: $ROOT/out/ep02-small-change.mp4"
