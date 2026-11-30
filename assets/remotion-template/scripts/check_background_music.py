#!/usr/bin/env python3
"""Reject nearly static tonal background tracks in product-mode renders."""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import wave
from pathlib import Path

import numpy as np


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audio", type=Path, required=True)
    parser.add_argument("--product-config", type=Path, required=True)
    parser.add_argument("--canonical-config", type=Path)
    return parser.parse_args()


def load_pcm(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as wav:
        channels = wav.getnchannels()
        sample_width = wav.getsampwidth()
        sample_rate = wav.getframerate()
        frames = wav.readframes(wav.getnframes())
    if sample_width == 2:
        audio = np.frombuffer(frames, dtype="<i2").reshape(-1, channels).astype(np.float64) / 32768.0
    elif sample_width == 3:
        packed = np.frombuffer(frames, dtype=np.uint8).reshape(-1, channels, 3)
        values = packed[:, :, 0].astype(np.int32) | (packed[:, :, 1].astype(np.int32) << 8) | (packed[:, :, 2].astype(np.int32) << 16)
        signed = (values ^ 0x800000) - 0x800000
        audio = signed.astype(np.float64) / 8388608.0
    else:
        raise SystemExit(f"background-music QA supports 16-bit or 24-bit PCM WAV: {path}")
    return audio.mean(axis=1), sample_rate


def canonical_pcm_hash(path: Path) -> str:
    with wave.open(str(path), "rb") as wav:
        channels = wav.getnchannels()
        sample_width = wav.getsampwidth()
        frames = wav.readframes(wav.getnframes())
    if sample_width != 3:
        raise SystemExit("canonical demo soundtrack must be 24-bit PCM WAV")
    packed = np.frombuffer(frames, dtype=np.uint8).reshape(-1, channels, 3)
    values = packed[:, :, 0].astype(np.int32) | (packed[:, :, 1].astype(np.int32) << 8) | (packed[:, :, 2].astype(np.int32) << 16)
    signed = (values ^ 0x800000) - 0x800000
    normalized = (signed.astype(np.int64) >> 2).astype("<i4")
    return hashlib.sha256(normalized.tobytes()).hexdigest()


def analyze(audio: np.ndarray, sample_rate: int) -> dict[str, float | int]:
    seconds = len(audio) // sample_rate
    start = 2 if seconds >= 8 else 0
    end = seconds - 2 if seconds >= 8 else seconds
    spectra: list[np.ndarray] = []
    dominant: list[float] = []
    flatness: list[float] = []
    rms_db: list[float] = []

    for second in range(start, end):
        window = audio[second * sample_rate:(second + 1) * sample_rate]
        if len(window) != sample_rate:
            continue
        rms_db.append(20.0 * math.log10(math.sqrt(float(np.mean(window * window))) + 1e-12))
        tapered = window * np.hanning(len(window))
        power = np.abs(np.fft.rfft(tapered)) ** 2
        frequencies = np.fft.rfftfreq(len(tapered), 1.0 / sample_rate)
        mask = (frequencies >= 20.0) & (frequencies <= 8_000.0)
        power = power[mask] + 1e-20
        frequencies = frequencies[mask]
        dominant.append(float(frequencies[int(np.argmax(power))]))
        flatness.append(float(np.exp(np.mean(np.log(power))) / np.mean(power)))
        spectra.append(np.log(power))

    adjacent = [
        float(np.corrcoef(spectra[index], spectra[index + 1])[0, 1])
        for index in range(len(spectra) - 1)
    ]
    dominant_array = np.asarray(dominant)
    rms_array = np.asarray(rms_db)
    return {
        "windows": len(dominant),
        "dominant_std_hz": float(np.std(dominant_array)) if len(dominant_array) else 0.0,
        "dominant_unique": len(set(np.round(dominant_array, 1))),
        "spectrum_corr_mean": float(np.mean(adjacent)) if adjacent else 0.0,
        "flatness_mean": float(np.mean(flatness)) if flatness else 0.0,
        "rms_std_db": float(np.std(rms_array)) if len(rms_array) else 0.0,
    }


def main() -> int:
    args = parse_args()
    product = json.loads(args.product_config.read_text(encoding="utf-8"))
    audio, sample_rate = load_pcm(args.audio)
    if args.canonical_config:
        style = json.loads(args.canonical_config.read_text(encoding="utf-8"))
        expected = style["demo_canonical"]["canonical_pcm_sha256_shift2"]
        actual = canonical_pcm_hash(args.audio)
        if actual != expected:
            print(f"BACKGROUND_MUSIC_FAIL|reason=canonical_demo_mismatch|expected={expected}|actual={actual}")
            return 1
        print(f"CANONICAL_DEMO_AUDIO_OK|pcm_sha256_shift2={actual}")
    metrics = analyze(audio, sample_rate)
    static_tone = (
        metrics["windows"] >= 6
        and metrics["dominant_std_hz"] < 3.0
        and metrics["dominant_unique"] <= 2
        and metrics["flatness_mean"] < 0.001
        and metrics["rms_std_db"] < 0.6
        and (
            metrics["spectrum_corr_mean"] > 0.96
            or metrics["rms_std_db"] < 0.15
        )
    )
    summary = (
        f"windows={metrics['windows']}"
        f"|dominant_std_hz={metrics['dominant_std_hz']:.3f}"
        f"|dominant_unique={metrics['dominant_unique']}"
        f"|spectrum_corr_mean={metrics['spectrum_corr_mean']:.5f}"
        f"|flatness_mean={metrics['flatness_mean']:.6f}"
        f"|rms_std_db={metrics['rms_std_db']:.3f}"
    )
    if static_tone and product.get("mode") == "product":
        print(f"BACKGROUND_MUSIC_FAIL|reason=static_tonal_hum|{summary}")
        return 1
    if static_tone:
        print(f"BACKGROUND_MUSIC_WARN|reason=static_tonal_hum_allowed_for_demo|{summary}")
        return 0
    print(f"BACKGROUND_MUSIC_OK|{summary}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
