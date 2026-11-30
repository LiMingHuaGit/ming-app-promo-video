#!/usr/bin/env python3
"""Generate the deterministic synthetic mascot meow bundled with the demo."""

from __future__ import annotations

import argparse
import math
import struct
import subprocess
import tempfile
import wave
from pathlib import Path


SAMPLE_RATE = 48_000
DURATION = 1.18
TAU = math.tau


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * max(0.0, min(1.0, t))


def pitch_at(t: float) -> float:
    if t < 0.18:
        return lerp(620.0, 890.0, t / 0.18)
    if t < 0.72:
        return lerp(890.0, 515.0, (t - 0.18) / 0.54)
    return lerp(515.0, 690.0, (t - 0.72) / 0.46)


def envelope(t: float) -> float:
    attack = min(1.0, t / 0.045)
    release = min(1.0, (DURATION - t) / 0.16)
    syllable = 0.72 + 0.28 * math.sin(math.pi * min(1.0, t / DURATION))
    return max(0.0, attack * release * syllable)


def synthesize() -> bytes:
    frames = int(round(SAMPLE_RATE * DURATION))
    phase = 0.0
    output = bytearray(frames * 4)
    for index in range(frames):
        t = index / SAMPLE_RATE
        vibrato = 1.0 + 0.018 * math.sin(TAU * 6.1 * t)
        phase += TAU * pitch_at(t) * vibrato / SAMPLE_RATE
        body = (
            math.sin(phase)
            + 0.38 * math.sin(2.0 * phase + 0.25)
            + 0.16 * math.sin(3.0 * phase + 0.7)
        )
        breath = math.sin(TAU * 2_900.0 * t + 0.8 * math.sin(TAU * 17.0 * t)) * 0.055
        value = math.tanh((body * 0.52 + breath) * envelope(t)) * 0.72
        pan = 0.12 * math.sin(TAU * 0.8 * t)
        left = value * math.sqrt(0.5 * (1.0 - pan))
        right = value * math.sqrt(0.5 * (1.0 + pan))
        struct.pack_into(
            "<hh",
            output,
            index * 4,
            int(max(-1.0, min(1.0, left)) * 32767),
            int(max(-1.0, min(1.0, right)) * 32767),
        )
    return bytes(output)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--force", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    output = args.output.resolve()
    if output.exists() and not args.force:
        raise SystemExit(f"output exists; use --force to replace it: {output}")
    output.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="app-promo-meow-") as temp_dir:
        wav_path = Path(temp_dir) / "synthetic-meow.wav"
        with wave.open(str(wav_path), "wb") as wav:
            wav.setnchannels(2)
            wav.setsampwidth(2)
            wav.setframerate(SAMPLE_RATE)
            wav.writeframes(synthesize())
        subprocess.run(
            [
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                "-i", str(wav_path), "-codec:a", "libmp3lame", "-b:a", "192k",
                "-ar", str(SAMPLE_RATE), str(output),
            ],
            check=True,
        )

    print(f"SYNTHETIC_MEOW_CREATED|output={output}|duration={DURATION}|sample_rate={SAMPLE_RATE}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
