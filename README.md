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

Flow: HyperFrames renders `remotion/public/hyperframes/<hook>.mp4` → Remotion puts it at 0–3 s and renders the rest → `out/<episode>.mp4` → upload to Drive.

## Render episode 2 ("ແກ້ນ້ອຍດຽວ")

Needs Node 22.19+ and FFmpeg.

```bash
./scripts/render-ep02.sh
# server without GPU:
REMOTION_GL=swangle ./scripts/render-ep02.sh
```

Preview and tweak live:

```bash
cd remotion && npm install && npm run studio            # Remotion Studio
cd hyperframes/ep02-hook && npm install && npm run dev  # HyperFrames preview
cd hyperframes/ep02-hook && npm run check               # lint + safe-zone + contrast checks
```

## Rules baked in

- **Safe zone** (`remotion/src/lib/theme.ts → SAFE`): text stays inside the area that TikTok, Reels and Shorts all leave clear: y 288–1248, x 120–888 (x 120–780 below y 840).
- **Lao text** uses Noto Sans Lao from `@fontsource`, bundled locally, so renders never depend on a CDN.
- Subtitles for every spoken line, big, in the middle band (the bottom is covered by app buttons).
- Code at 38px+ in a dark theme so it reads on a phone.
- No sound in the render yet: add voice / trending music in the app or in a later step.

## Add a new episode

1. Copy `remotion/src/episodes/ep02/` and register it in `remotion/src/Root.tsx`.
2. Copy `hyperframes/ep02-hook/` for its hook, change `index.html`, run `npm run check`.
3. Copy `scripts/render-ep02.sh`, render, upload the MP4 to Drive.

Scripts for the first three episodes: https://claude.ai/artifact/3ydCug1mpJPty8hAQLPrCt
