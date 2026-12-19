#!/usr/bin/env python3
"""
Lao voice-over with Microsoft's Chanthavong neural voice (the same voice SpeechGen offers), via edge-tts.

    pip install edge-tts
    python3 scripts/gen-voice.py ep02

Reads remotion/src/episodes/<ep>/voice.json, writes one MP3 per line to
remotion/public/audio/vo/<ep>/<id>.mp3 and stores each line's length back in voice.json ("dur")
so Remotion can duck the music. Check the printed end times fit the scenes. Text is written for the ear: "SMS" -> "ເອັສເອັມເອັສ", "5" -> "ຫ້າ".
Needs network access to speech.platform.bing.com.
"""
import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

import certifi
import edge_tts

# Behind a TLS-inspecting proxy (e.g. a cloud sandbox), trust its CA bundle and route through it.
if os.environ.get("SSL_CERT_FILE"):
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

ROOT = Path(__file__).resolve().parent.parent


async def main(ep: str) -> None:
    spec = json.loads((ROOT / "remotion/src/episodes" / ep / "voice.json").read_text(encoding="utf-8"))
    out_dir = ROOT / "remotion/public/audio/vo" / ep
    out_dir.mkdir(parents=True, exist_ok=True)
    for line in spec["lines"]:
        path = out_dir / f"{line['id']}.mp3"
        tts = edge_tts.Communicate(line["text"], spec["voice"], rate=line.get("rate", "+0%"), pitch=line.get("pitch", "+0Hz"), proxy=PROXY)
        await tts.save(str(path))
        dur = float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]
        ).strip())
        print(f"{line['id']}: {dur:.2f}s  (starts {line['at']}s, ends {line['at'] + dur:.2f}s)")
        line["dur"] = round(dur, 2)
    # Durations go back into voice.json so Remotion can duck the music under each line.
    spec_path = ROOT / "remotion/src/episodes" / ep / "voice.json"
    spec_path.write_text(json.dumps(spec, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "ep02"))
