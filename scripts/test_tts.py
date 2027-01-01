"""Offline self-tests for scripts/tts.py (no network, no edge-tts).

Exercises the staged publish logic: a failed or interrupted synthesis or
probe must leave public/audio and audio-durations.json untouched, a
successful run must publish both together, and a failure while publishing
must roll the already-replaced clips and metadata back.

Run from the project root:
    py scripts/test_tts.py
    py -m unittest scripts/test_tts.py -v
"""
from __future__ import annotations

import argparse
import asyncio
import contextlib
import importlib.util
import io
import json
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
TTYS_PATH = HERE / "tts.py"

spec = importlib.util.spec_from_file_location("tts", TTYS_PATH)
tts = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(tts)

FAST_SLEEP = mock.patch.object(tts.asyncio, "sleep", new=mock.AsyncMock())


def make_args(**overrides) -> argparse.Namespace:
    values = dict(
        voice=tts.DEFAULT_VOICE,
        rate=tts.DEFAULT_RATE,
        pitch=tts.DEFAULT_PITCH,
        force=True,
        ffprobe="ffprobe",
        ffmpeg="ffmpeg",
        samples=False,
        sample_scene=tts.SAMPLE_SCENE,
    )
    values.update(overrides)
    return argparse.Namespace(**values)


class TtsPublishTests(unittest.TestCase):
    """Each test works in a temp project layout: audio/, story, durations."""

    def setUp(self) -> None:
        self.tmp = Path(tempfile.mkdtemp(prefix="tts-test-"))
        self.addCleanup(shutil.rmtree, self.tmp, ignore_errors=True)
        self.audio_dir = self.tmp / "public" / "audio"
        self.audio_dir.mkdir(parents=True)
        self.durations_path = self.tmp / "src" / "fairytale" / "audio-durations.json"
        self.durations_path.parent.mkdir(parents=True)
        self.story_path = self.tmp / "src" / "fairytale" / "story.json"
        self.stage_parent = self.tmp / "out"

        self.story = {
            "scenes": [
                {"id": "a", "narration": "Alpha ένα."},
                {"id": "b", "narration": "Beta δύο."},
                {"id": "c", "narration": "Gamma τρία."},
            ]
        }
        self.story_path.write_text(json.dumps(self.story, ensure_ascii=False), encoding="utf-8")

        self.old_clips = {sid: f"OLD-{sid}-".encode() + b"x" * 2000 for sid in ("a", "b", "c")}
        for sid, data in self.old_clips.items():
            (self.audio_dir / f"{sid}.mp3").write_bytes(data)
        self.old_meta = {
            "voice": "el-GR-NestorasNeural",
            "rate": "-20%",
            "durations": {"a": 7.0, "b": 8.0, "c": 9.0},
            "totalSeconds": 24.0,
        }
        self.old_meta_bytes = (json.dumps(self.old_meta, ensure_ascii=False, indent=2) + "\n").encode()
        self.durations_path.write_bytes(self.old_meta_bytes)

    def snapshot_public(self) -> dict[str, bytes]:
        return {p.name: p.read_bytes() for p in sorted(self.audio_dir.glob("*"))}

    def assert_untouched(self) -> None:
        snap = self.snapshot_public()
        self.assertEqual(sorted(snap), ["a.mp3", "b.mp3", "c.mp3"], "stray files in audio dir")
        for sid, data in self.old_clips.items():
            self.assertEqual(snap[f"{sid}.mp3"], data, f"{sid}.mp3 was modified")
        self.assertEqual(self.durations_path.read_bytes(), self.old_meta_bytes)
        # staging directory was cleaned up
        leftovers = list(self.stage_parent.glob("tts-staging-*")) if self.stage_parent.exists() else []
        self.assertEqual(leftovers, [], "staging directory left behind")

    def fake_synth(self, fail_on: str | None = None, exc: BaseException | None = None):
        async def _synth(text: str, out_path: Path, voice: str, rate: str, pitch: str) -> None:
            data = f"NEW|{voice}|{rate}|{pitch}|{text}".encode() + b"y" * 2000
            if fail_on is not None and fail_on in text:
                # simulate edge-tts writing nothing / a truncated file then failing
                out_path.write_bytes(b"")
                raise exc or ConnectionError("service closed the connection before audio (1006)")
            out_path.write_bytes(data)

        return _synth

    def fake_probe(self, durations: dict[str, float] | None = None):
        def _probe(path: Path, ffprobe: str) -> float:
            if durations is not None:
                return durations[Path(path).stem]
            return 1.0 + len(Path(path).read_bytes()) % 7 / 10

        return _probe

    def run_regen(self, args: argparse.Namespace) -> int:
        """Run the regenerate pipeline against the temp project, muting its logs."""
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            return asyncio.run(
                tts.regenerate(
                    args,
                    story_path=self.story_path,
                    audio_dir=self.audio_dir,
                    durations_path=self.durations_path,
                    stage_parent=self.stage_parent,
                )
            )

    # -- happy path ---------------------------------------------------------

    def test_success_publishes_clips_and_metadata_together(self) -> None:
        args = make_args(voice="el-GR-AthinaNeural", rate="+0%")
        with FAST_SLEEP, \
                mock.patch.object(tts, "synthesize", side_effect=self.fake_synth()), \
                mock.patch.object(tts, "probe_duration", side_effect=self.fake_probe({"a": 6.0, "b": 5.5, "c": 4.25})):
            rc = self.run_regen(args)
        self.assertEqual(rc, 0)
        for sid, text in (("a", "Alpha ένα."), ("b", "Beta δύο."), ("c", "Gamma τρία.")):
            self.assertEqual(
                (self.audio_dir / f"{sid}.mp3").read_bytes(),
                f"NEW|el-GR-AthinaNeural|+0%|+0Hz|{text}".encode() + b"y" * 2000,
            )
        meta = json.loads(self.durations_path.read_text(encoding="utf-8"))
        self.assertEqual(meta["voice"], "el-GR-AthinaNeural")
        self.assertEqual(meta["rate"], "+0%")
        self.assertEqual(meta["durations"], {"a": 6.0, "b": 5.5, "c": 4.25})
        self.assertEqual(meta["totalSeconds"], 15.75)
        self.assertNotIn("pitch", meta)
        self.assertEqual(sorted(p.name for p in self.audio_dir.iterdir()), ["a.mp3", "b.mp3", "c.mp3"])
        self.assertEqual(list(self.stage_parent.glob("tts-staging-*")), [])
        # no temp files next to the durations JSON
        self.assertEqual(sorted(p.name for p in self.durations_path.parent.iterdir()), ["audio-durations.json", "story.json"])

    # -- failure before publishing ------------------------------------------

    def test_synthesis_failure_leaves_committed_audio_and_metadata_untouched(self) -> None:
        args = make_args()
        with FAST_SLEEP, \
                mock.patch.object(tts, "synthesize", side_effect=self.fake_synth(fail_on="Gamma")), \
                mock.patch.object(tts, "probe_duration", side_effect=self.fake_probe({"a": 1.0, "b": 1.0, "c": 1.0})):
            with self.assertRaises(Exception):
                self.run_regen(args)
        self.assert_untouched()

    def test_keyboard_interrupt_leaves_committed_audio_and_metadata_untouched(self) -> None:
        args = make_args()
        with FAST_SLEEP, \
                mock.patch.object(tts, "synthesize", side_effect=self.fake_synth(fail_on="Beta", exc=KeyboardInterrupt())), \
                mock.patch.object(tts, "probe_duration", side_effect=self.fake_probe({"a": 1.0, "b": 1.0, "c": 1.0})):
            with self.assertRaises(KeyboardInterrupt):
                self.run_regen(args)
        self.assert_untouched()

    def test_probe_failure_leaves_committed_audio_and_metadata_untouched(self) -> None:
        args = make_args()

        def bad_probe(path: Path, ffprobe: str) -> float:
            if Path(path).stem == "b":
                raise RuntimeError("ffprobe failed: invalid data")
            return 1.0

        with FAST_SLEEP, \
                mock.patch.object(tts, "synthesize", side_effect=self.fake_synth()), \
                mock.patch.object(tts, "probe_duration", side_effect=bad_probe):
            with self.assertRaises(RuntimeError):
                self.run_regen(args)
        self.assert_untouched()

    # -- failure while publishing -------------------------------------------

    def test_publish_failure_midway_rolls_back_clips_and_metadata(self) -> None:
        args = make_args()
        real_move = tts._move
        failed_once = {"done": False}

        def flaky_move(src: Path, dst: Path) -> None:
            if Path(dst).name == "b.mp3" and not failed_once["done"]:
                failed_once["done"] = True
                raise OSError("disk full (simulated)")
            real_move(src, dst)

        with FAST_SLEEP, \
                mock.patch.object(tts, "synthesize", side_effect=self.fake_synth()), \
                mock.patch.object(tts, "probe_duration", side_effect=self.fake_probe({"a": 1.0, "b": 1.0, "c": 1.0})), \
                mock.patch.object(tts, "_move", side_effect=flaky_move):
            with self.assertRaises(OSError):
                self.run_regen(args)
        # a.mp3 had already been replaced before b.mp3 failed; it must be back to the old bytes
        self.assertTrue(failed_once["done"])
        self.assert_untouched()

    def test_publish_failure_on_durations_rolls_back_clips(self) -> None:
        args = make_args()
        real_write = tts._write_durations_atomic

        def failing_write(path: Path, payload: dict) -> None:
            raise OSError("cannot write durations (simulated)")

        with FAST_SLEEP, \
                mock.patch.object(tts, "synthesize", side_effect=self.fake_synth()), \
                mock.patch.object(tts, "probe_duration", side_effect=self.fake_probe({"a": 1.0, "b": 2.0, "c": 3.0})), \
                mock.patch.object(tts, "_write_durations_atomic", side_effect=failing_write):
            with self.assertRaises(OSError):
                self.run_regen(args)
        self.assertTrue(real_write is not failing_write)
        self.assert_untouched()

    # -- retry/.part behaviour kept -----------------------------------------

    def test_retry_keeps_part_file_isolation(self) -> None:
        target = self.tmp / "retry.mp3"
        target.write_bytes(b"OLD-CONTENT" * 200)
        calls = {"n": 0}

        async def flaky_synth(text: str, out_path: Path, voice: str, rate: str, pitch: str) -> None:
            calls["n"] += 1
            self.assertTrue(out_path.name.endswith(".part.mp3"), "clip must be written to .part.mp3 first")
            if calls["n"] < 3:
                out_path.write_bytes(b"")  # throttled attempt wrote nothing
                raise ConnectionError("close code 1006")
            out_path.write_bytes(b"NEW-CONTENT" * 200)

        with FAST_SLEEP, mock.patch.object(tts, "synthesize", side_effect=flaky_synth), \
                contextlib.redirect_stdout(io.StringIO()):
            asyncio.run(tts.synthesize_with_retry("retry", "text", target, "v", "+0%", "+0Hz"))
        self.assertEqual(calls["n"], 3)
        self.assertEqual(target.read_bytes(), b"NEW-CONTENT" * 200)
        self.assertEqual([p.name for p in self.tmp.iterdir() if p.name.startswith("retry")], ["retry.mp3"])

        # exhausted retries: existing target stays intact and no .part remains
        target.write_bytes(b"OLD-CONTENT" * 200)

        async def always_fail(text: str, out_path: Path, voice: str, rate: str, pitch: str) -> None:
            out_path.write_bytes(b"")
            raise ConnectionError("close code 1006")

        with FAST_SLEEP, mock.patch.object(tts, "synthesize", side_effect=always_fail), \
                contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaises(ConnectionError):
                asyncio.run(tts.synthesize_with_retry("retry", "text", target, "v", "+0%", "+0Hz"))
        self.assertEqual(target.read_bytes(), b"OLD-CONTENT" * 200)
        self.assertEqual([p.name for p in self.tmp.iterdir() if p.name.startswith("retry")], ["retry.mp3"])

    def test_value_error_is_not_retried(self) -> None:
        target = self.tmp / "bad.mp3"
        calls = {"n": 0}

        async def bad(text: str, out_path: Path, voice: str, rate: str, pitch: str) -> None:
            calls["n"] += 1
            raise ValueError("Invalid rate '0%'.")

        with FAST_SLEEP, mock.patch.object(tts, "synthesize", side_effect=bad):
            with self.assertRaises(ValueError):
                asyncio.run(tts.synthesize_with_retry("bad", "text", target, "v", "0%", "+0Hz"))
        self.assertEqual(calls["n"], 1)
        self.assertFalse(target.exists())


if __name__ == "__main__":
    unittest.main(verbosity=2)
