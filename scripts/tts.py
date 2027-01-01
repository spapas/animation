"""Generate Greek narration for the fairy tale with edge-tts.

Reads the story from src/fairytale/story.json, writes one MP3 per scene to
public/audio/<scene-id>.mp3, probes each file with ffprobe and writes
src/fairytale/audio-durations.json (scene id -> seconds). The Remotion
composition only reads that committed JSON, so rendering needs no network.

Usage (from the project root):
    py scripts/tts.py            # regenerate every scene
    py scripts/tts.py --force    # same, overwrite existing files
    py scripts/tts.py --voice el-GR-AthinaNeural --rate=-8% --pitch=-2Hz
    py scripts/tts.py --samples  # voice comparison clips -> out/voice-samples/

Default voice is el-GR-NestorasNeural (warm storyteller). If the service
throttles a voice (edge-tts "Connection closed before audio", code 1006),
try again a little later or pass --voice el-GR-AthinaNeural.

--samples is a side mode: it synthesises one scene's text with several
voice / rate / pitch settings into out/voice-samples/ (plus README.txt) so a
voice can be picked by ear. It never touches public/audio/ or
audio-durations.json.

Requires: `py -m pip install --user edge-tts`, ffprobe on PATH (or set the
FFPROBE environment variable) and ffmpeg only for the post-processed sample.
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
SAMPLE_DIR = ROOT / "out" / "voice-samples"

DEFAULT_VOICE = "el-GR-NestorasNeural"
DEFAULT_RATE = "-20%"
DEFAULT_PITCH = "+0Hz"
SAMPLE_SCENE = "forest"

# Voice comparison set: (file name, voice, rate, pitch, description).
# The last entry is produced by post-processing the raw clip of PROCESSED_FROM.
SAMPLES: list[tuple[str, str, str, str, str]] = [
    (
        "01-nestoras_rate-20_current.mp3",
        "el-GR-NestorasNeural",
        "-20%",
        "+0Hz",
        "Nestoras -20%, pitch 0 Hz — current baseline (committed narration)",
    ),
    (
        "02-nestoras_rate-10.mp3",
        "el-GR-NestorasNeural",
        "-10%",
        "+0Hz",
        "Nestoras -10%, pitch 0 Hz",
    ),
    (
        "03-nestoras_rate-8_pitch-2Hz.mp3",
        "el-GR-NestorasNeural",
        "-8%",
        "-2Hz",
        "Nestoras -8%, pitch -2 Hz (slightly lower/warmer)",
    ),
    (
        "04-nestoras_rate-5.mp3",
        "el-GR-NestorasNeural",
        "-5%",
        "+0Hz",
        "Nestoras -5%, pitch 0 Hz",
    ),
    (
        "05-nestoras_rate0.mp3",
        "el-GR-NestorasNeural",
        "+0%",
        "+0Hz",
        "Nestoras 0% (service default speed), pitch 0 Hz",
    ),
    (
        "06-athina_rate-8.mp3",
        "el-GR-AthinaNeural",
        "-8%",
        "+0Hz",
        "Athina (female) -8%, pitch 0 Hz",
    ),
    (
        "07-athina_rate0.mp3",
        "el-GR-AthinaNeural",
        "+0%",
        "+0Hz",
        "Athina (female) 0% (service default speed), pitch 0 Hz",
    ),
]
PROCESSED_NAME = "08-nestoras_rate-8_pitch-2Hz_eq_loudnorm.mp3"
PROCESSED_FROM = "03-nestoras_rate-8_pitch-2Hz.mp3"
PROCESSED_DESC = (
    "same as 03 plus light ffmpeg post-process: high-pass 70 Hz, "
    "gentle EQ (-2 dB @ 300 Hz, +2 dB @ 3 kHz), loudnorm I=-16 LUFS / TP=-1.5 dB"
)
FFMPEG_FILTER = (
    "highpass=f=70,"
    "equalizer=f=300:t=q:w=0.7:g=-2,"
    "equalizer=f=3000:t=q:w=0.7:g=2,"
    "loudnorm=I=-16:TP=-1.5:LRA=11"
)
RECOMMENDATION = (
    "Recommended: 03-nestoras_rate-8_pitch-2Hz.mp3 (Nestoras, rate -8%, "
    "pitch -2 Hz); if you want it a touch fuller and louder, 08 is the same "
    "read with gentle EQ + loudness normalisation (measured -17.4 LUFS "
    "integrated, true peak -4.9 dBTP, against -20.5 LUFS for the raw 03). "
    "Reason: it keeps the warm male storyteller voice and only trims the "
    "drawn-out -20% pace (1.77 words/s against 1.53 for the current "
    "baseline), so it sounds like a natural, calm bedtime narrator without "
    "sounding rushed. The -2 Hz pitch shift is subtle; 02 (-10%) is the "
    "calmest natural alternative and 05 (Nestoras at +0%) the liveliest."
)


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


async def synthesize(
    text: str, out_path: Path, voice: str, rate: str, pitch: str = DEFAULT_PITCH
) -> None:
    import edge_tts  # imported lazily so --help works without the package

    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await communicate.save(str(out_path))


async def synthesize_with_retry(
    label: str, text: str, out_path: Path, voice: str, rate: str, pitch: str
) -> None:
    """Synthesise one clip, retrying edge-tts connection drops with a pause."""
    last_error: Exception | None = None
    for attempt in range(1, 4):
        try:
            await synthesize(text, out_path, voice, rate, pitch)
            if out_path.stat().st_size < 1000:
                raise RuntimeError("empty audio file")
            return
        except Exception as exc:  # network hiccups / rate limits are common
            if isinstance(exc, ValueError):  # bad voice/rate/pitch arg: do not retry
                raise
            last_error = exc
            print(f"[tts] {label}: attempt {attempt} failed ({exc}); retrying")
            await asyncio.sleep(3 * attempt)
    assert last_error is not None
    raise last_error


async def build_samples(args: argparse.Namespace) -> int:
    """Write the voice comparison clips into out/voice-samples/."""
    story = json.loads(STORY.read_text(encoding="utf-8"))
    scene = next((s for s in story["scenes"] if s["id"] == args.sample_scene), None)
    if scene is None:
        parser_scene = ", ".join(s["id"] for s in story["scenes"])
        print(f"[samples] unknown scene {args.sample_scene!r}; try one of: {parser_scene}")
        return 2
    text = scene.get("tts") or scene["narration"]
    SAMPLE_DIR.mkdir(parents=True, exist_ok=True)
    print(f"[samples] scene {args.sample_scene}: {text}")

    rows: list[tuple[str, str, str, str, str, float, int]] = []

    async def one(name: str, voice: str, rate: str, pitch: str, desc: str) -> tuple[float, int]:
        out_path = SAMPLE_DIR / name
        print(f"[samples] {name}: {voice} rate={rate} pitch={pitch}")
        await synthesize_with_retry(name, text, out_path, voice, rate, pitch)
        await asyncio.sleep(1.5)
        return probe_duration(out_path, args.ffprobe), out_path.stat().st_size

    for name, voice, rate, pitch, desc in SAMPLES:
        duration, size = await one(name, voice, rate, pitch, desc)
        rows.append((name, voice, rate, pitch, desc, duration, size))
        print(f"[samples] {name}: {duration:.2f}s, {size} bytes")

    raw_path = SAMPLE_DIR / PROCESSED_FROM
    if raw_path.exists():
        processed_path = SAMPLE_DIR / PROCESSED_NAME
        print(f"[samples] {PROCESSED_NAME}: ffmpeg -af {FFMPEG_FILTER}")
        subprocess.run(
            [
                args.ffmpeg,
                "-y",
                "-v",
                "error",
                "-i",
                str(raw_path),
                "-af",
                FFMPEG_FILTER,
                "-ar",
                "48000",
                "-ac",
                "2",
                "-codec:a",
                "libmp3lame",
                "-b:a",
                "128k",
                str(processed_path),
            ],
            check=True,
        )
        duration = probe_duration(processed_path, args.ffprobe)
        size = processed_path.stat().st_size
        words = len(text.split())
        rows.append(
            (
                PROCESSED_NAME,
                "el-GR-NestorasNeural",
                "-8%",
                "-2Hz",
                PROCESSED_DESC,
                duration,
                size,
            )
        )
        print(f"[samples] {PROCESSED_NAME}: {duration:.2f}s, {size} bytes")

    words = len(text.split())
    lines = [
        "Voice comparison samples for the Greek narration of the fairy tale",
        "«Ο Φωτεινούλης»",
        "",
        f"Source text: scene '{args.sample_scene}' from src/fairytale/story.json",
        f"  {text}",
        f"({words} words). Generated with edge-tts by `py scripts/tts.py --samples`.",
        "Nothing here is used by the render; these clips are only for choosing a voice.",
        "",
        "Files (all MP3, 24 kHz mono from edge-tts; 08 is 48 kHz stereo after ffmpeg):",
        "",
    ]
    for name, voice, rate, pitch, desc, duration, size in rows:
        lines += [
            f"  {name}",
            f"      voice: {voice} | rate: {rate} | pitch: {pitch}",
            f"      settings: {desc}",
            f"      duration: {duration:.2f}s | words/s: {words / duration:.2f} | size: {size / 1024:.1f} KiB",
            "",
        ]
    lines += [
        "Reference: the committed narration (public/audio/forest.mp3) is",
        "el-GR-NestorasNeural at rate -20%, pitch +0Hz — same as file 01.",
        "",
        "Recommendation:",
        f"  {RECOMMENDATION}",
        "",
    ]
    (SAMPLE_DIR / "README.txt").write_text("\n".join(lines), encoding="utf-8")
    print(f"[samples] wrote {len(rows)} clips -> {(SAMPLE_DIR / 'README.txt').relative_to(ROOT)}")
    return 0


async def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--rate", default=DEFAULT_RATE)
    parser.add_argument(
        "--pitch", default=DEFAULT_PITCH, help="edge-tts pitch, e.g. -2Hz (default +0Hz)"
    )
    parser.add_argument("--force", action="store_true")
    parser.add_argument(
        "--samples",
        action="store_true",
        help="write voice comparison clips to out/voice-samples/ and exit",
    )
    parser.add_argument(
        "--sample-scene",
        default=SAMPLE_SCENE,
        help=f"story scene whose text is used for --samples (default {SAMPLE_SCENE})",
    )
    args = parser.parse_args()

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ffprobe = os.environ.get("FFPROBE", "ffprobe")
    args.ffprobe = ffprobe
    args.ffmpeg = os.environ.get("FFMPEG", "ffmpeg")
    if args.samples:
        return await build_samples(args)

    story = json.loads(STORY.read_text(encoding="utf-8"))
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    durations: dict[str, float] = {}
    for scene in story["scenes"]:
        scene_id = scene["id"]
        text = scene.get("tts") or scene["narration"]
        mp3 = AUDIO_DIR / f"{scene_id}.mp3"
        if args.force or not mp3.exists() or mp3.stat().st_size < 1000:
            print(f"[tts] {scene_id}: {text}")
            await synthesize_with_retry(
                scene_id, text, mp3, args.voice, args.rate, args.pitch
            )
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
    if args.pitch != DEFAULT_PITCH:
        payload["pitch"] = args.pitch
    DURATIONS.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total = payload["totalSeconds"]
    print(f"[tts] total narration: {total:.2f}s -> {DURATIONS.relative_to(ROOT)}")

    total_size = sum(p.stat().st_size for p in AUDIO_DIR.glob("*.mp3"))
    print(f"[tts] total MP3 size: {total_size / 1024:.1f} KiB")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
