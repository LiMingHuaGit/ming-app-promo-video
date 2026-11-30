# Procedural Background Music

Use this mode only when the user requests generated music or explicitly chooses a style preset. The scaffold default remains the fixed `public/demo-recordings/demo-soundtrack.mp3`.

## Offer before product rendering

Before rendering any user-product video, tell the user:

1. The current default is the bundled `demo-soundtrack.mp3`.
2. The Skill can instead generate a deterministic new background track.
3. The recommended preset and parameters for this App.

Generate the recommendation with:

```bash
python3 scripts/recommend_audio_style.py \
  --app-name "Example App" \
  --description "Short product description"
```

Report `preset`, `bpm`, `scale`, `energy`, `drum_level`, `lead_level` and `stereo_width`, plus the recommendation reason. Do not pause the production merely to wait for a music choice: keep the demo soundtrack unless the user explicitly selects generated music. Never generate or replace the soundtrack silently.

Present the offer and recommendation rationale in `document_language`. Preset identifiers and numeric parameters remain unchanged.

## Select the source

`audio-style.json` controls the background-music source:

```json
{
  "source": "demo",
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

- `source: "demo"` preserves the fixed bundled track.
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

After setting `source` to `generated`:

```bash
npm run audio:generate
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

The generator uses only the Python standard library and writes 48 kHz, 16-bit stereo PCM WAV. It changes only background music; character sounds and other effects remain separate assets in the render mix.

## QA

1. Generate the background track before rendering the preview.
2. Listen at normal speed and confirm the preset fits the pacing.
3. Render a half-resolution preview and check effect timing and music ducking.
4. Run the normal sync and true-peak validation. The final AAC output must remain at or below −1 dBTP.
5. Render a new revision when changing music; never overwrite an accepted video.
