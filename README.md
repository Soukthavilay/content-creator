# content-creator

Code for short vertical dev videos (TikTok / Reels / Shorts, 1080×1920, Lao audience).
Rendered videos live in the Google Drive folder **content-creator**, not in this repo.

## Stack: which tool does what

| Tool | Job in the pipeline | Where |
| --- | --- | --- |
| **HyperFrames** | Hook / title cards written as plain HTML + CSS, rendered to MP4 | `hyperframes/<episode>-hook/index.html` |
| **Remotion** | Builds the whole episode in React and renders the final MP4 | `remotion/src/episodes/` |
| **GSAP** | Pro easing and timelines, in both. In Remotion it is seeked frame by frame (`useGsap`) so renders are deterministic | `remotion/src/lib/useGsap.ts` |
| **Three.js** | 3D shots via `@remotion/three` (e.g. the "12 files" tower) | `remotion/src/components/FileStorm3D.tsx` |
| **Lottie** | Light JSON vector animations via `@remotion/lottie` | `remotion/public/lottie/*.json` |
| **Voice-over** | Lao voice Chanthavong (`lo-LA-ChanthavongNeural`) via `edge-tts`; lines, timing and length in `voice.json`, music ducks under each line | `scripts/gen-voice.py`, `remotion/src/episodes/<ep>/voice.json` |
| **Sound** | Music and sound effects synthesised in code (no downloads, no licences), placed by second in each episode | `scripts/gen-audio.mjs`, `SOUND` cues in the episode file |

Flow: `gen-audio.mjs` writes the WAVs → HyperFrames renders `remotion/public/hyperframes/<hook>.mp4` → Remotion puts it at 0–3 s and renders the rest → FFmpeg sets loudness to -14 LUFS → `out/<episode>.mp4` → upload to Drive.

## Render an episode

Needs Node 22.19+, FFmpeg, Python 3 with `pip install edge-tts`, and network access to `speech.platform.bing.com`.

```bash
./scripts/render.sh ep01   # "ໜ້ານີ້ໂຫຼດ 8 ວິ" (N+1 query), 44 s
./scripts/render.sh ep02   # "ແກ້ນ້ອຍດຽວ" (POV skit), 25 s
# server without GPU:
REMOTION_GL=swangle ./scripts/render.sh ep01
```

Preview and tweak live:

```bash
node scripts/gen-audio.mjs                               # music + SFX into remotion/public/audio
cd remotion && npm install && npm run studio            # Remotion Studio
cd hyperframes/ep01-hook && npm install && npm run dev  # HyperFrames preview
cd hyperframes/ep01-hook && npm run check               # lint + safe-zone + contrast checks
```

## Rules baked in

- **Safe zone** (`remotion/src/lib/theme.ts → SAFE`): text stays inside the area that TikTok, Reels and Shorts all leave clear: y 288–1248, x 120–888 (x 120–780 below y 840).
- **Lao text** uses Noto Sans Lao from `@fontsource`, bundled locally, so renders never depend on a CDN.
- Subtitles for every spoken line, big, in the middle band (the bottom is covered by app buttons).
- Code at 38px+ in a dark theme so it reads on a phone.
- Sound: Lao voice-over + synth music + SFX. Voice text is written for the ear ("SMS" → "ເອັສເອັມເອັສ"); edit `voice.json`, re-run `gen-voice.py`, check the printed end times.

## Add a new episode

1. Write the voice first: copy `remotion/src/episodes/ep01/voice.json` (`text` is what the voice reads, `caption` is what the screen shows), run `python3 scripts/gen-voice.py epXX` and note each line's length.
2. Copy `remotion/src/episodes/ep01/`, set `BEATS` so each scene starts just before its line, register it in `remotion/src/Root.tsx`.
3. Copy `hyperframes/ep01-hook/` for the hook, change `index.html`, run `npm run check`.
4. Add a music bed in `MUSIC` (`scripts/gen-audio.mjs`) and the episode to `scripts/render.sh`, render, upload the MP4 to Drive.

Scripts for the first three episodes: https://claude.ai/artifact/3ydCug1mpJPty8hAQLPrCt
