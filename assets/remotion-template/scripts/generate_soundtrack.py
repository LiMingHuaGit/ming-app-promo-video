#!/usr/bin/env python3
"""Generate deterministic procedural background music using only the Python standard library."""

from __future__ import annotations

import argparse
import json
import math
import random
import struct
import sys
import wave
from array import array
from pathlib import Path


SAMPLE_RATE = 48_000
TAU = math.tau
SCALES = {
    "major": [0, 2, 4, 5, 7, 9, 11],
    "minor": [0, 2, 3, 5, 7, 8, 10],
    "major-pentatonic": [0, 2, 4, 7, 9],
}


def midi_hz(note: float) -> float:
    return 440.0 * (2.0 ** ((note - 69.0) / 12.0))


def wave_value(kind: str, phase: float) -> float:
    cycle = phase / TAU
    if kind == "square":
        return 1.0 if math.sin(phase) >= 0 else -1.0
    if kind == "triangle":
        return 2.0 * abs(2.0 * (cycle - math.floor(cycle + 0.5))) - 1.0
    if kind == "saw":
        return 2.0 * (cycle - math.floor(cycle + 0.5))
    return math.sin(phase)


def degree_note(root: int, scale: list[int], degree: int, octave: int = 0) -> int:
    size = len(scale)
    return root + scale[degree % size] + 12 * (degree // size + octave)


def add_tone(
    left: array,
    right: array,
    start: float,
    duration: float,
    frequency: float,
    amplitude: float,
    kind: str,
    pan: float,
    attack: float,
    release: float,
    decay: float = 0.0,
) -> None:
    first = max(0, int(start * SAMPLE_RATE))
    count = min(len(left) - first, max(0, int(duration * SAMPLE_RATE)))
    if count <= 0 or amplitude <= 0:
        return
    attack_n = max(1, int(attack * SAMPLE_RATE))
    release_n = max(1, int(release * SAMPLE_RATE))
    phase = 0.0
    step = TAU * frequency / SAMPLE_RATE
    lg = math.sqrt(max(0.0, 0.5 * (1.0 - pan)))
    rg = math.sqrt(max(0.0, 0.5 * (1.0 + pan)))
    for offset in range(count):
        env = min(1.0, offset / attack_n, (count - offset) / release_n)
        if decay > 0:
            env *= math.exp(-decay * offset / max(1, count))
        value = wave_value(kind, phase) * amplitude * env
        idx = first + offset
        left[idx] += value * lg
        right[idx] += value * rg
        phase += step


def add_kick(left: array, right: array, start: float, amplitude: float) -> None:
    count = min(len(left) - int(start * SAMPLE_RATE), int(0.24 * SAMPLE_RATE))
    first = int(start * SAMPLE_RATE)
    phase = 0.0
    for offset in range(max(0, count)):
        t = offset / SAMPLE_RATE
        frequency = 48.0 + 105.0 * math.exp(-t * 28.0)
        phase += TAU * frequency / SAMPLE_RATE
        value = math.sin(phase) * math.exp(-t * 15.0) * amplitude
        idx = first + offset
        left[idx] += value * 0.707
        right[idx] += value * 0.707


def add_noise_hit(
    left: array,
    right: array,
    start: float,
    duration: float,
    amplitude: float,
    rng: random.Random,
    pan: float = 0.0,
) -> None:
    first = max(0, int(start * SAMPLE_RATE))
    count = min(len(left) - first, int(duration * SAMPLE_RATE))
    lg = math.sqrt(max(0.0, 0.5 * (1.0 - pan)))
    rg = math.sqrt(max(0.0, 0.5 * (1.0 + pan)))
    previous = 0.0
    for offset in range(max(0, count)):
        t = offset / max(1, count)
        white = rng.uniform(-1.0, 1.0)
        bright = white - previous * 0.82
        previous = white
        value = bright * math.exp(-6.0 * t) * amplitude
        idx = first + offset
        left[idx] += value * lg
        right[idx] += value * rg


def synthesize(preset: dict, settings: dict) -> tuple[array, array]:
    duration = float(settings["duration_seconds"])
    total = int(round(duration * SAMPLE_RATE))
    left = array("f", [0.0]) * total
    right = array("f", [0.0]) * total
    rng = random.Random(int(settings["seed"]))

    bpm = float(preset["bpm"])
    beat = 60.0 / bpm
    bar = beat * 4.0
    scale = SCALES[preset["scale"]]
    root = int(preset["root_midi"])
    progression = [int(x) for x in preset["progression"]]
    width = float(preset.get("stereo_width", 0.2))
    swing = float(preset.get("swing", 0.0))
    bars = math.ceil(duration / bar)

    for bar_index in range(bars):
        start = bar_index * bar
        chord_degree = progression[bar_index % len(progression)]
        for voice, step_degree in enumerate((0, 2, 4)):
            note = degree_note(root, scale, chord_degree + step_degree)
            pan = (voice - 1) * width
            add_tone(
                left, right, start, bar * 1.08, midi_hz(note),
                float(preset["pad_level"]) / 3.0, preset["pad_wave"], pan,
                attack=min(0.35, beat * 0.5), release=min(0.8, beat),
            )

        for beat_index in range(4):
            bass_start = start + beat_index * beat
            bass_note = degree_note(root, scale, chord_degree, octave=-1)
            add_tone(
                left, right, bass_start, beat * 0.72, midi_hz(bass_note),
                float(preset["bass_level"]), "sine", 0.0, 0.008, beat * 0.3, 2.4,
            )

    lead_pattern = preset["lead_pattern"]
    step_length = beat / 2.0
    lead_steps = math.ceil(duration / step_length)
    for step_index in range(lead_steps):
        degree = lead_pattern[step_index % len(lead_pattern)]
        if degree is None:
            continue
        bar_index = int((step_index * step_length) / bar)
        chord_degree = progression[bar_index % len(progression)]
        shifted = step_index % 2 == 1
        start = step_index * step_length + (swing * step_length if shifted else 0.0)
        note = degree_note(root, scale, chord_degree + int(degree), octave=1)
        pan = width * (0.7 if step_index % 4 < 2 else -0.7)
        add_tone(
            left, right, start, step_length * 0.82, midi_hz(note),
            float(preset["lead_level"]), preset["lead_wave"], pan,
            0.004, step_length * 0.38, 3.6,
        )

    drum_level = float(preset.get("drum_level", 0.0))
    if drum_level > 0:
        beats = math.ceil(duration / beat)
        for beat_index in range(beats):
            start = beat_index * beat
            if beat_index % 4 in (0, 2):
                add_kick(left, right, start, drum_level)
            if beat_index % 4 in (1, 3):
                add_noise_hit(left, right, start, 0.16, drum_level * 0.65, rng)
            for half in (0.0, 0.5):
                hat_start = start + half * beat
                add_noise_hit(left, right, hat_start, 0.045, drum_level * 0.22, rng, 0.25 if half else -0.25)

    noise_level = float(preset.get("noise_level", 0.0))
    if noise_level > 0:
        smooth = 0.0
        for idx in range(total):
            smooth = smooth * 0.985 + rng.uniform(-1.0, 1.0) * 0.015
            left[idx] += smooth * noise_level
            right[idx] += smooth * noise_level * 0.92

    return left, right


def finalize(left: array, right: array, settings: dict) -> bytes:
    total = len(left)
    fade_in = max(0, int(float(settings.get("fade_in_seconds", 0.0)) * SAMPLE_RATE))
    fade_out = max(0, int(float(settings.get("fade_out_seconds", 0.0)) * SAMPLE_RATE))
    peak = 0.0
    for idx in range(total):
        gain = 1.0
        if fade_in and idx < fade_in:
            gain *= idx / fade_in
        if fade_out and idx >= total - fade_out:
            gain *= (total - idx - 1) / fade_out
        left[idx] *= max(0.0, gain)
        right[idx] *= max(0.0, gain)
        peak = max(peak, abs(left[idx]), abs(right[idx]))

    target = 10.0 ** (float(settings.get("target_peak_dbfs", -3.0)) / 20.0)
    scale = target / peak if peak > 0 else 1.0
    pcm = bytearray(total * 4)
    offset = 0
    for idx in range(total):
        l = max(-1.0, min(1.0, left[idx] * scale))
        r = max(-1.0, min(1.0, right[idx] * scale))
        struct.pack_into("<hh", pcm, offset, int(round(l * 32767)), int(round(r * 32767)))
        offset += 4
    return bytes(pcm)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path)
    parser.add_argument("--presets", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--preset")
    parser.add_argument("--duration", type=float)
    parser.add_argument("--seed", type=int)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--list-presets", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    project_root = Path(__file__).resolve().parent.parent
    config_path = args.config or project_root / "audio-style.json"
    presets_path = args.presets or project_root / "audio-presets.json"
    output = args.output or project_root / "public/audio/soundtrack.wav"

    config = json.loads(config_path.read_text(encoding="utf-8"))
    presets = json.loads(presets_path.read_text(encoding="utf-8"))
    if args.list_presets:
        for name, preset in presets.items():
            print(f"{name}: {preset.get('description', '')}")
        return 0

    if config.get("source", "demo") == "demo" and not args.preset:
        print("AUDIO_SOURCE_DEMO|unchanged=public/demo-recordings/demo-soundtrack.mp3")
        return 0

    settings = dict(config.get("generated", {}))
    preset_name = args.preset or settings.get("preset", "warm-playful")
    if preset_name not in presets:
        raise SystemExit(f"unknown preset: {preset_name}; use --list-presets")
    if args.duration is not None:
        settings["duration_seconds"] = args.duration
    if args.seed is not None:
        settings["seed"] = args.seed
    settings.setdefault("duration_seconds", 33.0)
    settings.setdefault("seed", 20261130)
    settings.setdefault("target_peak_dbfs", -3.0)
    settings.setdefault("fade_in_seconds", 0.6)
    settings.setdefault("fade_out_seconds", 1.5)

    if output.exists() and not args.force:
        raise SystemExit(f"output exists: {output}; pass --force to replace it")
    output.parent.mkdir(parents=True, exist_ok=True)
    preset = dict(presets[preset_name])
    preset.update(settings.get("overrides", {}))
    left, right = synthesize(preset, settings)
    pcm = finalize(left, right, settings)
    with wave.open(str(output), "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(pcm)

    print(
        "AUDIO_GENERATED"
        f"|preset={preset_name}"
        f"|duration={float(settings['duration_seconds']):.3f}"
        f"|sample_rate={SAMPLE_RATE}"
        f"|channels=2"
        f"|output={output}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
