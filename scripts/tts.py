"""Generate Greek narration for the fairy tale with edge-tts.

Reads the story from src/fairytale/story.json, writes one MP3 per scene to
public/audio/<scene-id>.mp3, probes each file with ffprobe and writes
src/fairytale/audio-durations.json (scene id -> seconds). The Remotion
composition only reads that committed JSON, so rendering needs no network.

Usage (from the project root):
    py scripts/tts.py            # regenerate every scene
    py scripts/tts.py --force    # same, overwrite existing files
    py scripts/tts.py --voice el-GR-AthinaNeural --rate=-8%

Default voice is el-GR-NestorasNeural (warm storyteller). If the service
throttles a voice (edge-tts "Connection closed before audio", code 1006),
try again a little later or pass --voice el-GR-AthinaNeural.

Requires: `py -m pip install --user edge-tts` and ffprobe on PATH
(or set the FFPROBE environment variable).
"""
from __future__ import annotations

import argparse
import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STORY = ROOT / "src" / "fairytale" / "story.json"
AUDIO_DIR = ROOT / "public" / "audio"
DURATIONS = ROOT / "src" / "fairytale" / "audio-durations.json"

DEFAULT_VOICE = "el-GR-NestorasNeural"
DEFAULT_RATE = "-20%"


def probe_duration(path: Path, ffprobe: str) -> float:
    out = subprocess.check_output(
        [
            ffprobe,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return round(float(out.strip()), 3)


async def synthesize(text: str, out_path: Path, voice: str, rate: str) -> None:
    import edge_tts  # imported lazily so --help works without the package

    communicate = edge_tts.Communicate(text, voice, rate=rate)
    await communicate.save(str(out_path))


async def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--rate", default=DEFAULT_RATE)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ffprobe = os.environ.get("FFPROBE", "ffprobe")
    story = json.loads(STORY.read_text(encoding="utf-8"))
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    durations: dict[str, float] = {}
    for scene in story["scenes"]:
        scene_id = scene["id"]
        text = scene.get("tts") or scene["narration"]
        mp3 = AUDIO_DIR / f"{scene_id}.mp3"
        if args.force or not mp3.exists() or mp3.stat().st_size < 1000:
            print(f"[tts] {scene_id}: {text}")
            last_error: Exception | None = None
            for attempt in range(1, 4):
                try:
                    await synthesize(text, mp3, args.voice, args.rate)
                    if mp3.stat().st_size < 1000:
                        raise RuntimeError("empty audio file")
                    last_error = None
                    break
                except Exception as exc:  # network hiccups / rate limits are common
                    last_error = exc
                    print(f"[tts] {scene_id}: attempt {attempt} failed ({exc}); retrying")
                    await asyncio.sleep(3 * attempt)
            if last_error is not None:
                raise last_error
            await asyncio.sleep(1.5)
        else:
            print(f"[tts] {scene_id}: exists, keeping {mp3.name}")
        durations[scene_id] = probe_duration(mp3, ffprobe)
        print(f"[tts] {scene_id}: {durations[scene_id]:.2f}s")

    payload = {
        "voice": args.voice,
        "rate": args.rate,
        "durations": durations,
        "totalSeconds": round(sum(durations.values()), 3),
    }
    DURATIONS.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total = payload["totalSeconds"]
    print(f"[tts] total narration: {total:.2f}s -> {DURATIONS.relative_to(ROOT)}")

    total_size = sum(p.stat().st_size for p in AUDIO_DIR.glob("*.mp3"))
    print(f"[tts] total MP3 size: {total_size / 1024:.1f} KiB")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
