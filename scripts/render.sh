#!/usr/bin/env bash
# Full pipeline for one episode:
#   synth music + SFX -> Lao voice-over -> HyperFrames hook -> Remotion episode -> loudness -> out/<ep>.mp4
# Usage: ./scripts/render.sh ep01        (episode ids and compositions are listed below)
# Videos are not committed: upload out/*.mp4 to the Google Drive folder "content-creator".
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
EP="${1:?usage: render.sh <ep01|ep02>}"

case "$EP" in
  ep01) COMP=Ep01NPlusOne; NAME=ep01-n-plus-one ;;
  ep02) COMP=Ep02SmallChange; NAME=ep02-small-change ;;
  *) echo "unknown episode $EP"; exit 1 ;;
esac

# Optional overrides for servers without a GPU or without network to download Chrome:
#   REMOTION_GL=swangle CHROME_BIN=/path/to/chrome-headless-shell ./scripts/render.sh ep01
GL="${REMOTION_GL:-angle}"
EXTRA=()
if [[ -n "${CHROME_BIN:-}" ]]; then EXTRA+=(--browser-executable="$CHROME_BIN"); fi

echo "1/4  Music + sound effects"
node "$ROOT/scripts/gen-audio.mjs" > /dev/null
echo "2/4  Lao voice-over (Chanthavong, needs: pip install edge-tts)"
python3 "$ROOT/scripts/gen-voice.py" "$EP"

echo "3/4  HyperFrames hook (HTML + GSAP)"
(cd "$ROOT/hyperframes/$EP-hook" && npm install --silent && npm run render)

echo "4/4  Remotion episode, then loudness to -14 LUFS (TikTok/Reels/Shorts level)"
mkdir -p "$ROOT/out"
(cd "$ROOT/remotion" && npm install --silent && npx remotion render "$COMP" "$ROOT/out/$NAME.raw.mp4" --gl="$GL" "${EXTRA[@]}")
ffmpeg -v error -y -i "$ROOT/out/$NAME.raw.mp4" -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart \
  "$ROOT/out/$NAME.mp4"
rm "$ROOT/out/$NAME.raw.mp4"

echo "Done: $ROOT/out/$NAME.mp4"
