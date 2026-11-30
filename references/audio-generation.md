# Procedural Background Music

All modes regenerate music before rendering. Demo reproduction uses the maintained betterCatAndMe/Tessel synthesis code, `audio-demo-cues.json` and seed `7`; product mode uses the App-specific recommended preset.

## Offer before product rendering

Before rendering any user-product video, tell the user:

1. The product default is a freshly generated deterministic background track.
2. The recommended preset and parameters for this App.
3. Supplied music is used only when explicitly selected.

Generate the recommendation with:

```bash
python3 scripts/recommend_audio_style.py \
  --app-name "Example App" \
  --description "Short product description"
```

Report `preset`, `bpm`, `scale`, `energy`, `drum_level`, `lead_level` and `stereo_width`, plus the recommendation reason. Do not pause production merely to wait for a music choice: use the recommended generated preset unless the user explicitly selects another source. State the selected source before rendering.

Present the offer and recommendation rationale in `document_language`. Preset identifiers and numeric parameters remain unchanged.

## Select the source

`audio-style.json` controls the background-music source. The quick-reproduction mode is:

```json
{
  "source": "demo-canonical",
  "demo_canonical": {
    "generator": "tessel-soundtrack",
    "seed": 7,
    "cues": "audio-demo-cues.json",
    "canonical_pcm_sha256_shift2": "ac05780cdbd47e439992a063f75d3409c7cb4ef75db7202a5c604e832c4ed6b0"
  }
}
```

This invokes `scripts/generate_demo_soundtrack.py` on every scaffold, preview and final render. No approved WAV is bundled or reused. The normalized PCM hash ignores only the lowest two bits of 24-bit samples so SciPy/libm platform rounding does not create a false mismatch; timing, mix and all higher sample bits must match.

Product-generated mode uses:

```json
{
  "source": "generated",
  "generated": {
    "preset": "warm-playful",
    "duration_seconds": 33.0,
    "seed": 20261130,
    "target_peak_dbfs": -3.0,
    "fade_in_seconds": 0.6,
    "fade_out_seconds": 1.5,
    "overrides": {}
  }
}
```

- `source: "generated"` enables the Python generator.
- Keep `duration_seconds` equal to the composition duration unless the edit deliberately requires otherwise.
- The same seed and settings produce deterministic output.
- Put project-specific preset changes such as `{ "bpm": 116, "drum_level": 0.12 }` in `generated.overrides`; this avoids modifying the maintained preset catalog.

## Presets

Run `npm run audio:list` to list maintained presets:

- `warm-playful` — friendly, warm product-demo default.
- `playful-chiptune` — bright pixel-game energy.
- `soft-lofi` — relaxed, mellow and lightly swung.
- `minimal-ambient` — sparse pads with no drums.
- `bright-pop` — upbeat launch pulse.
- `cinematic-pulse` — restrained minor-key cinematic rhythm.

Preset definitions live in `audio-presets.json`. A user may adjust BPM, harmony, patterns, instrument waves and mix levels there, but preserve a copy of the selected settings in the project spec.

## Generate

For either source, the preferred manual preparation run is:

```bash
npm run audio:prepare
```

Or override one run without changing the config:

```bash
python3 scripts/generate_soundtrack.py \
  --preset soft-lofi \
  --duration 33 \
  --seed 42 \
  --output public/audio/soundtrack.wav \
  --force
```

The product preset generator uses only the Python standard library and writes 48 kHz, 16-bit stereo PCM WAV. The canonical demo generator requires NumPy, SciPy, SoundFile and pyloudnorm and writes 48 kHz, 24-bit stereo PCM WAV. Both change only background music; character sounds and other effects remain separate assets in the render mix.

Both maintained render scripts call `scripts/prepare_soundtrack.py` before Remotion starts. This force-refreshes `public/audio/soundtrack.wav` on every preview and final render, then runs `scripts/check_background_music.py`.

## QA

1. Let the render script force-refresh the configured track; do not trust an existing WAV timestamp.
2. For demo reproduction, require `CANONICAL_DEMO_AUDIO_OK`; reject `canonical_demo_mismatch`.
3. Reject product audio when variation QA reports `BACKGROUND_MUSIC_FAIL|reason=static_tonal_hum`.
4. Listen at normal speed and confirm the preset fits the pacing.
5. Render a half-resolution preview and check effect timing and music ducking.
6. Run the normal sync and true-peak validation. The final AAC output must remain at or below −1 dBTP.
7. Render a new revision when changing music; never overwrite an accepted video.
