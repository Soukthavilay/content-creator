#!/usr/bin/env bash
# Full pipeline for episode 2: synth audio -> HyperFrames hook -> Remotion episode -> loudness -> out/ep02-small-change.mp4
# Videos are not committed: upload out/*.mp4 to the Google Drive folder "content-creator".
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# Optional overrides for servers without a GPU or without network to download Chrome:
#   REMOTION_GL=swangle CHROME_BIN=/path/to/chrome-headless-shell ./scripts/render-ep02.sh
GL="${REMOTION_GL:-angle}"
EXTRA=()
if [[ -n "${CHROME_BIN:-}" ]]; then EXTRA+=(--browser-executable="$CHROME_BIN"); fi

echo "0/3  Generating music, sound effects and voice-over"
node "$ROOT/scripts/gen-audio.mjs" > /dev/null
echo "     Lao voice-over (Chanthavong, needs: pip install edge-tts)"
python3 "$ROOT/scripts/gen-voice.py" ep02

echo "1/3  HyperFrames: rendering the 0-3s hook (HTML + GSAP)"
(cd "$ROOT/hyperframes/ep02-hook" && npm install --silent && npm run render)

echo "2/3  Remotion: rendering the full 25s episode (GSAP + Three.js + Lottie)"
mkdir -p "$ROOT/out"
(cd "$ROOT/remotion" && npm install --silent && npx remotion render Ep02SmallChange "$ROOT/out/ep02-small-change.raw.mp4" --gl="$GL" "${EXTRA[@]}")

echo "3/3  FFmpeg: loudness to -14 LUFS (TikTok/Reels/Shorts level), video copied untouched"
ffmpeg -v error -y -i "$ROOT/out/ep02-small-change.raw.mp4" -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart \
  "$ROOT/out/ep02-small-change.mp4"
rm "$ROOT/out/ep02-small-change.raw.mp4"

echo "Done: $ROOT/out/ep02-small-change.mp4"
